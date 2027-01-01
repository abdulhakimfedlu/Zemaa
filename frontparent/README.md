# Zema Learn: parent area

For the parents of students, on a phone first. There is no server yet: it uses the records of `frontteacher` in the same browser, so **`frontteacher` must be running too**.

```
cd frontteacher && npm run dev
cd frontparent && npm run dev
```

- There is no log in page. The bar marked "Demo only" chooses a sample parent. Hana has two children at one school. Desta has two children at two schools. All names are invented.
- Who the parent is: `src/lib/currentParent.ts`, and nowhere else. The real log in goes there.
- What the backend replaces: `src/api/server.ts` and `src/data/link.ts`. The answers it must give, and the checks, are in `frontteacher/src/parent`.
- Address of `frontteacher`: `VITE_TEACHER_URL`. Without it, the app finds it on ports 5173 to 5180.
- "Demo preview" in `frontteacher` can pause the school's account, and remove a parent from a student.
- Attendance shows after the teacher's 10 minutes to undo. To try it quickly, start `frontteacher` with `VITE_UNDO_SECONDS=10`.
- "Mark absent" in `frontteacher` > Attendance shows the alert here, and the reason from here shows there.
- Add `?preview=loading`, `?preview=empty` or `?preview=error` before the `#` to see those states.
