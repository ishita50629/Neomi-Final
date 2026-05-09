/**
 * neomiAI.js
 *
 * AI layer — used ONLY for:
 *   1. Free-text conversational responses
 *   2. HR handbook Q&A for edge-case questions
 *
 * NOT used for:
 *   - Onboarding workflow logic (deterministic)
 *   - Employee data responses (from mock DB)
 *   - Document collection flow (deterministic)
 *   - Reminder scheduling (deterministic)
 *
 * Model: claude-sonnet-4-20250514
 * API: Anthropic /v1/messages
 */

import { HANDBOOK } from '../data/handbook.js'

const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL   = 'claude-sonnet-4-20250514'

/**
 * buildSystemPrompt(employee, relevantTopic)
 *
 * Constructs a focused system prompt with:
 * - Employee context from DB
 * - Only the relevant handbook section (lightweight RAG)
 * - Strict behavioural instructions
 */
function buildSystemPrompt(employee, relevantTopic = null) {
  const { name, id, role, dept, emp, seniority, domain, manager,
          joiningDate, noticePeriod, wfhBalance, leaves, docs } = employee

  const daysLeft = (() => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const join  = new Date(joiningDate); join.setHours(0, 0, 0, 0)
    return Math.round((join - today) / 86400000)
  })()

  const employeeCtx = `
Employee record:
- Name: ${name} (${id})
- Role: ${role} | Dept: ${dept}
- Type: ${emp} | Seniority: ${seniority} | Domain: ${domain}
- Manager: ${manager}
- Joining: ${joiningDate} (${daysLeft >= 0 ? `in ${daysLeft} days` : `${Math.abs(daysLeft)} days ago`})
- Notice Period: ${noticePeriod}
- WFH Balance: ${wfhBalance} days
- Leave Balances: Casual ${leaves.casual}, Sick ${leaves.sick}, Privilege ${leaves.privilege || 0}, Optional ${leaves.optional || 0}
- Documents: Aadhaar ${docs.aadhaar ? 'uploaded' : 'pending'}, PAN ${docs.pan ? 'uploaded' : 'pending'}
`.trim()

  // Lightweight RAG — only attach the relevant handbook section
  const handbookSection = relevantTopic && HANDBOOK[relevantTopic]
    ? `\nRelevant policy section:\n${HANDBOOK[relevantTopic]}`
    : `\nFull handbook summary available — answer only from what is known.`

  return `You are Neomi, the AI onboarding assistant for Neo Asset & Wealth Management.

${employeeCtx}
${handbookSection}

Behavioural rules:
- Keep every response to 2–4 lines maximum. This is a WhatsApp-style chat — brevity is critical.
- Always refer to the company as "Neo Asset & Wealth Management".
- Use the employee record above to answer personal questions directly. Do not say "I'll check with HR".
- If you genuinely don't have the information, say: "Please contact HR at hr@neowealth.in."
- Tone: professional, warm, concise. Minimal emoji. Address ${name.split(' ')[0]} by first name occasionally.
- Never fabricate policy details. If unsure, direct to HR.
- Do not use bullet points unless listing 3 or more items.`
}

/**
 * callNeomiAI({ employee, userMessage, relevantTopic })
 * Returns the AI response string, or a fallback message on error.
 */
export async function callNeomiAI({ employee, userMessage, relevantTopic = null }) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY

  if (!apiKey || apiKey === 'sk-ant-your-key-here') {
    return 'Please set your VITE_ANTHROPIC_API_KEY in the .env file to enable AI responses.'
  }

  const systemPrompt = buildSystemPrompt(employee, relevantTopic)

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 250,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      console.error('Anthropic API error:', err)
      return 'Please contact HR at hr@neowealth.in for this.'
    }

    const data = await res.json()
    return data.content?.[0]?.text || 'Please contact HR at hr@neowealth.in for this.'
  } catch (err) {
    console.error('Network error calling Neomi AI:', err)
    return 'Please contact HR at hr@neowealth.in for this.'
  }
}
