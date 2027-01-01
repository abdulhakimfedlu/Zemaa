/* Ready grading plans a teacher can start from. Each makes 100 points. */
export const readyPlans: { name: string; parts: [name: string, points: number][] }[] = [
  { name: 'Quizzes, assignments and two exams', parts: [['Quizzes', 10], ['Assignments', 20], ['Mid exam', 30], ['Final exam', 40]] },
  { name: 'Tests, a project and a final exam', parts: [['Tests', 30], ['Project', 20], ['Final exam', 50]] },
  { name: 'Classwork, homework, tests and exams', parts: [['Classwork', 10], ['Homework', 10], ['Tests', 20], ['Mid exam', 20], ['Final exam', 40]] },
]
