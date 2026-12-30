import type { IconName } from '../components/ui/Icon'

/** All text for the sections below the hero. */

type IconText = { icon: IconName; title: string; text: string }

export const about: {
  label: string
  title: string
  description: string
  points: IconText[]
} = {
  label: 'About',
  title: 'One record. Everyone on the same page.',
  description:
    'We are building the missing link between teachers, students, parents and administrators. Instead of separate files that stop matching, a high school runs on one shared record.',
  points: [
    { icon: 'assignment', title: 'Entered once', text: 'The person responsible adds each fact. Nobody types it again.' },
    { icon: 'share', title: 'Shared safely', text: 'Everyone uses the same record, and sees only what their role allows.' },
    { icon: 'admin', title: 'Easy to trace', text: 'Important changes show who made them and when.' },
  ],
}

/** Invented example students shown beside the About text. Hovering brings the next one forward. */
export const sampleStudents = [
  {
    name: 'Mahlet',
    group: 'Grade 10, Section B',
    entries: [
      { fact: 'Enrolled in Grade 10', by: 'Registrar team', when: '12 Sep' },
      { fact: 'Handed in Algebra', by: 'Mahlet', when: '3 Oct' },
      { fact: 'Score saved: 22.5 / 25', by: 'Dawit, teacher', when: '5 Oct' },
      { fact: 'Final grade added', by: 'Registrar team', when: '28 Jan' },
    ],
  },
  {
    name: 'Yonas',
    group: 'Grade 11, Section A',
    entries: [
      { fact: 'Moved to Section A', by: 'Registrar team', when: '15 Sep' },
      { fact: 'Handed in Lab Report', by: 'Yonas', when: '9 Oct' },
      { fact: 'Score saved: 43 / 50', by: 'Hana, teacher', when: '12 Oct' },
      { fact: 'Feedback read', by: 'Yonas', when: '12 Oct' },
    ],
  },
  {
    name: 'Sara',
    group: 'Grade 9, Section C',
    entries: [
      { fact: 'Account approved', by: 'Administrator', when: '8 Sep' },
      { fact: 'Enrolled in Grade 9', by: 'Registrar team', when: '10 Sep' },
      { fact: 'Handed in History Essay', by: 'Sara', when: '20 Oct' },
      { fact: 'Score saved: 18 / 20', by: 'Abel, teacher', when: '23 Oct' },
    ],
  },
]

export const features = {
  label: 'Feature',
  title: 'Everything a class needs',
  description: 'From the first enrollment to the final grade, the work moves through one platform.',
  scores: { title: 'Scores and feedback', text: 'Teachers score submitted work and write feedback the student can read.' },
  deadlines: { title: 'Clear deadlines', text: 'Students see what is due next and what is already late.' },
  materials: { title: 'Class materials', text: 'Teachers share files and links. Students open them from their class page.' },
  reports: { title: 'Reports', text: 'See enrollment, results and classes with a high failure rate.' },
  enrollment: { title: 'Enrollment', text: 'The registrar enrolls students once, and class lists update for everyone.' },
  announcements: { title: 'Announcements', text: 'News reaches one class or the whole school.' },
}

export const roles: {
  label: string
  title: string
  description: string
  items: IconText[]
} = {
  label: 'Get started',
  title: 'How do you want to join?',
  description: 'Choosing a role is a request. An administrator checks it before you can enter.',
  items: [
    { icon: 'students', title: 'Student', text: 'Follow your classes, hand in work and see your results.' },
    { icon: 'parents', title: 'Parent', text: 'Follow your child\'s grades, deadlines and school news.' },
    { icon: 'teachers', title: 'Teacher', text: 'Share materials, give assignments and score work.' },
    { icon: 'assignment', title: 'Registrar team', text: 'Keep student records, enroll students and finalize grades.' },
  ],
}

/** The last card beside the roles. Schools ask the platform owner; people ask their own school. */
export const registerSchool = {
  title: 'Register your school',
  text: 'Bring your school to Zema Learn. We check every request before a school can start.',
  formText: 'Tell us about your school and who we should talk to.',
  sent: 'We received your request. We will contact you by email.',
}

/** Placeholder plans. Replace them with the real prices before launch. */
export const pricing = {
  label: 'Pricing',
  title: 'Simple plans for every school',
  description: 'The school chooses one plan. Students never pay to use it.',
  note: 'Early prices. They may change before launch.',
  plans: [
    {
      name: 'Starter',
      price: 'Free',
      period: '',
      text: 'Try it with a single class.',
      features: ['Up to 50 students', 'Class materials', 'Assignments and scores'],
      featured: false,
    },
    {
      name: 'School',
      price: '2,500 Birr',
      period: 'per month',
      text: 'For one high school.',
      features: ['Up to 500 students', 'Everything in Starter', 'Enrollment and final grades', 'Announcements'],
      featured: true,
    },
    {
      name: 'School Plus',
      price: '6,000 Birr',
      period: 'per month',
      text: 'For large schools and several campuses.',
      features: ['Unlimited students', 'Everything in School', 'Reports for every grade', 'History of changes'],
      featured: false,
    },
  ],
}

export type Post = { topic: string; title: string; text: string; body: string[] }

export const blog: { label: string; title: string; description: string; posts: Post[] } = {
  label: 'Blog',
  title: 'Ideas for a better connected school',
  description: 'Short, practical reads for the people who make a school work.',
  posts: [
    {
      topic: 'For administrators',
      title: 'Why one shared record changes a school',
      text: 'When every office keeps its own list, small differences become big problems. Here is a simpler way to work.',
      body: [
        'A student changes section. The office updates its spreadsheet, but the teacher still has last week\'s list. By the end of term, two people are sure they are right, and the student is the one who waits.',
        'The problem is rarely the people. It is that the same fact lives in several places, and nobody knows which copy is the real one.',
        'Start by choosing one owner for each fact. The registrar owns enrollment. The teacher owns scores. The administrator owns accounts. Everyone else reads the same record and does not keep a copy.',
        'Then make changes visible. When people can see who changed something and when, questions take a minute to answer.',
      ],
    },
    {
      topic: 'For teachers',
      title: 'Feedback students can really use',
      text: 'Three short sentences can do more than a page of corrections.',
      body: [
        'A score tells a student where they landed. Feedback tells them what to do next. If there is only time for a few words, spend them on the next step.',
        'Try three sentences. First, name one thing that worked. Second, point to the one mistake that cost the most. Third, say exactly what to try next time.',
        'For example: "Your steps are clear. You lost marks on the signs in part two. Next time, check each sign before you move to the next line."',
      ],
    },
    {
      topic: 'For students',
      title: 'Plan your week around deadlines',
      text: 'Ten minutes on Sunday can save a stressful Thursday night.',
      body: [
        'Open your deadlines on Sunday and look at the next seven days. Write down only what is due, not everything you could do.',
        'Give each piece of work a day that is earlier than its due date. If something is due on Friday, plan to finish it on Wednesday. The space in between is for surprises.',
        'Start with the work that worries you most, even for fifteen minutes. Beginning is usually the hardest part.',
      ],
    },
  ],
}

export const footerText = 'Connecting students, parents, teachers and administrators in one high school platform.'
