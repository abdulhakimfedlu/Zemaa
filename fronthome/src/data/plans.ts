/*
 * Plan names, prices and limits. THE ONLY PLACE in this app they are written.
 * frontschool and frontowner keep their own copy until the backend sends one to all three.
 */

export const billing = { period: 'per month' }

export const trial = {
  months: 2,
  /** The trial starts at the first log in, or this many days after approval, whichever is first. */
  startsAfterDays: 14,
}

/** Set to true only when it is confirmed that most schools choose the recommended plan. */
export const mostSchoolsConfirmed = false

export type Plan = {
  id: string
  name: string
  /** In birr, for one billing period. */
  price: number
  audience: string
  students: number
  admins: number
  /** `soon` marks what is not built yet. */
  extras: { text: string; soon?: boolean }[]
  recommended?: boolean
}

export const plans: Plan[] = [
  {
    id: 'standard', name: 'Standard', price: 10000, audience: 'For small schools.', students: 300, admins: 2,
    extras: [
      { text: 'Students, teachers, parents and classes' },
      { text: 'Lessons, homework and scores', soon: true },
      { text: 'Announcements' },
      { text: 'Import students from a file' },
      { text: 'Email support' },
    ],
  },
  {
    id: 'plus', name: 'Plus', price: 15000, audience: 'For growing schools.', students: 800, admins: 5, recommended: true,
    extras: [{ text: 'Parent and teacher chat', soon: true }, { text: 'Class and subject reports', soon: true }, { text: 'Faster support' }],
  },
  {
    id: 'premium', name: 'Premium', price: 20000, audience: 'For large schools.', students: 2000, admins: 15,
    extras: [
      { text: 'Help with setup and moving your data' },
      { text: 'Online training for your staff' },
      { text: 'Phone support' },
    ],
  },
]

export const maxStudents = Math.max(...plans.map((plan) => plan.students))

export const priceText = (plan: Plan) => `${plan.price.toLocaleString('en')} birr`

export const findPlan = (id: string) => plans.find((plan) => plan.id === id)

/** The smallest plan with room for this many students. Nothing above the largest. */
export const suggestPlan = (students: number) => (students > 0 ? plans.find((plan) => students <= plan.students) : undefined)

/** The plan that was chosen, or else the suggested one. */
export const planFor = (chosen: string, students: string) => findPlan(chosen) ?? suggestPlan(Number(students))
