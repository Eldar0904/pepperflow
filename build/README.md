# Building Pepperflow for another device

## Create the Windows installer

```powershell
cd C:\Users\Pine\Documents\PINE\pepperflow-v2
npm install
npm run dist
```

Output:

```
release\2.0.0\Pepperflow-Setup-2.0.0.exe
```

Copy that `.exe` to the other Windows PC and run it. No Node.js required on the target machine.

## If the build fails on code signing (symlink error)

The `dist` script disables auto-discovery of signing certificates. If it still fails, run manually:

```powershell
$env:CSC_IDENTITY_AUTO_DISCOVERY = 'false'
npm run build
npx electron-builder --win --config electron-builder.yml
```

## Optional: custom app icon

Add `build/icon.ico` (256×256) before running `npm run dist`.

## User data location (after install)

```
%APPDATA%\pepperflow-v2\data\
```

Tasks, agents, settings, and other local data are stored there per Windows user account.
