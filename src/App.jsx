import { useState, useRef, useEffect, useCallback } from 'react'
import Header from './components/Header'
import ChatBubble from './components/ChatBubble'
import TypingIndicator from './components/TypingIndicator'
import { EMPLOYEES, lookupEmployee } from './data/employees'
import { HANDBOOK, detectHandbookTopic } from './data/handbook'
import { deriveProfile } from './logic/deriveProfile'
import { daysUntil, getWelcomeOpener, getStatusItems, formatJoiningDate } from './logic/onboardingStatus'
import { detectPersonalIntent, isGreeting, isThanks } from './logic/intentDetector'
import { callNeomiAI } from './services/neomiAI'

// ── Setup Screen ──────────────────────────────────────────────
function SetupScreen({ onLaunch }) {
  const [eid, setEid]     = useState('')
  const [name, setName]   = useState('')
  const [role, setRole]   = useState('')
  const [dept, setDept]   = useState('')
  const [emp, setEmp]     = useState('')
  const [error, setError] = useState('')

  const DEPARTMENTS = [
    'Private Wealth', 'Equity Research', 'Fixed Income',
    'Technology & Engineering', 'Risk & Compliance', 'Operations & Support',
    'Finance & Accounts', 'Human Resources', 'Marketing & Communications',
  ]

  function handleEidChange(val) {
    setEid(val)
    setError('')
    const rec = lookupEmployee(val.trim())
    if (rec) {
      setName(rec.name); setRole(rec.role); setDept(rec.dept); setEmp(rec.emp)
    } else {
      setName(''); setRole(''); setDept(''); setEmp('')
    }
  }

  function handleLaunch() {
    const rec = lookupEmployee(eid.trim())
    if (!rec) { setError('Employee ID not found. Please verify or contact HR at hr@neowealth.in.'); return }
    onLaunch({ ...rec, name: name || rec.name })
  }

  const fieldStyle = {
    width: '100%', padding: '9px 12px', border: '1px solid #ddd',
    borderRadius: 8, fontSize: 14, fontFamily: 'inherit', outline: 'none',
    color: '#111', transition: 'border .15s',
  }
  const labelStyle = { fontSize: 12.5, color: '#555', marginBottom: 4, display: 'block', fontWeight: 500 }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#e5ddd5',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100, padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '28px 24px',
        maxWidth: 410, width: '100%', boxShadow: '0 4px 28px rgba(0,0,0,.13)',
      }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#128C7E', letterSpacing: '.9px', marginBottom: 18 }}>
          NEO ASSET &amp; WEALTH MANAGEMENT
        </div>
        <h2 style={{ fontSize: 19, fontWeight: 600, marginBottom: 5, color: '#111' }}>Welcome to Neomi</h2>
        <p style={{ fontSize: 13.5, color: '#666', marginBottom: 20, lineHeight: 1.55 }}>
          Your onboarding assistant. Enter your Employee ID to get started.
        </p>

        {/* Employee ID */}
        <div style={{ marginBottom: 13 }}>
          <label style={labelStyle}>Employee ID</label>
          <input style={fieldStyle} placeholder="e.g. NEO-2024-042"
            value={eid} onChange={(e) => handleEidChange(e.target.value)} />
          {error && <div style={{ fontSize: 12, color: '#c0392b', marginTop: 4 }}>{error}</div>}
        </div>

        {/* Full Name */}
        <div style={{ marginBottom: 13 }}>
          <label style={labelStyle}>Full Name</label>
          <input style={fieldStyle} placeholder="Auto-filled from records"
            value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        {/* Role — read only */}
        <div style={{ marginBottom: 13 }}>
          <label style={labelStyle}>Role</label>
          <input style={{ ...fieldStyle, background: '#f9f9f9', color: '#666' }}
            value={role} readOnly placeholder="Auto-filled from records" />
        </div>

        {/* Department — read only */}
        <div style={{ marginBottom: 13 }}>
          <label style={labelStyle}>Department</label>
          <select style={{ ...fieldStyle, background: '#f9f9f9', color: dept ? '#666' : '#999' }}
            value={dept} disabled>
            <option value="">Auto-filled from records</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>

        {/* Employment Type — read only */}
        <div style={{ marginBottom: 13 }}>
          <label style={labelStyle}>Employment Type</label>
          <input style={{ ...fieldStyle, background: '#f9f9f9', color: '#666' }}
            value={emp} readOnly placeholder="Auto-filled from records" />
        </div>

        <button onClick={handleLaunch} style={{
          width: '100%', background: '#128C7E', color: '#fff', border: 'none',
          padding: 12, borderRadius: 8, fontSize: 15, fontWeight: 600,
          cursor: 'pointer', marginTop: 8,
        }}>
          Continue →
        </button>
      </div>
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────
export default function App() {
  const [employee, setEmployee] = useState(null)
  const [profile, setProfile]   = useState(null)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const chatRef  = useRef(null)
  const queueRef = useRef([])
  const busyRef  = useRef(false)

  // ── Message queue for natural pacing ──
  const enqueue = useCallback((msg) => {
    return new Promise((resolve) => {
      queueRef.current.push({ msg, resolve })
      if (!busyRef.current) processQueue()
    })
  }, [])

  async function processQueue() {
    if (busyRef.current || queueRef.current.length === 0) return
    busyRef.current = true
    const { msg, resolve } = queueRef.current.shift()

    await new Promise((r) => setTimeout(r, 300))
    setIsTyping(true)
    const typingMs = Math.min(Math.max(700, (msg.html || '').replace(/<[^>]*>/g, '').length * 20), 2800)
    await new Promise((r) => setTimeout(r, typingMs))
    setIsTyping(false)

    setMessages((prev) => [...prev, { ...msg, id: Date.now() + Math.random() }])
    resolve()
    busyRef.current = false
    if (queueRef.current.length) processQueue()
  }

  function say(html, opts = {}) {
    return enqueue({ role: 'bot', html, ...opts })
  }

  function addUser(text) {
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', html: text }])
  }

  // ── Scroll to bottom ──
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [messages, isTyping])

  // ── Launch ──
  async function handleLaunch(emp) {
    const prof = deriveProfile(emp)
    setEmployee(emp)
    setProfile(prof)
    await runWelcome(emp, prof)
  }

  // ── Welcome flow ──
  async function runWelcome(emp, prof) {
    const d = daysUntil(emp.joiningDate)
    const opener = getWelcomeOpener(emp)
    const items  = getStatusItems(emp, d)

    await say(
      `Hi ${emp.name.split(' ')[0]}. I'm <strong>Neomi</strong>, your onboarding assistant at <strong>Neo Asset & Wealth Management</strong>.<br><br>${opener}`
    )

    // Status checklist as a follow-up message
    if (items.length) {
      await say(items.map((i) => `• ${i}`).join('<br>'))
    }

    // Document status — always show both
    const aadhaarStatus = emp.docs.aadhaar ? '✓ Uploaded' : '⏳ Pending'
    const panStatus     = emp.docs.pan     ? '✓ Uploaded' : '⏳ Pending'
    const missingDocs   = [!emp.docs.aadhaar && 'Aadhaar Card', !emp.docs.pan && 'PAN Card'].filter(Boolean)
    const docHtml = `To complete your HR file, I need the following documents:<br><br>Aadhaar Card — <strong>${aadhaarStatus}</strong><br>PAN Card — <strong>${panStatus}</strong>`

    if (missingDocs.length) {
      await say(docHtml, {
        qr: [
          { label: 'Upload now',  onClick: () => handleUploadFlow(emp, prof) },
          { label: 'Later',       onClick: () => { addUser('Later'); say('No problem. You can upload anytime.') } },
        ],
      })
    } else {
      await say(`${docHtml}<br><br>Both documents are on file. You're all set.`, { qr: contextQRs(emp, prof) })
    }
  }

  // ── Document upload flow ──
  async function handleUploadFlow(emp, prof) {
    if (!emp.docs.aadhaar) {
      await say(`Please upload your <strong>Aadhaar Card</strong> — a clear photo or PDF.`, {
        upload: 'Aadhaar Card',
        onUpload: (file) => handleFileReceived(file, 'Aadhaar Card', emp, prof),
      })
    } else if (!emp.docs.pan) {
      await say(`Please upload your <strong>PAN Card</strong>.`, {
        upload: 'PAN Card',
        onUpload: (file) => handleFileReceived(file, 'PAN Card', emp, prof),
      })
    }
  }

  function handleFileReceived(file, docType, emp, prof) {
    addUser(`📎 ${file.name}`)
    const updated = { ...emp, docs: { ...emp.docs } }

    if (docType === 'Aadhaar Card') {
      updated.docs.aadhaar = true
      setEmployee(updated)
      const panStatus = updated.docs.pan ? '✓ Uploaded' : '⏳ Pending'
      say(`Aadhaar Card — <strong>✓ Uploaded</strong><br>PAN Card — <strong>${panStatus}</strong>`).then(() => {
        if (!updated.docs.pan) {
          say(`Please upload your <strong>PAN Card</strong>.`, {
            upload: 'PAN Card',
            onUpload: (f) => handleFileReceived(f, 'PAN Card', updated, prof),
          })
        } else {
          say(`Both documents are on file. You're all set.`, { qr: contextQRs(updated, prof) })
        }
      })
    } else if (docType === 'PAN Card') {
      updated.docs.pan = true
      setEmployee(updated)
      const aadhaarStatus = updated.docs.aadhaar ? '✓ Uploaded' : '⏳ Pending'
      say(`Aadhaar Card — <strong>${aadhaarStatus}</strong><br>PAN Card — <strong>✓ Uploaded</strong>`).then(() => {
        if (updated.docs.aadhaar) {
          say(`Both documents are on file. You're all set.`, { qr: contextQRs(updated, prof) })
        } else {
          say(`Please upload your <strong>Aadhaar Card</strong>.`, {
            upload: 'Aadhaar Card',
            onUpload: (f) => handleFileReceived(f, 'Aadhaar Card', updated, prof),
          })
        }
      })
    }
  }

  // ── Personal data responses (deterministic, from DB) ──
  function handlePersonalIntent(intent, emp, prof) {
    const { leaves, wfhBalance, noticePeriod, manager, joiningDate, docs } = emp
    const d = daysUntil(joiningDate)

    switch (intent) {
      case 'my_leave': {
        const lines = [
          `Casual Leave — <strong>${leaves.casual}</strong> days`,
          `Sick Leave — <strong>${leaves.sick}</strong> days`,
          `Privilege Leave — <strong>${leaves.privilege || 0}</strong> days${emp.probation ? ' (not available during probation)' : ''}`,
          leaves.optional != null ? `Optional Holidays — <strong>${leaves.optional}</strong> remaining` : null,
        ].filter(Boolean)
        say(`Your current leave balances:<br><br>${lines.join('<br>')}`)
        break
      }
      case 'my_wfh':
        say(`Your WFH balance: <strong>${wfhBalance} days</strong> remaining this month.`)
        break
      case 'my_notice':
        say(`Your notice period is <strong>${noticePeriod}</strong>${emp.probation ? ' (currently on probation)' : ''}.`)
        break
      case 'my_manager':
        say(`You report to <strong>${manager}</strong>.`)
        break
      case 'my_joining': {
        const label = d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days (${formatJoiningDate(joiningDate)})`
        say(`Your joining date is <strong>${label}</strong>.`)
        break
      }
      case 'my_status': {
        const stage = d > 1 ? `Pre-joining (${d} days to go)` : d === 1 ? 'Joining tomorrow' : d === 0 ? 'Day 1' : 'Week 1'
        const missing = [!docs.aadhaar && 'Aadhaar', !docs.pan && 'PAN'].filter(Boolean)
        const docStatus = missing.length ? `Documents pending: ${missing.join(', ')} Card${missing.length > 1 ? 's' : ''}` : 'Documents: complete'
        say(`Onboarding status for <strong>${emp.name}</strong> (${emp.id}):<br><br>Stage — ${stage}<br>${docStatus}`)
        break
      }
      case 'my_docs': {
        const missing = [!docs.aadhaar && 'Aadhaar Card', !docs.pan && 'PAN Card'].filter(Boolean)
        if (!missing.length) { say(`Both your Aadhaar and PAN are on file. No action needed.`); return }
        say(`Still pending: <strong>${missing.join(' and ')}</strong>.`, {
          qr: [{ label: 'Upload now', onClick: () => handleUploadFlow(emp, prof) }],
        })
        break
      }
      case 'day1':
        say(`Your Day 1 schedule:<br><br>${prof.schedule.replace(/\n/g, '<br>')}`)
        break
      case 'upload_aadhaar':
      case 'upload_pan':
        handleUploadFlow(emp, prof)
        break
    }
  }

  // ── Context-aware quick replies ──
  function contextQRs(emp, prof) {
    const base = [
      { label: 'My leave balance', onClick: () => { addUser('What is my leave balance?'); handlePersonalIntent('my_leave', emp, prof) } },
      { label: 'Day 1 plan',       onClick: () => { addUser('What does Day 1 look like?'); handlePersonalIntent('day1', emp, prof) } },
      { label: 'My manager',       onClick: () => { addUser('Who is my manager?'); handlePersonalIntent('my_manager', emp, prof) } },
      { label: 'WFH balance',      onClick: () => { addUser('My WFH balance'); handlePersonalIntent('my_wfh', emp, prof) } },
    ]
    return base
  }

  // ── Free text input handler ──
  async function handleInput(text) {
    if (!text.trim() || !employee) return
    addUser(text)
    setInputVal('')

    const emp  = employee
    const prof = profile

    // 1. Personal intent
    const pi = detectPersonalIntent(text)
    if (pi) { handlePersonalIntent(pi, emp, prof); return }

    // 2. Handbook topic
    const topic = detectHandbookTopic(text)
    if (topic) { say(HANDBOOK[topic]); return }

    // 3. Greetings / thanks
    if (isGreeting(text)) { say(`Hi ${emp.name.split(' ')[0]} — what can I help you with?`, { qr: contextQRs(emp, prof) }); return }
    if (isThanks(text))   { say(`You're welcome.`); return }

    // 4. AI fallback
    setIsTyping(true)
    const reply = await callNeomiAI({ employee: emp, userMessage: text, relevantTopic: topic })
    setIsTyping(false)
    setMessages((prev) => [...prev, { id: Date.now(), role: 'bot', html: reply.replace(/\n/g, '<br>') }])
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleInput(inputVal) }
  }

  // ── Render ──
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#e5ddd5', fontFamily: '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif' }}>
      {!employee && <SetupScreen onLaunch={handleLaunch} />}
      <Header employee={employee} />

      <div ref={chatRef} style={{
        flex: 1, overflowY: 'auto', padding: '10px 14px 6px',
        display: 'flex', flexDirection: 'column', gap: 1,
      }}>
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      <div style={{
        background: '#f0f0f0', padding: '7px 10px',
        display: 'flex', alignItems: 'flex-end', gap: 8,
        flexShrink: 0, borderTop: '1px solid #ddd',
      }}>
        <textarea
          value={inputVal}
          onChange={(e) => { setInputVal(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 90) + 'px' }}
          onKeyDown={handleKey}
          placeholder="Message Neomi…"
          rows={1}
          style={{
            flex: 1, border: 'none', borderRadius: 22, padding: '9px 15px',
            fontSize: 14, background: '#fff', outline: 'none',
            resize: 'none', fontFamily: 'inherit', maxHeight: 90, lineHeight: 1.4,
          }}
        />
        <button onClick={() => handleInput(inputVal)} style={{
          width: 42, height: 42, borderRadius: '50%', background: '#128C7E',
          border: 'none', cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg viewBox="0 0 24 24" width="19" height="19" fill="#fff">
            <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
