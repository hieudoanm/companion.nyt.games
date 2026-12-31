# Safari extension

The Chromium/Firefox-style web extension source lives in `../typescript`.
This directory contains the SwiftUI host app, Safari web-extension handler,
and a committed Xcode project (`NytGames.xcodeproj`) generated with
[xcodegen](https://github.com/yonaskolb/XcodeGen) from `project.yml`.

Build and package with:

```sh
cd packages/extensions/browsers
make safari
```

That refreshes the TypeScript MV3 build, copies `../typescript/dist/v3` into
`Resources/`, builds the app with `xcodebuild`, and produces
`../download/extension-browser-nyt-games-safari.zip`.

To regenerate the Xcode project after changing `project.yml`:

```sh
cd packages/extensions/browsers/swift
xcodegen --spec project.yml
```

Sign the extension with your Apple development team (`SAFARI_IDENTITY`) for
distribution, then enable it in Safari's extension settings.
