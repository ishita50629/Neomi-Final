import { useState } from 'react'

export default function QuickReplies({ options }) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || !options?.length) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 9 }}>
      {options.map(({ label, onClick }) => (
        <button
          key={label}
          onClick={() => { setDismissed(true); onClick(); }}
          style={{
            background: '#fff', border: '1.5px solid #128C7E', color: '#128C7E',
            padding: '5px 13px', borderRadius: 18, fontSize: 13,
            cursor: 'pointer', lineHeight: 1.4, transition: 'all .15s',
          }}
          onMouseEnter={(e) => { e.target.style.background = '#128C7E'; e.target.style.color = '#fff' }}
          onMouseLeave={(e) => { e.target.style.background = '#fff'; e.target.style.color = '#128C7E' }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
