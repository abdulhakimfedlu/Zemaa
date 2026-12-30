/*
 * ALL SAMPLE DATA IS HERE. Every name is invented.
 * Days are counted from today, so the preview does not go out of date.
 */
import { addDays, dayOf } from '../lib/format'
import { addMonths } from '../lib/subscription'
import { plans, trial } from './plans'
import type { ClassRoom, Database, Parent, Student, Teacher } from '../types'

const inDays = (days: number) => dayOf(addDays(new Date(), days))
const at = (daysAgo: number) => `${inDays(-daysAgo)}T09:00:00`

const teacherNames = ['Dawit Alemu', 'Sara Bekele', 'Yonas Tadesse', 'Hana Girma', 'Samuel Kebede', 'Liya Mengistu', 'Abel Worku', 'Marta Haile']

const teachers: Teacher[] = teacherNames.map((name, i) => ({ id: `teacher-${i + 1}`, staffNumber: `T-${String(i + 1).padStart(3, '0')}`, name }))

/* Grade 12 A has no homeroom teacher yet. */
const classes: ClassRoom[] = ['9A', '9B', '10A', '10B', '11A', '12A'].map((code, i) => ({
  id: `class-${code}`,
  name: `Grade ${code.slice(0, -1)} ${code.slice(-1)}`,
  grade: Number(code.slice(0, -1)),
  homeroomTeacherId: i < 5 ? teachers[i].id : undefined,
}))

const firstNames = ['Abel', 'Bethel', 'Caleb', 'Dagim', 'Eden', 'Fikir', 'Gelila', 'Henok', 'Iman', 'Kaleb', 'Lidya', 'Mahlet', 'Nahom', 'Rahel', 'Saron', 'Tsion', 'Yared', 'Zewdu', 'Amen', 'Biruk']
const familyNames = ['Tesfaye', 'Assefa', 'Negash', 'Desta', 'Mulugeta', 'Yilma', 'Wolde', 'Ayele', 'Gebre', 'Lemma', 'Shiferaw', 'Kassa', 'Fantahun', 'Abera', 'Demissie', 'Getachew', 'Teklu', 'Belay', 'Hailu', 'Sisay']

/*
 * 40 students. All but the last 2 are in a class. A bigger number can be asked for,
 * to see how the plan limit behaves.
 */
const makeStudents = (total: number): Student[] =>
  Array.from({ length: total }, (_, i) => ({
    id: `student-${i + 1}`,
    studentNumber: `HS-${String(i + 1).padStart(4, '0')}`,
    name: `${firstNames[i % 20]} ${familyNames[(i * 7 + Math.floor(i / 20)) % 20]}`,
    classId: i < total - 2 ? classes[i % 6].id : undefined,
  }))

/*
 * Students 36 to 40 have no parent. The first parent has two children.
 * The other 33 parents have one child each, so there are 34 parents.
 */
const parents: Parent[] = Array.from({ length: 34 }, (_, i) => ({
  id: `parent-${i + 1}`,
  name: `${i % 2 ? 'Ato' : 'W/ro'} ${familyNames[(i * 3) % 20]} ${firstNames[(i + 5) % 20]}`,
  phone: `+251 900 100 ${String(i + 1).padStart(3, '0')}`,
  studentIds: i === 0 ? ['student-1', 'student-2'] : [`student-${i + 2}`],
}))

/** Hope School with `total` students, and `trialDays` left of its free trial. */
export const sampleData = (total = 40, trialDays = 23): Database => ({
  school: { name: 'Hope School', adminName: 'Meron Tadele', adminEmail: 'admin@hope.example' },
  year: {
    name: '2026/27',
    terms: [
      { id: 'term-1', name: 'First term', startsOn: '2026-09-14', endsOn: '2027-01-29' },
      { id: 'term-2', name: 'Second term', startsOn: '2027-02-15', endsOn: '2027-06-25' },
    ],
  },
  classes,
  teachers,
  students: makeStudents(total),
  parents,
  parentRequests: [
    { id: 'request-1', name: 'Tigist Alemayehu', phone: '+251 900 200 001', relationship: 'Mother', studentId: 'student-36', sentAt: at(1) },
    { id: 'request-2', name: 'Berhanu Sisay', phone: '+251 900 200 002', relationship: 'Father', studentId: 'student-37', sentAt: at(2) },
    { id: 'request-3', name: 'Almaz Teshome', phone: '+251 900 200 003', relationship: 'Guardian', studentId: 'student-38', sentAt: at(4) },
  ],
  announcements: [
    { id: 'note-1', title: 'Parents meeting on Saturday morning', audience: 'All parents', sentAt: at(2) },
    { id: 'note-2', title: 'Staff meeting moved to Friday', audience: 'All teachers', sentAt: at(5) },
    { id: 'note-3', title: 'School is closed for the holiday', audience: 'Everyone', sentAt: at(11) },
  ],
  subscription: { planId: plans[0].id, trialEndsOn: inDays(trialDays) },
})

/** A school on its first day, to show the first login and the empty states. */
export const newSchoolData = (): Database => ({
  school: { name: 'Hope School', adminName: 'Meron Tadele', adminEmail: 'admin@hope.example' },
  year: null,
  classes: [],
  teachers: [],
  students: [],
  parents: [],
  parentRequests: [],
  announcements: [],
  // The trial starts at this first log in.
  subscription: { planId: plans[0].id, trialEndsOn: addMonths(inDays(0), trial.months) },
})
