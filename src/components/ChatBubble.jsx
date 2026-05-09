import QuickReplies from './QuickReplies'
import UploadButton from './UploadButton'

export default function ChatBubble({ message }) {
  const { role, html, qr, upload, onUpload } = message

  const isBot = role === 'bot'

  const bubbleStyle = {
    maxWidth: '78%',
    padding: '7px 11px 5px',
    borderRadius: isBot ? '0 8px 8px 8px' : '8px 0 8px 8px',
    fontSize: 14,
    lineHeight: 1.55,
    wordWrap: 'break-word',
    background: isBot ? '#fff' : '#DCF8C6',
    boxShadow: '0 1px 1px rgba(0,0,0,.07)',
  }

  const rowStyle = {
    display: 'flex',
    justifyContent: isBot ? 'flex-start' : 'flex-end',
    margin: '2px 0',
    animation: 'fadeUp .16s ease both',
  }

  const ts = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  })

  return (
    <div style={rowStyle}>
      <div style={bubbleStyle}>
        <div dangerouslySetInnerHTML={{ __html: html }} />
        {upload && <UploadButton label={upload} onUpload={onUpload} />}
        {qr && qr.length > 0 && <QuickReplies options={qr} />}
        <div style={{
          fontSize: 11, color: '#aaa', marginTop: 3,
          display: 'flex', alignItems: 'center', gap: 3,
          justifyContent: isBot ? 'flex-start' : 'flex-end',
        }}>
          {ts}
          {!isBot && <span style={{ color: '#53bdeb', fontSize: 12 }}>✓✓</span>}
        </div>
      </div>
    </div>
  )
}
