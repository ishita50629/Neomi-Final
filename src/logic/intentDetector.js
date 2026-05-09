/**
 * intentDetector.js
 *
 * Deterministic keyword-based intent detection.
 * Routes user messages to the correct handler before
 * falling back to the AI layer.
 *
 * Two detection layers:
 *   1. Personal intent  — employee-specific data (leave balance, manager, docs, etc.)
 *   2. Handbook intent  — company policy Q&A (leave policy, dress code, etc.)
 */

/** Personal data intents — answered from the mock DB, no AI */
const PERSONAL_PATTERNS = [
  { intent: 'my_leave',   patterns: ['my leave', 'leave balance', 'how many leave', 'remaining leave', 'cl balance', 'sl balance', 'pl balance', 'casual balance', 'sick balance'] },
  { intent: 'my_wfh',     patterns: ['my wfh', 'wfh balance', 'work from home balance', 'how many wfh', 'wfh days'] },
  { intent: 'my_notice',  patterns: ['my notice', 'notice period', 'when can i leave', 'exit notice', 'my notice period'] },
  { intent: 'my_manager', patterns: ['my manager', 'who.*report', 'reporting to', 'who is my manager', 'reporting manager'] },
  { intent: 'my_joining', patterns: ['joining date', 'when do i join', 'my start date', 'when.*start', 'my joining'] },
  { intent: 'my_status',  patterns: ['my status', 'onboarding status', 'where am i', 'my onboarding'] },
  { intent: 'my_docs',    patterns: ['pending doc', 'document.*upload', 'upload.*doc', 'my documents', 'doc status'] },
  { intent: 'day1',       patterns: ['day 1', 'first day', 'day one', 'plan.*day', 'schedule.*day 1'] },
  { intent: 'upload_aadhaar', patterns: ['upload aadhaar', 'aadhaar', 'aadhar'] },
  { intent: 'upload_pan',     patterns: ['upload pan', '\\bpan\\b', 'pan card'] },
]

/**
 * detectPersonalIntent(text) → intent string | null
 */
export function detectPersonalIntent(text) {
  const t = text.toLowerCase()
  for (const { intent, patterns } of PERSONAL_PATTERNS) {
    if (patterns.some((p) => new RegExp(p).test(t))) return intent
  }
  return null
}

/**
 * isGreeting(text) → boolean
 */
export function isGreeting(text) {
  return /^(hi|hello|hey|good morning|good afternoon|good evening)[\s!?]*$/i.test(text.trim())
}

/**
 * isThanks(text) → boolean
 */
export function isThanks(text) {
  return /thank/i.test(text)
}
