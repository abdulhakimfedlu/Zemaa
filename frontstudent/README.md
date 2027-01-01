# Zema Learn: student area

For the students of a school. There is no server yet: it uses the records of `frontteacher` in the same browser, so **`frontteacher` must be running too**.

```
cd frontteacher && npm run dev
cd frontstudent && npm run dev
```

- Sample log in: `hs0001` (Sara) to `hs0040`, first password `card-1234`. All names are invented.
- What the backend replaces: `src/api/server.ts` and `src/data/link.ts`. The answers it must give are in `frontteacher/src/student`.
- Address of `frontteacher`: `VITE_TEACHER_URL`. Without it, the app finds it on ports 5173 to 5180.
- "Demo preview" in `frontteacher` can give a new login card, or pause the school's account.
- Add `?preview=loading`, `?preview=empty` or `?preview=error` before the `#` to see those states.
