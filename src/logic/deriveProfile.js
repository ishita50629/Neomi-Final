/**
 * deriveProfile(employee) → onboardingConfig
 *
 * Deterministic rule-based engine. No AI involved.
 * Derives all onboarding behaviour from:
 *   - role title        → seniority
 *   - department        → domain
 *   - employment type   → pacing, phase count
 *
 * Outputs: Day 1 schedule, welcome context, doc reminder cadence.
 */

const SENIOR_KEYWORDS = ['director', 'head', 'vp', 'vice president', 'md', 'managing director', 'chief', 'partner', 'principal', 'senior', 'lead']
const MID_KEYWORDS    = ['manager', 'analyst', 'associate', 'avp', 'consultant', 'specialist', 'executive']

export function inferSeniority(role) {
  const r = role.toLowerCase()
  if (SENIOR_KEYWORDS.some((k) => r.includes(k))) return 'senior'
  if (MID_KEYWORDS.some((k) => r.includes(k))) return 'mid'
  return 'junior'
}

export function inferDomain(dept) {
  const d = dept.toLowerCase()
  if (d.includes('tech') || d.includes('engineer')) return 'tech'
  if (d.includes('wealth') || d.includes('equity') || d.includes('fixed income')) return 'investment'
  if (d.includes('risk') || d.includes('compliance')) return 'compliance'
  if (d.includes('ops') || d.includes('support')) return 'ops'
  if (d.includes('finance') || d.includes('account')) return 'finance'
  if (d.includes('hr') || d.includes('human')) return 'hr'
  if (d.includes('market')) return 'marketing'
  return 'general'
}

const DAY1_SCHEDULES = {
  tech: (mgr) => `9:45 AM — Arrive & collect access badge
10:00 AM — HR induction
11:00 AM — IT setup: laptop, VPN, dev environment
12:30 PM — Repo access + codebase walkthrough with ${mgr}
1:30 PM — Team lunch
3:00 PM — First sprint planning sit-in`,

  investment: (mgr) => `9:45 AM — Arrive & check in
10:00 AM — HR & compliance induction
11:30 AM — Markets briefing with your team
1:00 PM — Team lunch
2:30 PM — Bloomberg / portfolio systems access
4:00 PM — Meet ${mgr}`,

  compliance: () => `9:45 AM — Arrive & check in
10:00 AM — HR induction
11:00 AM — Mandatory compliance & regulatory training
1:00 PM — Team lunch
2:30 PM — Policy deep-dive with Risk lead
4:00 PM — Systems access setup`,

  ops: (mgr) => `9:45 AM — Arrive & check in
10:00 AM — HR induction
11:00 AM — Process walkthroughs & SOPs with ${mgr}
1:00 PM — Team lunch
2:30 PM — Systems and tools access`,

  finance: () => `9:45 AM — Arrive & check in
10:00 AM — HR induction
11:00 AM — ERP & reporting systems onboarding
1:00 PM — Team lunch
2:30 PM — MIS & reporting workflow overview`,

  hr: () => `9:45 AM — Arrive & check in
10:00 AM — HR induction
11:00 AM — HRIS setup & access
1:00 PM — Team lunch
2:30 PM — Ongoing hiring pipeline briefing`,

  marketing: () => `9:45 AM — Arrive & check in
10:00 AM — HR induction
11:00 AM — Brand & tools overview
1:00 PM — Team lunch
2:30 PM — CMS, design & analytics access`,

  general: () => `9:45 AM — Arrive & collect your badge
10:00 AM — HR induction
11:30 AM — Office tour
1:00 PM — Team lunch
2:30 PM — IT & systems setup`,
}

const WELCOME_CONTEXT = {
  tech:       "You'll be working on Neo's core technology infrastructure — a fast-moving, high-ownership environment.",
  investment: "You'll be right at the centre of Neo's investment operations — intellectually demanding and high-impact.",
  compliance: "Compliance sits at the heart of everything we do at Neo. Your role is critical to keeping the firm disciplined.",
  ops:        "Operations is what keeps Neo running. Your work will have immediate, visible impact from day one.",
  finance:    "Finance at Neo is deeply integrated with the business — you'll work closely with every function.",
  hr:         "You'll be shaping how people experience Neo — from hiring to culture. High-visibility work from day one.",
  marketing:  "You'll be telling Neo's story externally — a creative, fast-paced function with real business stakes.",
  general:    "You're joining a talented and driven team at Neo.",
}

/**
 * Main export — call with a full employee record from DB
 */
export function deriveProfile(employee) {
  const { role, dept, emp, manager } = employee
  const seniority = employee.seniority || inferSeniority(role)
  const domain    = employee.domain    || inferDomain(dept)

  const scheduleFn = DAY1_SCHEDULES[domain] || DAY1_SCHEDULES.general
  const schedule   = scheduleFn(manager)
  const ctx        = WELCOME_CONTEXT[domain] || WELCOME_CONTEXT.general

  // Document reminder interval (ms) — compact for interns, longer for FT
  const docReminderMs = emp === 'Intern' ? 25000 : 55000

  return { seniority, domain, schedule, ctx, docReminderMs }
}
