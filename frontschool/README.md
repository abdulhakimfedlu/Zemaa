# Zema Learn: school dashboard

The dashboard of one school, used by its school admins. Front end only, with sample data.

```
npm run dev
npm run build
npm run lint
```

- Sample data: `src/data/sampleData.ts`
- The only file that talks to data, and the one the backend replaces: `src/api/schoolApi.ts`
- The home page address for "Register your school": `VITE_HOME_URL` (default `http://localhost:5173`)
- Add `?preview=loading`, `?preview=empty` or `?preview=error` before the `#` to see those states.

## Payments (Chapa test mode)

The Payments page needs `demo-server` running with a Chapa test key. It sends only the school and
the plan; the server decides the price and alone talks to Chapa. Server address: `VITE_SERVER_URL`
(default `http://localhost:4400`).
