# Zema Learn: school dashboard

The dashboard of one school, used by its school admins. It runs on its own, with sample data.

```
npm run dev
npm run build
npm run lint
```

- Sample data: `src/data/sampleData.ts`
- The only file that talks to data, and the one the backend replaces: `src/api/schoolApi.ts`
- The home page address for "Register your school": `VITE_HOME_URL` (default `http://localhost:5173`)
- Add `?preview=loading`, `?preview=empty` or `?preview=error` before the `#` to see those states.
