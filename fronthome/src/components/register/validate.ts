import { isConfirmed, type Answers } from '../../api/requestApi'
import { findPlan, maxStudents } from '../../data/plans'
import { emailProblem, phoneProblem } from '../../lib/checks'

export type Errors = Partial<Record<keyof Answers | 'license' | 'allowed' | 'terms', string>>

const whole = /^[1-9]\d{0,5}$/

/** The problems of one step, in plain words. */
export function validate(step: number, a: Answers, file: File | null, allowed: boolean, terms: boolean): Errors {
  const found: Errors = {}
  const need = (key: keyof Answers, message: string) => {
    if (!String(a[key]).trim()) found[key] = message
  }

  if (step === 0) {
    need('schoolName', 'Enter the school name.')
    need('schoolType', 'Choose the school type.')
    if (a.levels.length === 0) found.levels = 'Choose at least one level.'
    need('city', 'Enter the city.')
    need('area', 'Enter the sub-city or area.')
    found.schoolPhone = phoneProblem(a.schoolPhone)
  }
  if (step === 1) {
    if (!whole.test(a.students.trim())) found.students = 'Enter a whole number, such as 400.'
    if (!whole.test(a.teachers.trim())) found.teachers = 'Enter a whole number, such as 25.'
    need('licenseNumber', 'Enter the license number.')
    const students = Number(a.students)
    const chosen = findPlan(a.plan)
    if (!found.students && students > maxStudents) found.students = `More than ${maxStudents.toLocaleString('en')} students? Contact us.`
    else if (chosen && students > chosen.students) found.plan = `${chosen.name} is for up to ${chosen.students} students. Choose a bigger plan.`
    if (!file) found.license = 'Choose your license file.'
  }
  if (step === 2) {
    need('fullName', 'Enter your full name.')
    need('position', 'Choose your position.')
    found.email = emailProblem(a.email) ?? (isConfirmed('email', a.email) ? undefined : 'Confirm your email with the code.')
    found.mobile = phoneProblem(a.mobile) ?? (isConfirmed('phone', a.mobile) ? undefined : 'Confirm your mobile number with the code.')
  }
  if (step === 3) {
    if (!allowed) found.allowed = 'Tick this box to continue.'
    if (!terms) found.terms = 'Tick this box to continue.'
  }
  return Object.fromEntries(Object.entries(found).filter(([, message]) => message))
}
