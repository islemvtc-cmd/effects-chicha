# Candidature SignPath Foundation

Effects chicha est une application WinForms pour la visualisation audio et la projection HDMI. Elle utilise WASAPI et WebView2. L’installateur NSIS propose des raccourcis facultatifs et une désinstallation. Le code du projet est sous licence MIT.

## Vérifications avant l’envoi

- Publier ce dépôt et une version de l’installateur issue d’une compilation de ce dépôt. Joindre le lien de la version et du job de compilation à la candidature.
- Renseigner les rôles d’auteur, de relecteur et d’approbateur avec les comptes réels. Activer l’authentification multifacteur pour ces comptes chez GitHub et SignPath.
- Faire confirmer à SignPath le périmètre des binaires à signer et l’usage des composants tiers. Le runtime Edge WebView2 Evergreen est un prérequis Microsoft distinct. Le projet distribue le client WebView2 et ses notices, et embarque des dépendances .NET et NAudio.
- Soumettre le dossier à la Fondation. L’acceptation suppose une version de l’application déjà publiée et une réputation vérifiable. La Fondation signe au nom de **SignPath Foundation**.

[Critères de la Fondation](https://signpath.org/terms) · [Formulaire de candidature](https://signpath.org/apply)

## Après acceptation

Relier l’origine approuvée au workflow Windows sur des agents hébergés par GitHub. Coller dans SignPath la configuration d’artefact convenue. `installer-exe.xml` constitue une base pour la signature de l’EXE externe. Pour signer aussi le programme et le désinstallateur intégrés à NSIS, convenir avec SignPath de la séquence de signature et d’empaquetage des éléments construits par le projet. Les dépendances tierces gardent leurs propres signatures.

Définir un secret GitHub `SIGNPATH_API_TOKEN` et les identifiants de projet uniquement après l’ouverture du compte de signature. Chaque demande de signature de publication requiert la validation d’un approbateur humain. Après acceptation, remplacer le statut de candidature dans le README et y ajouter les attributions et les responsables confirmés.

[Intégration GitHub](https://docs.signpath.io/trusted-build-systems/github) · [Configuration des artefacts](https://docs.signpath.io/artifact-configuration/)
