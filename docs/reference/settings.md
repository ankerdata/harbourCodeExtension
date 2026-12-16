# Settings

Settings are changed in **File → Preferences → Settings** (<kbd>Ctrl</kbd>+<kbd>,</kbd>): search for
`harbour` to see all of them. Choose the **Workspace** tab for the settings of a project (saved in
`.vscode/settings.json` and shared with the team) and the **User** tab for your own.

## A settings.json for a project

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include"],
  "harbour.warningLevel": 2,
  "[harbour]": {
    "editor.formatOnSave": true
  }
}
```

## Every setting

This list is generated from the code of the extension (`client/package.json`), so it always matches the installed version. The guide pages explain each feature with examples: [Checking the code](../guide/validation), [Formatting the code](../guide/formatting).

<SettingsTable lang="en" />
