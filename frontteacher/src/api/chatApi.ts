import { firstName } from '../lib/format'
import type { Chat, ChatData, ChatList, ChatRow, Database, QuietHours } from '../types'
import { me, parentsOf, planHasChat, roomsOf } from './access'
import { ApiError } from './errors'
import { change, changeNow, isOffline, newId, read } from './store'

/*
 * BACKEND MUST CHECK: only this teacher and this parent can read a chat. The school's admin
 * gets a copy only after "Report", and then only of that chat.
 */

/** A chat is named by its parent and child. The teacher is always the one logged in. */
export const chatId = (parentId: string, studentId: string) => `${parentId}_${studentId}`

const findChat = (db: Database, id: string) => db.chats.find((chat) => chat.teacherId === me(db).id && chatId(chat.parentId, chat.studentId) === id)

const unreadOf = (chat?: Chat) => chat?.messages.filter((message) => message.from === 'parent' && message.state !== 'Seen').length ?? 0

export const unreadChats = (db: Database) => (planHasChat(db) ? db.chats.filter((chat) => chat.teacherId === me(db).id && unreadOf(chat) > 0) : [])

/** "Hana Tesfaye, mother of Sara (Grade 9 A)". */
export function chatTitle(db: Database, parentId: string, studentId: string) {
  const student = db.students.find((item) => item.id === studentId)
  const parent = parentsOf(db, studentId).find((item) => item.id === parentId)
  // The school removed the link. The teacher can still read the old chat.
  if (!student || !parent) return `${db.parents.find((item) => item.id === parentId)?.name ?? 'Parent'}, no longer a contact of ${student ? firstName(student.name) : 'this student'}`
  const room = db.classes.find((item) => item.id === student.classId)
  return `${parent.name}, ${parent.relationship.toLowerCase()} of ${firstName(student.name)} (${room?.name ?? 'no class'})`
}

/** Every parent of every student this teacher has now. */
function ownFamilies(db: Database) {
  const classIds = new Set(roomsOf(db, me(db)).map(({ classRoom }) => classRoom.id))
  return db.students
    .filter((student) => student.classId && classIds.has(student.classId))
    .flatMap((student) => parentsOf(db, student.id).map((parent) => ({ id: chatId(parent.id, student.id), parentId: parent.id, studentId: student.id })))
}

const rowOf = (db: Database, parentId: string, studentId: string, chat?: Chat): ChatRow => ({
  id: chatId(parentId, studentId),
  title: chatTitle(db, parentId, studentId),
  last: chat?.messages.at(-1),
  unread: unreadOf(chat),
})

export const getChats = () =>
  read<ChatList>(
    (db) => {
      if (!planHasChat(db)) return { allowed: false, chats: [], others: [] }
      const chats = db.chats.filter((chat) => chat.teacherId === me(db).id && chat.messages.length > 0)
      const started = new Set(chats.map((chat) => chatId(chat.parentId, chat.studentId)))
      return {
        allowed: true,
        chats: chats.map((chat) => rowOf(db, chat.parentId, chat.studentId, chat)).sort((a, b) => b.last!.at.localeCompare(a.last!.at)),
        others: ownFamilies(db).filter(({ id }) => !started.has(id)).map(({ parentId, studentId }) => rowOf(db, parentId, studentId)).sort((a, b) => a.title.localeCompare(b.title)),
      }
    },
    (data) => ({ ...data, chats: [], others: [] }),
  )

export const getChat = (id: string) =>
  read<ChatData>((db) => {
    const chat = findChat(db, id)
    const family = ownFamilies(db).find((item) => item.id === id)
    const found = chat ?? family
    if (!found) throw new ApiError('This chat does not exist.', { notFound: true })
    return { ...rowOf(db, found.parentId, found.studentId, chat), allowed: planHasChat(db), canWrite: !!family, messages: chat?.messages ?? [], reportedAt: chat?.reportedAt }
  })

function checkCanWrite(db: Database, id: string) {
  if (!planHasChat(db)) throw new ApiError("Your school's plan does not include chat.")
  const family = ownFamilies(db).find((item) => item.id === id)
  if (!family) throw new ApiError('You can only read this chat.')
  return family
}

/** Without internet the message stays in the chat as "Failed", with "Try again". */
export async function sendChat(id: string, text: string) {
  if (!text.trim()) return
  changeNow((db) => {
    const { parentId, studentId } = checkCanWrite(db, id)
    let chat = findChat(db, id)
    if (!chat) db.chats.push((chat = { teacherId: me(db).id, parentId, studentId, messages: [] }))
    chat.messages.push({ id: newId(), from: 'teacher', text: text.trim(), at: new Date().toISOString(), state: isOffline() ? 'Failed' : 'Sent' })
  })
}

export const sendChatAgain = (id: string, messageId: string) =>
  change((db) => {
    checkCanWrite(db, id)
    const message = findChat(db, id)?.messages.find((item) => item.id === messageId && item.state === 'Failed')
    if (message) Object.assign(message, { state: 'Sent', at: new Date().toISOString() })
  })

export const markChatSeen = (id: string) =>
  change((db) => {
    for (const message of findChat(db, id)?.messages ?? []) if (message.from === 'parent') message.state = 'Seen'
  })

export const reportChat = (id: string) =>
  change((db) => {
    const chat = findChat(db, id)
    if (!chat) throw new ApiError('There is nothing to report yet.')
    chat.reportedAt = new Date().toISOString()
  })

/* ---------- Quiet hours ---------- */

export const noQuietHours: QuietHours = { on: false, from: '20:00', to: '07:00' }

/** Also right when the hours go past midnight, such as 20:00 to 07:00. */
export function isQuiet({ on, from, to }: QuietHours, date: Date) {
  const now = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return on && (from <= to ? now >= from && now < to : now >= from || now < to)
}

export const saveQuietHours = (hours: QuietHours) =>
  change((db) => {
    if (!hours.from || !hours.to || hours.from === hours.to) throw new ApiError('Choose two different times.')
    db.quietHours[me(db).id] = hours
  })
