/**
 * HR Handbook Knowledge Base — Neo Asset & Wealth Management
 *
 * Lightweight RAG-style implementation:
 * - Each section is keyed by topic
 * - detectTopic() maps user input to the right section
 * - Only the relevant section is passed to the AI, not the full handbook
 * - Reduces hallucination and token usage
 *
 * Source: Adapted from internal HR Manual v1.1
 * Branding: Always "Neo Asset & Wealth Management" — never source company name
 */

export const HANDBOOK = {
  leave: `Leave Policy — Neo Asset & Wealth Management:

• Privilege Leave — 1 PL per 20 working days. Minimum 3 days at a time; 15 days advance notice required. Not available during probation. Max 30 PL can be accumulated; excess is encashed.
• Casual Leave — 8 days per year. Non-encashable, non-carry-forward. Requires 2 days advance notice (except sick leave).
• Sick Leave — 10 days per year. Medical certificate required if taken for more than 3 consecutive days.
• Maternity Leave — 26 weeks full pay (as per Maternity Benefit Amendment Act 2017). Limited to 2 children.
• Paternity Leave — 5 continuous working days. Available to married male employees; avail within a week of child's birth.
• Public Holidays — Minimum 10 per year: 26 Jan, 15 Aug, 2 Oct (fixed) + 7 variable holidays announced at the start of each year.
• Leave Without Pay — If leave balance is exhausted, absence is treated as LWP.
• Leave during notice period — Only Sick Leave and Casual Leave are permitted.`,

  hours: `Working Hours — Neo Asset & Wealth Management:

• Working days: Monday to Saturday
• Office hours: 10:00 AM – 6:00 PM (45-minute lunch/tea break)
• Sunday is the weekly off
• 4 consecutive late arrivals = half-day leave deduction
• If required to work on a public holiday or weekly off, compensatory off must be availed within 3 months (with manager approval)
• WFH and hybrid arrangements are at the discretion of your reporting manager and department head`,

  reimbursements: `Travel & Expense Policy — Neo Asset & Wealth Management:

• All travel requires prior HOD approval — minimum 7 days before travel date
• Submit reimbursement form within 30 days of travel completion; delays attract 10% deduction
• Local conveyance: ₹3/km (two-wheeler), ₹7/km (four-wheeler); parking charged separately
• Outstation: up to ₹1,200/day (room) + ₹500/day (meals) for most grades; Senior Manager and above: actuals
• Self-drive outstation: ₹7/km (car), ₹4/km (bike)
• Meal allowance: ₹150/meal for work beyond 8 PM, or on Sundays/public holidays (approved by BM)
• Liquor expenses are not reimbursable
• Travel advances must be settled within 30 days`,

  dress: `Dress Code — Neo Asset & Wealth Management:

• Men: Formal or smart casual — shirts, trousers, formal shoes. Formal mandatory for client/customer meetings.
• Women: Formal Western (shirts, slacks, pants, suits) or Indian business wear (saree, salwar)
• Distressed/torn jeans and round-neck t-shirts are NOT permitted
• Employees are expected to use discretion; clothes must be clean, washed, and ironed`,

  notice: `Notice Period — Neo Asset & Wealth Management:

• Manager grade and above: 1 month during probation; 3 months post-confirmation
• All other employees: 1 month during probation; 2 months after 6 months of employment
• Maximum notice period: 90 days from date of resignation
• The company may, at its discretion, relieve an employee immediately on resignation
• Only Sick Leave and Casual Leave can be taken during notice period — any other leave is treated as LWP`,

  conduct: `Code of Conduct — Neo Asset & Wealth Management:

Zero Tolerance Policy covers: mis-selling, accepting bribes or gifts, data pilferage, fraudulent documents, sexual harassment, and consumption of inebriating substances on premises or during work hours.

All employees must:
• Maintain strict confidentiality of client, business, and employee data
• Avoid conflicts of interest — declare any existing conflicts before or during employment
• Not take up secondary employment without prior written approval from management
• Not accept cash payments in any form from customers
• Report violations promptly to the Company Secretary or HR`,

  performance: `Performance & Growth — Neo Asset & Wealth Management:

• Annual performance reviews with goal-setting at the start of each assessment cycle
• Three-step process: goal setting → performance review → performance appraisal
• Training programs available: technical, behavioural, and leadership tracks
• Induction training program ("SWAAGAT") for all new joiners covers core values, products, and processes
• Salary increments are annual and strictly performance-linked — not automatic
• Career progression is merit-based; contingent on existing vacancies`,

  grievance: `Grievance Redressal — Neo Asset & Wealth Management:

• Employees have the right to raise a grievance about any decision or action affecting their employment
• Step 1: Resolve informally with the immediate supervisor
• Step 2: Submit written grievance with dates, locations, and prior resolution attempts
• Step 3: Escalate to skip-level manager and CRO/CBO if unresolved
• Final escalation: Core Committee — must be submitted in writing
• Confidentiality is protected throughout the process; no retaliation is permitted`,
}

/**
 * Keyword map for lightweight intent detection
 * Maps user input terms to handbook sections
 */
export const TOPIC_KEYWORDS = {
  leave: ['leave', 'pl', 'cl', 'casual', 'privilege', 'sick', 'maternity', 'paternity', 'holiday', 'time off', 'absent', 'lwp'],
  hours: ['hour', 'timing', 'working day', 'office time', 'attendance', 'late', 'saturday', 'sunday', 'schedule', 'wfh', 'work from home', 'remote', 'hybrid'],
  reimbursements: ['reimburse', 'expense', 'travel', 'claim', 'bill', 'conveyance', 'allowance', 'food allowance'],
  dress: ['dress', 'wear', 'attire', 'clothes', 'formal', 'jeans', 'shirt', 'outfit', 'what to wear'],
  notice: ['notice period', 'notice', 'resign', 'relieve', 'exit', 'quit', 'last day'],
  conduct: ['conduct', 'ethics', 'zero tolerance', 'bribe', 'harassment', 'policy', 'rules', 'cash'],
  performance: ['performance', 'appraisal', 'review', 'increment', 'salary hike', 'promotion', 'career', 'growth', 'training', 'kpi'],
  grievance: ['grievance', 'complaint', 'escalate', 'raise concern', 'unfair', 'report issue'],
}

/**
 * detectHandbookTopic(text) → topic key | null
 * Scans user input for handbook keyword matches.
 * Returns the first matching topic or null.
 */
export function detectHandbookTopic(text) {
  const t = text.toLowerCase()
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    if (keywords.some((kw) => t.includes(kw))) return topic
  }
  return null
}
