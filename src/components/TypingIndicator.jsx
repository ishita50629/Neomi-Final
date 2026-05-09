export default function TypingIndicator() {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-start', margin: '2px 0' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4,
        padding: '10px 13px', background: '#fff',
        borderRadius: '0 8px 8px 8px',
        boxShadow: '0 1px 1px rgba(0,0,0,.07)', width: 52,
      }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{
            width: 7, height: 7, borderRadius: '50%', background: '#c0c0c0',
            display: 'inline-block',
            animation: `bounce 1.1s infinite ${i * 0.18}s`,
          }} />
        ))}
      </div>
    </div>
  )
}
