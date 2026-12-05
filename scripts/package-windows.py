"""Package the self-contained Windows publish output for the NSIS build."""

import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
APP = 'Effects chicha'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('publish_dir', type=Path)
    parser.add_argument('output_dir', type=Path)
    args = parser.parse_args()
    payload = args.publish_dir
    expected = [f'{APP}.exe', f'{APP}.dll', f'{APP}.deps.json', 'app/index.html', 'app/effects-chicha.js', 'coreclr.dll']
    missing = [item for item in expected if not (payload / item).is_file()]
    if missing:
        parser.error('Fichiers manquants dans la compilation Windows : ' + ', '.join(missing))
    libraries = json.loads((payload / f'{APP}.deps.json').read_text(encoding='utf-8'))['libraries']
    version, = (key.removeprefix(f'{APP}/') for key in libraries if key.startswith(f'{APP}/'))
    args.output_dir.mkdir(parents=True, exist_ok=True)
    package = args.output_dir / f'Effects_chicha_Windows_x64_{version}.zip'
    with ZipFile(package, 'x', compression=ZIP_DEFLATED) as result:
        for path in sorted(payload.rglob('*')):
            if path.is_file() and path.suffix.casefold() != '.pdb':
                result.write(path, path.relative_to(payload).as_posix())
        for path in sorted((ROOT / 'Licences').iterdir()):
            result.write(path, 'Licences/' + path.name)
        result.write(ROOT / 'LICENSE', 'Licences/Effects-chicha-MIT.txt')
        guide = (ROOT / 'docs/DEMARRAGE.txt').read_text(encoding='utf-8')
        result.writestr('DEMARRAGE.txt', guide.replace('Windows x64 • 1.0.4', f'Windows x64 • {version}'))
    print(package)


if __name__ == '__main__':
    main()
