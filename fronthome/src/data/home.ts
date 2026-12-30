import { trial } from './plans'

/** All text and sample figures on the home page live here. */

export const brand = 'Zema Learn'

export type NavItem = { label: string; href: string; hasMenu?: boolean }

export const navItems: NavItem[] = [
  { label: 'Home', href: '#home', hasMenu: true },
  { label: 'About', href: '#about' },
  { label: 'Feature', href: '#feature', hasMenu: true },
  { label: 'Pricing', href: '#pricing', hasMenu: true },
  { label: 'Check status', href: '#status' },
  { label: 'Blog', href: '#blog' },
]

export const hero = {
  badge: 'The ERP built for high schools.',
  titleLines: ['Your Whole School.', 'Connected in One Place.'],
  description:
    'Zema Learn connects students, parents, teachers and administrators, so classes, assignments and grades move together without the paperwork.',
  cta: { label: 'Register your school', href: '/register-school' },
  /** The navbar has less room than the hero. */
  navCta: 'Register',
  offer: `Free for ${trial.months} months. No payment needed to start.`,
}

export type Trend = { direction: 'up' | 'down'; value: string }

export type Stat = { label: string; value: string; trend: Trend }

/* Example figures for the dashboard picture. They are invented, not real records. */

export const dashboard = {
  title: 'Dashboard',
  subtitle: 'Grades, classes and people in one place.',
  period: 'September 2026 - January 2027',
  search: 'Search students, classes...',
  action: 'Add assignment',
}

export const stats: Stat[] = [
  { label: 'Students', value: '1,248', trend: { direction: 'up', value: '+12%' } },
  { label: 'Average Grade', value: '84.6%', trend: { direction: 'up', value: '+3.5%' } },
  { label: 'Failure Rate', value: '7.2%', trend: { direction: 'down', value: '-2.4%' } },
]

/** Average grade per subject, in percent. */
export const subjectGrades = [
  { subject: 'Mathematics', grade: 86 },
  { subject: 'Biology', grade: 78 },
  { subject: 'English', grade: 91 },
]

export const averageScores: {
  average: string
  trend: Trend
  subjects: { thisTerm: number; lastTerm: number }[]
} = {
  average: '84.6%',
  trend: { direction: 'up', value: '+3.5%' },
  subjects: [
    { thisTerm: 86, lastTerm: 74 },
    { thisTerm: 78, lastTerm: 82 },
    { thisTerm: 91, lastTerm: 70 },
    { thisTerm: 80, lastTerm: 77 },
    { thisTerm: 94, lastTerm: 85 },
    { thisTerm: 79, lastTerm: 88 },
  ],
}

export const recentGrades = [
  { work: 'Algebra Assignment', score: '22.5 / 25' },
  { work: 'Biology Lab Report', score: '43 / 50' },
  { work: 'History Essay', score: '18 / 20' },
  { work: 'Physics Worksheet', score: '27 / 30' },
  { work: 'English Quiz', score: '8.5 / 10' },
]

export const progress = { badge: '+10.5%', bars: [22, 34, 48, 40, 62, 78] }
