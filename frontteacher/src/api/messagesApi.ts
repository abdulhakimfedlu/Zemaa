import type { ClassMessage, Database, MessagesData } from '../types'
import { ownRoom, studentsOf } from './access'
import { ApiError } from './errors'
import { change, newId, read } from './store'

/* BACKEND MUST DO: keep the file, check its type and size, and scan it. Here only its name is kept. */
export const maxFileSize = 10_000_000

export const getMessages = (roomId: string) =>
  read<MessagesData>(
    (db) => {
      const students = studentsOf(db, ownRoom(db, roomId).classRoom.id)
      return {
        students: students.length,
        list: db.messages
          .filter((message) => message.room === roomId)
          .sort((a, b) => b.sentAt.localeCompare(a.sentAt))
          .map((message) => ({ ...message, seen: students.filter(({ id }) => message.seenBy.includes(id)).length })),
      }
    },
    (data) => ({ ...data, list: [] }),
  )

export type MessageInput = Pick<ClassMessage, 'title' | 'text' | 'dueOn' | 'file'>

function checked({ title, text, dueOn, file }: MessageInput): MessageInput {
  if (!title.trim()) throw new ApiError('Write a title.', { field: 'title' })
  if (!text.trim()) throw new ApiError('Write a message.', { field: 'text' })
  if (file && file.size > maxFileSize) throw new ApiError('The file can be 10 MB at most.')
  return { title: title.trim(), text: text.trim(), dueOn: dueOn || undefined, file }
}

function findMessage(db: Database, roomId: string, id: string) {
  ownRoom(db, roomId)
  const message = db.messages.find((item) => item.id === id && item.room === roomId)
  if (!message) throw new ApiError('This message was removed.')
  return message
}

export const sendMessage = (roomId: string, input: MessageInput) =>
  change((db) => {
    ownRoom(db, roomId)
    db.messages.push({ ...checked(input), id: newId(), room: roomId, sentAt: new Date().toISOString(), seenBy: [] })
  })

export const editMessage = (roomId: string, id: string, input: MessageInput) =>
  change((db) => {
    Object.assign(findMessage(db, roomId, id), checked(input), { editedAt: new Date().toISOString() })
  })

export const removeMessage = (roomId: string, id: string) =>
  change((db) => {
    const message = findMessage(db, roomId, id)
    db.messages = db.messages.filter((item) => item !== message)
  })
