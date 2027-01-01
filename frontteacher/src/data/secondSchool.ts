/*
 * A second sample school, with one child: Naomi, the sister of Caleb at Hope School. Their father
 * sees both in frontparent. It has its own records, as every school will have on the backend, so
 * nothing of one school can show up in the other. The teacher app opens only Hope School.
 * Every name and number is invented.
 */
import { addDays, dayOf, isSchoolDay } from '../lib/format'
import type { Database, Term } from '../types'
import { readyPlans } from './readyPlans'

export function secondSchool(now: Date, terms: Term[]): Database {
  const at = (daysAgo: number, time = '09:00') => `${dayOf(addDays(now, -daysAgo))}T${time}:00`
  const classId = 'class-b-10A'
  const studentId = 'student-101'
  const days = Array.from({ length: 20 }, (_, i) => addDays(now, -i - 1)).filter(isSchoolDay).slice(0, 10)

  return {
    // This plan has no chat.
    school: { name: 'Blue Gate School', plan: 'Standard', phone: '+251 900 200 002' },
    terms,
    teachers: [
      { id: 'teacher-101', staffNumber: 'B-001', name: 'Ruth Tadele', phone: '+251 900 300 101' },
      { id: 'teacher-102', staffNumber: 'B-002', name: 'Daniel Mekuria', phone: '+251 900 300 102' },
    ],
    classes: [{ id: classId, name: 'Grade 10 A', grade: 10, homeroomTeacherId: 'teacher-101' }],
    teaching: [
      { id: 'b-mathematics-10a', classId, subject: 'Mathematics', teacherId: 'teacher-101' },
      { id: 'b-english-10a', classId, subject: 'English', teacherId: 'teacher-102' },
    ],
    students: [{ id: studentId, studentNumber: 'BG-0001', name: 'Naomi Demissie', classId }],
    parents: [{ id: 'parent-2', name: 'Desta Gelila', phone: '+251 900 100 002', children: [{ studentId, relationship: 'Father' }] }],
    announcements: [{ id: 'note-101', title: 'Sports day is on Saturday', text: 'Parents are welcome from 9 in the morning.', audience: 'Everyone', sentAt: at(2) }],
    attendance: days.map((day, i) => ({ classId, studentId, date: dayOf(day), status: i === 3 ? 'Late' : 'Present' })),
    notices: [],
    undo: {},
    books: {
      'b-mathematics-10a|term-1': {
        parts: readyPlans[0].parts.map(([name, points], i) => ({ id: `part-${i + 1}`, name, points })),
        works: [{ id: 'work-1', partId: 'part-1', name: 'Quiz 1', max: 10, published: true, publishedAt: at(4), marks: { [studentId]: 7 } }],
        history: [],
      },
    },
    messages: [{ id: 'message-101', room: 'b-english-10a', title: 'Bring a dictionary', text: 'We use it in every lesson this week.', sentAt: at(1, '10:30'), seenBy: [] }],
    chats: [],
    familyNotes: [],
    reasons: [],
    quietHours: {},
    read: {},
    studentAccounts: {},
    studentRead: {},
    studentDone: {},
    parentRead: {},
    leftStudents: [],
    pretendOffline: false,
    otherSchools: [],
  }
}
