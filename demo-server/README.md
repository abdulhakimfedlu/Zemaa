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

Then start the two apps with `npm run dev` in `fronthome` and in `frontowner`.

To start again with no requests, stop the server and delete `data.json`.
To use another address, set `PORT` here and `VITE_SERVER_URL` in both apps.
