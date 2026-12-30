import type { Answers } from '../api/requestApi'

/* Typed answers only. The license file and the codes are never saved. */

const key = 'zema-register-draft'

export const emptyAnswers: Answers = {
  schoolName: '', schoolType: '', levels: [], city: '', area: '', schoolPhone: '', website: '',
  students: '', teachers: '', licenseNumber: '', fullName: '', position: '', email: '', mobile: '', plan: '',
}

export function loadDraft(): { answers: Answers; step: number } {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as { answers: Answers; step: number } | null
    if (saved) return { answers: { ...emptyAnswers, ...saved.answers }, step: saved.step }
  } catch {
    // Start with an empty form.
  }
  return { answers: emptyAnswers, step: 0 }
}

export function saveDraft(answers: Answers, step: number) {
  try {
    localStorage.setItem(key, JSON.stringify({ answers, step }))
  } catch {
    // The answers still stay while the page is open.
  }
}

export const clearDraft = () => localStorage.removeItem(key)
