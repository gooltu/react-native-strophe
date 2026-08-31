# react-native-strophe

[Strophe.js](https://github.com/strophe/strophejs) — an XMPP client library —
modified to run in React Native / Expo environments (no `window`, no native
`DOMParser`/`atob`/`btoa`).

Importing the package polyfills `global.DOMParser`, `global.document`,
`global.atob` and `global.btoa` (via `xmldom` and `base-64`), then attaches
`Strophe`, `$build`, `$iq`, `$msg` and `$pres` onto `global` — matching
upstream Strophe.js's usual global API — and also exports them normally.

## Status

Currently consumed locally via `file:` — not yet published to npm, and not
yet an Expo module (see Roadmap).

## Usage

In the app that depends on this package:

```json
{
  "dependencies": {
    "react-native-strophe": "file:../react-native-strophe"
  }
}
```

```ts
import { Strophe, $pres } from 'react-native-strophe';
// or import 'react-native-strophe' for the global-only side effect

const connection = new Strophe.Connection('wss://xmpp.example.com/ws');
connection.connect(jid, password, (status) => {
  if (status === Strophe.Status.CONNECTED) {
    connection.send($pres().tree());
  }
});
```

After changing files in this package while linked via `file:`, reinstall in
the consuming app (`npm install`) so the symlink/copy is refreshed, and
restart the Metro bundler.

## What's included

- `core.js` — Strophe core (`Strophe`, `Strophe.Connection`, `Strophe.Builder`, SASL mechanisms, `$build`/`$iq`/`$msg`/`$pres`)
- `bosh.js` — BOSH transport (`Strophe.Bosh`)
- `websocket.js` — WebSocket transport (`Strophe.Websocket`)
- `strophe.roster.js` — roster connection plugin
- `sha1.js` / `md5.js` — hashing used by SASL
- `utils.js` — small string utilities

## Roadmap

- Publish to npm (or a private registry) instead of `file:` linking.
- Convert to an Expo module / config plugin so it can ship as a proper Expo
  library (`npx create-expo-module` layout, `expo-module.config.json`).

## License

MIT — based on Strophe.js (Copyright 2006-2018, OGG, LLC), MIT licensed.
