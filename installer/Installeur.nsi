Unicode true
Target amd64-unicode
ManifestDPIAware true
RequestExecutionLevel user
SetCompressor zlib

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "BuildConfig.nsh"

!define APP_EXE "Effects chicha.exe"
!define APP_ICON "Effects-chicha.ico"
!define UNINSTALL_EXE "Desinstaller Effects chicha.exe"
!define REG_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\EffectsChicha"
!define OWNER_MARKER ".effects-chicha-installation"

Name "Effects chicha ${VERSION}"
Caption "Installation d’Effects chicha ${VERSION}"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\Effects chicha"
Icon "${APP_ICON}"
UninstallIcon "${APP_ICON}"
VIProductVersion "${VERSION}.0"
VIFileVersion "${VERSION}.0"
VIAddVersionKey /LANG=1036 "ProductName" "Effects chicha"
VIAddVersionKey /LANG=1036 "FileDescription" "Assistant d’installation d’Effects chicha"
VIAddVersionKey /LANG=1036 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1036 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1036 "LegalCopyright" "Voir les licences incluses"
ShowInstDetails show
ShowUninstDetails show

!ifdef SIGN_RELEASE
  !uninstfinalize 'cmd.exe /d /c call Sign-Uninstaller.cmd "%1"' = 0
!endif

Var Staging
Var Backup
Var ContentsList
Var DesktopChoice
Var StartChoice
Var PreviousDesktop
Var PreviousStart

!define MUI_WELCOMEPAGE_TITLE "Installer Effects chicha"
!define MUI_WELCOMEPAGE_TEXT "L’assistant va installer Effects chicha ${VERSION} pour ce compte Windows.$\r$\n$\r$\nFermez Effects chicha avant de poursuivre, notamment si une projection est ouverte."
!define MUI_LICENSEPAGE_CHECKBOX
!define MUI_LICENSEPAGE_CHECKBOX_TEXT "J’accepte les conditions d’utilisation et d’installation."
!insertmacro MUI_PAGE_WELCOME
Page custom ShowContents
!insertmacro MUI_PAGE_LICENSE "Conditions.txt"
!insertmacro MUI_PAGE_INSTFILES
Page custom ShowFinish ApplyShortcuts
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"

Function .onInit
  SetShellVarContext current
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\Effects chicha"
  ${IfNot} ${AtLeastWin10}
  ${OrIfNot} ${RunningX64}
    MessageBox MB_ICONSTOP|MB_OK "Effects chicha nécessite Windows 10 ou 11 en 64 bits."
    Abort
  ${EndIf}
  ${If} ${FileExists} "$INSTDIR\*.*"
    ${IfNot} ${FileExists} "$INSTDIR\${OWNER_MARKER}"
      MessageBox MB_ICONSTOP|MB_OK "Le dossier $INSTDIR existe déjà et contient des fichiers qui ne proviennent pas de cet assistant. Déplacez le dossier pour conserver son contenu, puis relancez l’installation."
      Abort
    ${EndIf}
  ${EndIf}
FunctionEnd

Function ShowContents
  !insertmacro MUI_HEADER_TEXT "Fichiers inclus" "Consultez les documents et composants avant de continuer."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 0 100% 18u "${FILE_COUNT} fichiers inclus. Le guide et les licences seront accessibles dans le dossier installé."
  Pop $0
  ${NSD_CreateListBox} 0 20u 100% 110u ""
  Pop $ContentsList
  ${NSD_AddStyle} $ContentsList ${WS_HSCROLL}
  SendMessage $ContentsList ${LB_SETHORIZONTALEXTENT} 880 0
  !include "FileList.nsh"
  ${NSD_CreateLabel} 0 132u 100% 20u "Dossier d’installation par utilisateur  $INSTDIR"
  Pop $0
  nsDialogs::Show
FunctionEnd

Section "Application"
  CreateDirectory "$LOCALAPPDATA\Programs"
  GetTempFileName $Staging "$LOCALAPPDATA\Programs"
  ${If} $Staging == ""
    Abort "Impossible de créer un dossier temporaire pour l’installation."
  ${EndIf}
  Delete "$Staging"
  ClearErrors
  SetOutPath "$Staging"
  File /r "Payload\*"
  IfErrors install_failed
  WriteUninstaller "$Staging\${UNINSTALL_EXE}"
  IfErrors install_failed
  FileOpen $0 "$Staging\${OWNER_MARKER}" w
  IfErrors install_failed
  FileWrite $0 "Effects chicha ${VERSION}$\r$\n"
  FileClose $0
  IfErrors install_failed
  SetOutPath "$LOCALAPPDATA\Programs"
  ${If} ${FileExists} "$INSTDIR\${OWNER_MARKER}"
    ClearErrors
    Rename "$INSTDIR" "$Staging.backup"
    IfErrors install_failed
    StrCpy $Backup "$Staging.backup"
  ${EndIf}
  ClearErrors
  Rename "$Staging" "$INSTDIR"
  IfErrors restore_previous
  StrCpy $Staging ""
  ${If} $Backup != ""
    RMDir /r "$Backup"
  ${EndIf}

  WriteRegStr HKCU "${REG_KEY}" "DisplayName" "Effects chicha"
  WriteRegStr HKCU "${REG_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REG_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REG_KEY}" "DisplayIcon" "$INSTDIR\Effects-chicha.ico"
  WriteRegStr HKCU "${REG_KEY}" "UninstallString" '$\"$INSTDIR\${UNINSTALL_EXE}$\"'
  WriteRegDWORD HKCU "${REG_KEY}" "EstimatedSize" ${SIZE_KB}
  WriteRegDWORD HKCU "${REG_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REG_KEY}" "NoRepair" 1
  Goto install_done

 restore_previous:
  ${If} $Backup != ""
    ClearErrors
    Rename "$Backup" "$INSTDIR"
    IfErrors restore_failed
  ${EndIf}
 install_failed:
  SetOutPath "$LOCALAPPDATA\Programs"
  RMDir /r "$Staging"
  Abort "L’installation a échoué. Fermez Effects chicha et réessayez."
 restore_failed:
  RMDir /r "$Staging"
  Abort "L’installation a échoué. Les fichiers de la version précédente sont dans $Backup."
 install_done:
SectionEnd

Function ShowFinish
  !insertmacro MUI_HEADER_TEXT "Installation terminée" "Choisissez les raccourcis à créer."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 6u 100% 28u "Effects chicha ${VERSION} est installé.$\r$\nCochez les raccourcis souhaités, puis cliquez sur Terminer."
  Pop $0
  ${NSD_CreateCheckBox} 0 44u 100% 14u "Créer un raccourci sur le Bureau"
  Pop $DesktopChoice
  ${NSD_CreateCheckBox} 0 66u 100% 14u "Créer un raccourci dans le menu Démarrer de Windows"
  Pop $StartChoice
  ClearErrors
  ReadRegDWORD $PreviousDesktop HKCU "${REG_KEY}" "DesktopShortcut"
  ${If} ${Errors}
    StrCpy $PreviousDesktop 0
  ${EndIf}
  ClearErrors
  ReadRegDWORD $PreviousStart HKCU "${REG_KEY}" "StartShortcut"
  ${If} ${Errors}
    ${NSD_Check} $StartChoice
    StrCpy $PreviousStart 0
  ${ElseIf} $PreviousStart == 1
    ${NSD_Check} $StartChoice
  ${EndIf}
  ${If} $PreviousDesktop == 1
    ${NSD_Check} $DesktopChoice
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:Terminer"
  GetDlgItem $0 $HWNDPARENT 3
  EnableWindow $0 0
  GetDlgItem $0 $HWNDPARENT 2
  EnableWindow $0 0
  nsDialogs::Show
FunctionEnd

!macro UpdateShortcut CHECK PREVIOUS SHORTCUT REG_VALUE
  ${NSD_GetState} ${CHECK} $0
  ${If} $0 == ${BST_CHECKED}
    ClearErrors
    CreateShortCut "${SHORTCUT}" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\Effects-chicha.ico" 0
    ${If} ${Errors}
      MessageBox MB_ICONEXCLAMATION|MB_OK "Windows n’a pas pu créer le raccourci $\"${SHORTCUT}$\". Effects chicha est installé dans $INSTDIR."
    ${Else}
      WriteRegDWORD HKCU "${REG_KEY}" "${REG_VALUE}" 1
    ${EndIf}
  ${ElseIf} ${PREVIOUS} == 1
    Delete "${SHORTCUT}"
    WriteRegDWORD HKCU "${REG_KEY}" "${REG_VALUE}" 0
  ${Else}
    WriteRegDWORD HKCU "${REG_KEY}" "${REG_VALUE}" 0
  ${EndIf}
!macroend

Function ApplyShortcuts
  SetOutPath "$INSTDIR"
  !insertmacro UpdateShortcut $DesktopChoice $PreviousDesktop "$DESKTOP\Effects chicha.lnk" "DesktopShortcut"
  !insertmacro UpdateShortcut $StartChoice $PreviousStart "$SMPROGRAMS\Effects chicha.lnk" "StartShortcut"
FunctionEnd

Section "Uninstall"
  SetShellVarContext current
  ${IfNot} ${FileExists} "$INSTDIR\${OWNER_MARKER}"
    Abort "Le dossier de cette installation est introuvable."
  ${EndIf}
  SetOutPath "$LOCALAPPDATA\Programs"
  GetTempFileName $Staging "$LOCALAPPDATA\Programs"
  ${If} $Staging == ""
    Abort "Impossible de préparer la désinstallation."
  ${EndIf}
  Delete "$Staging"
  ClearErrors
  Rename "$INSTDIR" "$Staging"
  IfErrors uninstall_failed
  RMDir /r "$Staging"
  ReadRegDWORD $0 HKCU "${REG_KEY}" "DesktopShortcut"
  ${If} $0 == 1
    Delete "$DESKTOP\Effects chicha.lnk"
  ${EndIf}
  ReadRegDWORD $0 HKCU "${REG_KEY}" "StartShortcut"
  ${If} $0 == 1
    Delete "$SMPROGRAMS\Effects chicha.lnk"
  ${EndIf}
  DeleteRegKey HKCU "${REG_KEY}"
  Goto uninstall_done
 uninstall_failed:
  Abort "Fermez Effects chicha, puis relancez la désinstallation."
 uninstall_done:
SectionEnd
