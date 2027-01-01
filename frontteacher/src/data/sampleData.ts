/*
 * ALL SAMPLE DATA IS HERE. Every name and number is invented.
 * frontschool keeps its own copy of these names, so change both together.
 * Days are counted from the day the app is first opened.
 */
import { addDays, dayOf, isSchoolDay } from '../lib/format'
import type { AttendanceRecord, AttendanceStatus, Book, Chat, ClassRoom, Database, Mark, Parent, Student, Teacher, Teaching } from '../types'
import { readyPlans } from './readyPlans'
import { secondSchool } from './secondSchool'

const firstNames = ['Abel', 'Bethel', 'Caleb', 'Dagim', 'Eden', 'Fikir', 'Gelila', 'Henok', 'Iman', 'Kaleb', 'Lidya', 'Mahlet', 'Nahom', 'Rahel', 'Saron', 'Tsion', 'Yared', 'Zewdu', 'Amen', 'Biruk']
const familyNames = ['Tesfaye', 'Assefa', 'Negash', 'Desta', 'Mulugeta', 'Yilma', 'Wolde', 'Ayele', 'Gebre', 'Lemma', 'Shiferaw', 'Kassa', 'Fantahun', 'Abera', 'Demissie', 'Getachew', 'Teklu', 'Belay', 'Hailu', 'Sisay']

const three = (number: number) => String(number).padStart(3, '0')
const list = <T,>(length: number, make: (i: number) => T) => Array.from({ length }, (_, i) => make(i))

/* ---------- People and classes ---------- */

const teachers: Teacher[] = ['Dawit Alemu', 'Sara Bekele', 'Yonas Tadesse', 'Hana Girma', 'Samuel Kebede', 'Liya Mengistu', 'Abel Worku', 'Marta Haile'].map((name, i) => ({
  id: `teacher-${i + 1}`, staffNumber: `T-${three(i + 1)}`, name, phone: `+251 900 300 ${three(i + 1)}`,
}))

/* Grade 12 A has no homeroom teacher yet. */
const classes: ClassRoom[] = ['9A', '9B', '10A', '10B', '11A', '12A'].map((code, i) => ({
  id: `class-${code}`, name: `Grade ${code.slice(0, -1)} ${code.slice(-1)}`, grade: Number(code.slice(0, -1)), homeroomTeacherId: i < 5 ? teachers[i].id : undefined,
}))

/* Who teaches what, and where. Nobody teaches every class, so each teacher sees a different list. */
const subjects: [subject: string, teacher: number, classes: string[]][] = [
  ['Mathematics', 1, ['9A', '9B', '10A', '10B']],
  ['English', 2, ['9A', '9B', '10A', '10B']],
  ['Biology', 3, ['10A', '10B', '11A', '12A']],
  ['Chemistry', 4, ['10B', '11A', '12A']],
  ['Physics', 5, ['11A', '12A']],
  ['Mathematics', 5, ['11A', '12A']],
  ['Amharic', 6, ['9A', '9B', '10A']],
  ['History', 7, ['9A', '10A', '11A']],
  ['Geography', 7, ['9B', '12A']],
  ['English', 8, ['11A', '12A']],
]
const teaching: Teaching[] = subjects.flatMap(([subject, teacher, codes]) =>
  codes.map((code) => ({ id: `${subject}-${code}`.toLowerCase(), classId: `class-${code}`, subject, teacherId: `teacher-${teacher}` })),
)

/* 40 students. All but the last 2 are in a class. Sara and Bethel Tesfaye are sisters. */
const students: Student[] = list(40, (i) => ({
  id: `student-${i + 1}`,
  studentNumber: `HS-${String(i + 1).padStart(4, '0')}`,
  name: i === 0 ? 'Sara Tesfaye' : i === 1 ? 'Bethel Tesfaye' : `${firstNames[i % 20]} ${familyNames[(i * 7 + Math.floor(i / 20)) % 20]}`,
  classId: i < 38 ? classes[i % 6].id : undefined,
}))

/* Students 36 to 40 have no parent. Hana has two children. Sara has two parents. */
const parents: Parent[] = [
  { id: 'parent-1', name: 'Hana Tesfaye', phone: '+251 900 100 001', children: [{ studentId: 'student-1', relationship: 'Mother' }, { studentId: 'student-2', relationship: 'Mother' }] },
  ...list(33, (i) => ({
    id: `parent-${i + 2}`,
    name: `${familyNames[((i + 1) * 3) % 20]} ${firstNames[(i + 6) % 20]}`,
    phone: `+251 900 100 ${three(i + 2)}`,
    children: [{ studentId: `student-${i + 3}`, relationship: i % 2 ? 'Mother' : 'Father' }],
  })),
  { id: 'parent-35', name: 'Tesfaye Wolde', phone: '+251 900 100 035', children: [{ studentId: 'student-1', relationship: 'Father' }] },
]

/* ---------- Attendance ---------- */

/** The last 10 school days, for each class that has a homeroom teacher to take it. */
function pastAttendance(now: Date): AttendanceRecord[] {
  const days: string[] = []
  for (let back = 1; days.length < 10; back += 1) if (isSchoolDay(addDays(now, -back))) days.push(dayOf(addDays(now, -back)))
  const unusual: Record<number, AttendanceStatus> = { 0: 'Absent', 1: 'Late', 2: 'Excused' }
  return students.flatMap((student, i) => {
    const room = classes.find((item) => item.id === student.classId)
    if (!room?.homeroomTeacherId) return []
    return days.map((date, d) => ({ classId: room.id, studentId: student.id, date, status: unusual[(i * 7 + d * 5) % 23] ?? 'Present' }))
  })
}

/* ---------- Marks ---------- */

/** Invented marks between half and all of `max`. `seed` makes each work different. */
function marksFor(room: string, max: number, seed: number, special: Record<string, Mark> = {}): Record<string, Mark> {
  const { classId } = teaching.find((item) => item.id === room)!
  const marks = students.filter((student) => student.classId === classId).map((student, i): [string, Mark] => [student.id, Math.round(max * (0.5 + (((i + 1) * 7 + seed * 5) % 11) / 20))])
  return { ...Object.fromEntries(marks), ...special }
}

const planParts = (index: number) => readyPlans[index].parts.map(([name, points], i) => ({ id: `part-${i + 1}`, name, points }))

function sampleBooks(at: (daysAgo: number) => string): Record<string, Book> {
  const midExam = marksFor('mathematics-9a', 30, 4, { 'student-1': 24, 'student-13': 'Excused' })
  return {
    /* Sara has 49 of 60. A final exam of 32 makes 81. */
    'mathematics-9a|term-1': {
      parts: planParts(0),
      works: [
        { id: 'work-1', partId: 'part-1', name: 'Quiz 1', max: 10, published: true, publishedAt: at(30), marks: marksFor('mathematics-9a', 10, 1, { 'student-1': 8 }) },
        { id: 'work-2', partId: 'part-2', name: 'Assignment 1', max: 10, published: true, publishedAt: at(20), marks: marksFor('mathematics-9a', 10, 2, { 'student-1': 8, 'student-7': 'Missed' }) },
        { id: 'work-3', partId: 'part-2', name: 'Assignment 2', max: 10, published: true, publishedAt: at(2), marks: marksFor('mathematics-9a', 10, 3, { 'student-1': 9 }) },
        { id: 'work-4', partId: 'part-3', name: 'Mid exam', max: 30, published: false, marks: midExam },
        { id: 'work-5', partId: 'part-4', name: 'Final exam', max: 40, published: false, marks: {} },
      ],
      history: [],
    },
    'mathematics-10a|term-1': {
      parts: planParts(1),
      works: [{ id: 'work-1', partId: 'part-1', name: 'Test 1', max: 20, published: true, publishedAt: at(9), marks: marksFor('mathematics-10a', 20, 2) }],
      history: [],
    },
    'english-9a|term-1': {
      parts: planParts(2),
      works: [{ id: 'work-1', partId: 'part-3', name: 'Reading test', max: 20, published: true, publishedAt: at(16), marks: marksFor('english-9a', 20, 5) }],
      history: [],
    },
  }
}

/* ---------- Everything together ---------- */

export function sampleData(now = new Date()): Database {
  const at = (daysAgo: number, time = '09:00') => `${dayOf(addDays(now, -daysAgo))}T${time}:00`
  const chats: Chat[] = [
    {
      teacherId: 'teacher-1', parentId: 'parent-1', studentId: 'student-1',
      messages: [
        { id: 'chat-1', from: 'teacher', text: 'Hello. Sara did well in the last assignment.', at: at(3, '15:10'), state: 'Seen' },
        { id: 'chat-2', from: 'parent', text: 'Thank you. What should Sara practise for the final exam?', at: at(1, '17:40'), state: 'Sent' },
      ],
    },
    {
      teacherId: 'teacher-1', parentId: 'parent-1', studentId: 'student-2',
      messages: [{ id: 'chat-3', from: 'teacher', text: 'Bethel forgot the exercise book today. Please bring it tomorrow.', at: at(6, '12:05'), state: 'Seen' }],
    },
    {
      // This student moved to Grade 11 A, which Dawit does not teach.
      teacherId: 'teacher-1', parentId: 'parent-4', studentId: 'student-5',
      messages: [{ id: 'chat-4', from: 'parent', text: 'Thank you for your help this year.', at: at(20, '10:30'), state: 'Seen' }],
    },
  ]
  const terms = [
    { id: 'term-1', name: 'First term', startsOn: '2026-09-14', endsOn: '2027-01-29' },
    { id: 'term-2', name: 'Second term', startsOn: '2027-02-15', endsOn: '2027-06-25' },
  ]
  return {
    school: { name: 'Hope School', plan: 'Free trial', phone: '+251 900 200 001' },
    terms,
    teachers, classes, teaching, students, parents,
    announcements: [
      { id: 'note-4', title: 'The library is open until 5 on Tuesdays', text: 'Bring your student card. You can borrow two books.', audience: 'All students', sentAt: at(1, '08:30') },
      { id: 'note-2', title: 'Staff meeting moved to Friday', audience: 'All teachers', sentAt: at(5) },
      { id: 'note-3', title: 'School is closed for the holiday', audience: 'Everyone', sentAt: at(11) },
    ],
    attendance: pastAttendance(now),
    notices: [],
    undo: {},
    books: sampleBooks(at),
    messages: [
      { id: 'message-1', room: 'mathematics-9a', title: 'Exercises on page 52', text: 'Do exercises 1 to 8 in your exercise book.', dueOn: dayOf(addDays(now, 3)), sentAt: at(1, '11:20'), seenBy: ['student-7', 'student-13', 'student-19'] },
      { id: 'message-2', room: 'english-9a', title: 'Read page 40', text: 'Read page 40 and write down five new words.', sentAt: at(2, '10:00'), seenBy: ['student-1'] },
    ],
    chats,
    familyNotes: [],
    reasons: [],
    quietHours: {},
    read: {},
    studentAccounts: {},
    studentRead: {},
    studentDone: {},
    parentRead: {},
    leftStudents: ['student-40'],
    pretendOffline: false,
    otherSchools: [secondSchool(now, terms)],
  }
}
