# Effects chicha

Effects chicha est un visualiseur audio pour Windows 64 bits. Il anime une projection HDMI à partir du microphone, d’une entrée ligne ou du son du PC. Il comprend 14 effets, un mode démo, des arrière-plans personnalisables et une liste d’annonces à projeter.

## Installation

L’application utilise Microsoft Edge WebView2 Evergreen. L’installeur en français propose des raccourcis sur le Bureau et dans le menu Démarrer. Pour désinstaller l’application, utilisez **Paramètres → Applications → Applications installées** dans Windows. Le [guide de démarrage](docs/DEMARRAGE.txt) décrit les commandes audio et HDMI.

## Compiler sur Windows

Installez le SDK .NET indiqué dans `global.json`, Python 3.11 ou plus récent et NSIS 3.11 ou plus récent. La commande `dotnet publish` récupère les dépendances NuGet et compile les sources de ce dépôt.

```powershell
dotnet publish src/EffectsChicha/EffectsChicha.csproj -c Release -r win-x64 --self-contained true -o artifacts/publish
python scripts/package-windows.py artifacts/publish artifacts/portable
$archive = Get-ChildItem artifacts/portable -Filter *.zip | Select-Object -First 1
python installer/build-installer.py --zip $archive.FullName --output artifacts/installers
```

Indiquez le chemin de `makensis.exe` avec `--makensis` si NSIS est installé hors du `PATH`. GitHub Actions conserve aussi un installeur de test pour chaque compilation réussie du dépôt.

## Code signing policy

La candidature à SignPath Foundation est en préparation. Les téléchargements portent le statut correspondant à leur signature. L’objectif est de signer les versions de publication issues du dépôt, après validation manuelle par un responsable du projet. Les informations de configuration et d’approbation figurent dans [le dossier SignPath](docs/signpath/candidature.md).

## Confidentialité

Effets chicha ne transmet ni audio, ni photo, ni réglage à un serveur. La capture audio commence quand l’utilisateur sélectionne une source et l’active. L’analyse se fait localement. Les photos choisies restent sur le PC. Les préférences et la photo d’arrière-plan sont mémorisées dans le profil WebView2 local.

Les mises à jour du runtime Edge WebView2 relèvent de Microsoft Edge Update. [Confidentialité et données de Microsoft Edge](https://learn.microsoft.com/fr-fr/deployedge/microsoft-edge-privacy-whitepaper)

## Licence

Le code propre à Effects chicha est sous [licence MIT](LICENSE). Les composants tiers, notamment les polices, Butterchurn et les dépendances .NET, conservent leurs licences respectives dans [Licences](Licences/). Les visuels intégrés ont été préparés pour le projet. Les photos sélectionnées par les utilisateurs ne font pas partie du dépôt.
