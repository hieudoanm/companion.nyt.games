# Safari extension

The Chromium/Firefox-style web extension source lives in `../typescript`.

After running `npm run build` from the repository root, generate a Safari extension project with Apple's converter:

```sh
cd packages/extensions/browsers/swift
xcrun safari-web-extension-converter ../typescript/dist --project-location . --app-name "NYT Games Companion" --bundle-identifier com.example.companion-nyt-games
```

Open the generated Xcode project, sign the extension with your Apple development team, then enable it in Safari's extension settings.

The converter command is intentionally not run as part of the normal build because it requires Xcode and generates machine-specific project files.
