# Zema Learn: teacher area

For the teachers of a school. It runs on its own, with placeholder data in the browser. There is no server yet.

```
npm run dev
npm test        # the mark calculations
npm run build
npm run lint
```

- Sample data: `src/data/sampleData.ts`. All names are invented.
- What the backend replaces: the files in `src/api`. `store.ts` and `demoApi.ts` are deleted then.
- There is no log in page for now: the app opens as a sample teacher. Change this in `src/data/demo.ts`.
- **Demo preview** in the menu shows what a student or parent receives, and can open the app as another teacher.
- Changes stay in this browser. "Start the demo again" on that page brings the sample data back.
- Add `?preview=loading`, `?preview=empty` or `?preview=error` before the `#` to see those states.
