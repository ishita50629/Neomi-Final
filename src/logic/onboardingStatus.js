/**
 * onboardingStatus.js
 *
 * Deterministic logic for computing onboarding stage,
 * status message lines, and contextual checklist items
 * based on joining date proximity.
 *
 * No AI. Pure date arithmetic + rule-based branching.
 */

export function daysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const join = new Date(dateStr)
  join.setHours(0, 0, 0, 0)
  return Math.round((join - today) / (1000 * 60 * 60 * 24))
}

export function formatJoiningDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * getOnboardingStage(daysLeft) → string label
 */
export function getOnboardingStage(daysLeft) {
  if (daysLeft > 30)  return 'Pre-Joining'
  if (daysLeft > 14)  return 'Pre-Joining'
  if (daysLeft > 7)   return 'Joining Soon'
  if (daysLeft > 1)   return 'Joining Soon'
  if (daysLeft === 1) return 'Joining Tomorrow'
  if (daysLeft === 0) return 'Day 1'
  return 'Week 1'
}

/**
 * getStatusItems(employee, daysLeft) → string[]
 * Returns 2–3 concise, actionable checklist items for the current stage.
 */
export function getStatusItems(employee, daysLeft) {
  const { docs, manager, notes } = employee
  const missingDocs = [
    !docs.aadhaar && 'Aadhaar Card',
    !docs.pan     && 'PAN Card',
  ].filter(Boolean)

  if (daysLeft > 1) {
    const items = []
    if (missingDocs.length) {
      items.push(`Upload pending documents: ${missingDocs.join(' and ')}`)
    } else {
      items.push('Documents complete — no further action needed')
    }
    if (daysLeft <= 14) items.push('Watch for IT setup instructions in your email')
    if (daysLeft <= 7)  items.push(`Your manager ${manager} will reach out for an intro call`)
    if (daysLeft > 14)  items.push(`Joining in ${daysLeft} days — plan your commute`)
    return items.slice(0, 3)
  }

  if (daysLeft === 1) {
    return [
      'Induction starts at 10:00 AM — arrive by 9:45 AM',
      'Carry original ID proof and copies',
      'Business formals required',
    ]
  }

  if (daysLeft === 0) {
    return [
      'Check in at reception by 9:45 AM',
      'HR induction at 10:00 AM',
      notes || `Your manager ${manager} will meet you at lunch`,
    ]
  }

  // Week 1 and beyond
  return [
    'Complete pending compliance modules',
    'Submit any outstanding documents',
    'Book a 1:1 with your manager this week',
  ]
}

/**
 * getWelcomeOpener(employee) → string
 * Single-sentence joining context shown in the welcome message.
 */
export function getWelcomeOpener(employee) {
  const d = daysUntil(employee.joiningDate)
  if (d > 1)  return `You're joining in <strong>${d} days</strong>. I'll keep you updated as we get closer.`
  if (d === 1) return `Your first day is <strong>tomorrow</strong>. Induction starts at 10 AM — arrive by 9:45 AM.`
  if (d === 0) return `Today is Day 1. Welcome to Neo. Check in at reception by 9:45 AM.`
  return `You're in Week 1 at Neo. Let me know if you need anything.`
}
