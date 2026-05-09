export default function Header({ employee }) {
  return (
    <div style={{
      background: '#128C7E', color: '#fff',
      padding: '10px 16px', display: 'flex', alignItems: 'center',
      gap: '12px', flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,.25)', zIndex: 2,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%', background: '#075E54',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: 16, flexShrink: 0,
      }}>N</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.2 }}>
          Neomi · Neo A&amp;WM
        </div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 1 }}>
          {employee
            ? `${employee.emp} · ${employee.dept} · ${employee.id}`
            : 'Your onboarding assistant'}
        </div>
      </div>
    </div>
  )
}
