'use client';

export default function BotLogosPage() {
  const logos = [
    {
      id: 'nodejs',
      name: 'NodeJS',
      path: '/images/node-logo.jpg'
    },
    {
      id: 'python', 
      name: 'Python',
      path: '/images/py-logo.jpg'
    }
  ];

  return (
    <div style={{ 
      fontFamily: "'DM Sans',sans-serif", 
      background: "linear-gradient(180deg,#020617 0%,#030712 100%)", 
      minHeight: "100vh", 
      color: "white", 
      padding: "40px 20px" 
    }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 32, textAlign: "center" }}>
          Bot Hosting Logos
        </h1>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          {logos.map(logo => (
            <div key={logo.id} style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 16,
              padding: 24,
              textAlign: "center"
            }}>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>
                {logo.name}
              </h3>
              
              <div style={{
                width: 120,
                height: 120,
                margin: "0 auto 16px",
                borderRadius: 12,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,255,255,0.1)',
                border: '2px solid rgba(34,197,94,0.3)'
              }}>
                <img 
                  src={logo.path}
                  alt={logo.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement!;
                    parent.innerHTML = `<span style="font-size: 48px; color: #EF4444">❌</span>`;
                    parent.style.background = 'rgba(239, 68, 68, 0.1)';
                  }}
                />
              </div>
              
              <p style={{ fontSize: 14, color: "#9CA3AF", marginBottom: 8 }}>
                Path: {logo.path}
              </p>
              <p style={{ fontSize: 14, color: "#9CA3AF" }}>
                ID: {logo.id}
              </p>
            </div>
          ))}
        </div>
        
        <div style={{ 
          marginTop: 40, 
          padding: 20, 
          background: "rgba(34,197,94,0.1)", 
          border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 12 
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: "#22C55E" }}>
            Usage Instructions
          </h3>
          <p style={{ fontSize: 14, color: "white", lineHeight: 1.6 }}>
            These logos are now automatically used in the bot hosting pages when software configs 
            have IDs matching "nodejs" or "python". The logos will appear in both the main bot 
            hosting page and the admin software management page.
          </p>
        </div>
      </div>
    </div>
  );
}
