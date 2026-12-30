# Demo server

**Demo only. Do not publish. Replace with the real backend.**

It lets `fronthome` and `frontowner` share school registration requests on one computer.
It saves to `data.json`. It has no real log in, and it saves only the name of a license file.

## Start

```
cd demo-server
npm install      # first time only
npm start        # http://localhost:4400
```

The server reads `.env` when it starts. Copy `.env.example` to `.env` and put your Chapa test key after
the `=`. It then says `Chapa test key found` or `Chapa test key missing`. Git ignores `.env`.

Then start the two apps with `npm run dev` in `fronthome` and in `frontowner`.

To start again with no requests, stop the server and delete `data.json`.
To use another address, set `PORT` here and `VITE_SERVER_URL` in both apps.

## Payments (Chapa test mode, API v2)

- Only a key starting with `CHAPA_TEST_` is accepted. Only this server talks to Chapa.
- Prices are in `billing.js`. A plan edited in the owner app does not change them.
- Try the plan limit with `DEMO_STUDENTS=350 npm start` (PowerShell: `$env:DEMO_STUDENTS=350; npm start`).
- Tests, with a fake Chapa and no key: `npm test`.
