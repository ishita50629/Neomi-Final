import { useRef } from 'react'

export default function UploadButton({ label, onUpload }) {
  const ref = useRef()

  return (
    <>
      <button
        onClick={() => ref.current.click()}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: '#f0faf7', border: '1.5px solid #128C7E',
          color: '#128C7E', padding: '7px 14px', borderRadius: 18,
          fontSize: 13, cursor: 'pointer', marginTop: 9,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        Upload {label}
      </button>
      <input
        ref={ref} type="file" accept=".pdf,.jpg,.jpeg,.png"
        style={{ display: 'none' }}
        onChange={(e) => { if (e.target.files[0]) { onUpload(e.target.files[0], label); e.target.value = '' } }}
      />
    </>
  )
}
