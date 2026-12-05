"""Build the French Effects chicha installer, with optional Authenticode signing."""

import argparse
import hashlib
import json
import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile
from pathlib import Path, PurePosixPath
from zipfile import ZipFile


HERE = Path(__file__).resolve().parent
APP = 'Effects chicha'
APP_FILES = (f'{APP}.exe', f'{APP}.dll')
SIGN_ENV = 'EFFECTS_CHICHA_SIGN_CONFIG'
DIGICERT_TIMESTAMP = 'http://timestamp.digicert.com'
AZURE_TIMESTAMP = 'http://timestamp.acs.microsoft.com'


def sign_file(path, config):
    tool = config['signtool']
    selection = config['selection']
    subprocess.run([tool, 'sign', '/fd', 'SHA256', '/tr', config['timestamp'], '/td', 'SHA256',
                    *selection, str(path)], check=True)
    subprocess.run([tool, 'verify', '/pa', '/all', '/tw', '/v', str(path)], check=True)


def signing_config(args, parser):
    if args.azure_dlib or args.azure_metadata:
        if not (args.azure_dlib and args.azure_metadata) or args.thumbprint or args.machine_store:
            parser.error('Renseignez la DLL et les métadonnées Azure, ou un certificat local.')
        selection = ['/dlib', str(args.azure_dlib.resolve(strict=True)),
                     '/dmdf', str(args.azure_metadata.resolve(strict=True))]
        default_timestamp = AZURE_TIMESTAMP
    elif args.thumbprint:
        thumbprint = re.sub(r'\s', '', args.thumbprint)
        if not re.fullmatch(r'[0-9a-fA-F]{40}', thumbprint):
            parser.error('L’empreinte SHA-1 du certificat doit comporter 40 caractères hexadécimaux.')
        selection = ['/s', 'My', '/sha1', thumbprint]
        if args.machine_store:
            selection.append('/sm')
        default_timestamp = DIGICERT_TIMESTAMP
    elif args.signtool or args.machine_store or args.timestamp_url:
        parser.error('Choisissez un certificat local ou un profil Azure Artifact Signing.')
    else:
        return None

    if os.name != 'nt':
        parser.error('La signature de production avec Windows SignTool doit s’exécuter sous Windows.')
    signtool = str(args.signtool.resolve(strict=True)) if args.signtool else shutil.which('signtool.exe')
    if not signtool:
        parser.error('Indiquez le chemin de SignTool du SDK Windows avec --signtool.')
    return {'signtool': signtool, 'selection': selection, 'timestamp': args.timestamp_url or default_timestamp}


def unpack_application(source, payload, signed):
    with ZipFile(source) as bundle:
        deps = json.loads(bundle.read(f'{APP}.deps.json'))
        version, = (key.removeprefix(f'{APP}/') for key in deps['libraries'] if key.startswith(f'{APP}/'))
        if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version) or any(int(part) > 65535 for part in version.split('.')):
            raise ValueError(f'Version de lancement non valide : {version}')
        missing = {*APP_FILES, 'app/index.html', 'DEMARRAGE.txt'} - set(bundle.namelist())
        if missing:
            raise ValueError(f'Fichiers manquants dans la version Windows : {", ".join(sorted(missing))}')
        seen = set()
        for entry in bundle.infolist():
            name = PurePosixPath(entry.filename)
            if (not name.parts or name.is_absolute() or '..' in name.parts or '\\' in entry.filename
                    or ':' in entry.filename or stat.S_ISLNK(entry.external_attr >> 16)
                    or entry.filename.casefold() in seen):
                raise ValueError(f'Chemin ZIP ou doublon non valide : {entry.filename}')
            seen.add(entry.filename.casefold())
            path = payload.joinpath(*name.parts)
            if entry.is_dir():
                path.mkdir(parents=True, exist_ok=True)
            else:
                path.parent.mkdir(parents=True, exist_ok=True)
                with bundle.open(entry) as contents, path.open('wb') as out:
                    shutil.copyfileobj(contents, out)

    guide = payload / 'DEMARRAGE.txt'
    text = guide.read_text(encoding='utf-8')
    text = re.sub(r'Extrayez tout le ZIP[^\n]*\n[^\n]*Le moteur \.NET est inclus\.',
                  'Lancez Effects chicha avec le raccourci choisi ou depuis le dossier installé.\nLe moteur .NET est inclus.', text)
    if signed:
        text = text.replace("Le programme d'application n'est pas signé.",
                            'Les fichiers Effects chicha.exe et Effects chicha.dll sont signés et horodatés.')
    guide.write_text(text, encoding='utf-8')
    return version


def nsis_text(value):
    return value.replace('$', '$$').replace('"', '$\\"')


def build(args, config, makensis):
    root = args.output.resolve()
    root.mkdir(parents=True, exist_ok=True)
    signed = config is not None
    with tempfile.TemporaryDirectory(prefix='effects-chicha-install-', dir=root) as temp:
        stage = Path(temp)
        payload = stage / 'Payload'
        version = unpack_application(args.zip, payload, signed)
        for name in ('Installeur.nsi', 'Effects-chicha.ico'):
            shutil.copyfile(HERE / name, stage / name)
        shutil.copyfile(HERE / 'Conditions.txt', payload / 'Conditions.txt')
        terms = (HERE / 'Conditions.txt').read_text(encoding='utf-8')
        (stage / 'Conditions.txt').write_text(terms, encoding='utf-8-sig')
        shutil.copyfile(stage / 'Effects-chicha.ico', payload / 'Effects-chicha.ico')

        release_kind = 'signe' if signed else 'non_signe'
        output_name = f'Effects_chicha_Installation_Windows_x64_{version}_{release_kind}.exe'
        release = root / f'Effects_chicha_Installation_{version}_{release_kind}'
        if release.exists():
            raise FileExistsError(f'Une version existe déjà dans {release}. Choisissez un autre dossier de sortie.')

        paths = sorted((p for p in payload.rglob('*') if p.is_file()), key=lambda path: path.relative_to(payload).as_posix().casefold())
        names = [p.relative_to(payload).as_posix() for p in paths]
        first = [f'{APP}.exe', 'DEMARRAGE.txt', 'Conditions.txt']
        names = first + [name for name in names if name not in first]
        (stage / 'FileList.nsh').write_text(''.join(f'  ${{NSD_LB_AddString}} $ContentsList "{nsis_text(name)}"\n' for name in names),
                                            encoding='utf-8-sig')
        size_kb = (sum(path.stat().st_size for path in paths) + 1023) // 1024
        variables = [f'!define VERSION "{version}"', f'!define OUTFILE "{output_name}"',
                     f'!define FILE_COUNT "{len(paths)}"', f'!define SIZE_KB {size_kb}']
        environment = os.environ.copy()
        if signed:
            variables.append('!define SIGN_RELEASE')
            environment[SIGN_ENV] = json.dumps(config)
            environment['EFFECTS_CHICHA_SIGN_PYTHON'] = sys.executable
            environment['EFFECTS_CHICHA_SIGN_SCRIPT'] = str(Path(__file__).resolve())
            (stage / 'Sign-Uninstaller.cmd').write_text(
                '@echo off\n"%EFFECTS_CHICHA_SIGN_PYTHON%" "%EFFECTS_CHICHA_SIGN_SCRIPT%" --sign-one "%~1"\nexit /b %errorlevel%\n',
                encoding='ascii')
            for name in APP_FILES:
                sign_file(payload / name, config)
        (stage / 'BuildConfig.nsh').write_text('\n'.join(variables) + '\n', encoding='utf-8-sig')
        subprocess.run([makensis, 'Installeur.nsi'], cwd=stage, env=environment, check=True)
        exe = stage / output_name
        if signed:
            sign_file(exe, config)

        delivery = stage / 'delivery'
        delivery.mkdir()
        exe.rename(delivery / output_name)
        with (delivery / output_name).open('rb') as binary:
            digest = hashlib.file_digest(binary, 'sha256').hexdigest()
        (delivery / (output_name + '.sha256')).write_text(f'{digest}  {output_name}\n', encoding='ascii')
        delivery.rename(release)
        print(release / output_name)
        print('SHA256', digest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--zip', type=Path, help='ZIP Windows produit par le build Effects chicha')
    parser.add_argument('--output', type=Path, default=Path('livraisons'))
    parser.add_argument('--makensis', type=Path)
    parser.add_argument('--signtool', type=Path)
    parser.add_argument('--thumbprint')
    parser.add_argument('--machine-store', action='store_true')
    parser.add_argument('--azure-dlib', type=Path)
    parser.add_argument('--azure-metadata', type=Path)
    parser.add_argument('--timestamp-url')
    parser.add_argument('--sign-one', type=Path, help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.sign_one:
        sign_file(args.sign_one.resolve(strict=True), json.loads(os.environ[SIGN_ENV]))
        return
    if not args.zip:
        parser.error('Indiquez la version Windows à préparer avec --zip.')
    config = signing_config(args, parser)
    makensis = str(args.makensis.resolve(strict=True)) if args.makensis else shutil.which('makensis')
    if not makensis:
        parser.error('Indiquez le chemin de makensis avec --makensis, ou ajoutez-le au PATH.')
    build(args, config, makensis)


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        sys.exit(f'Préparation interrompue : {error}')
