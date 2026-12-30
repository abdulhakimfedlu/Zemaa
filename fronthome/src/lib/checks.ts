const maxSize = 5 * 1024 * 1024

/** The first bytes of a PDF, JPG and PNG. A renamed file does not pass. */
const starts = [[0x25, 0x50, 0x44, 0x46], [0xff, 0xd8, 0xff], [0x89, 0x50, 0x4e, 0x47]]

export async function fileProblem(file: File): Promise<string | undefined> {
  if (file.size > maxSize) return 'This file is too big. Choose one up to 5 MB.'
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer())
  const known = starts.some((start) => start.every((byte, i) => bytes[i] === byte))
  return known && /\.(pdf|jpe?g|png)$/i.test(file.name) ? undefined : 'Choose a PDF, JPG or PNG file.'
}

export const emailProblem = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Enter a full email address, such as name@school.com.'

export function phoneProblem(value: string) {
  const digits = value.replace(/\D/g, '').length
  return /^\+?[\d\s()-]+$/.test(value.trim()) && digits >= 9 && digits <= 15 ? undefined : 'Enter a phone number with 9 to 15 digits.'
}

export const clock = (time: number) => new Date(time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
