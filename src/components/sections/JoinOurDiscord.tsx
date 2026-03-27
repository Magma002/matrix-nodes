'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function JoinOurDiscord() {
  const { currentTheme } = useTheme();

  const DiscordIcon = ({ size = 20 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
    </svg>
  );

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "0 auto 80px",
        padding: "0 24px",
      }}
    >
      <div
        style={{
          background: `linear-gradient(90deg, ${currentTheme.primary} 0%, ${currentTheme.secondary} 100%)`,
          borderRadius: "12px",
          padding: "44px 50px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          gap: "24px",
        }}
        className="discord-inner"
      >
        {/* Faint background Discord logos */}
        {[
          { top: "-10px", left: "110px", size: 96 },
          { top: "50%", left: "37%", size: 64, transform: "translateY(-50%)" },
          { bottom: "-14px", right: "255px", size: 82 },
          { top: "8px", right: "160px", size: 52 },
        ].map((pos, i) => {
          const { size, ...style } = pos;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                opacity: 0.08,
                color: "white",
                pointerEvents: "none",
                lineHeight: 0,
                ...style,
              }}
            >
              <DiscordIcon size={size} />
            </div>
          );
        })}

        {/* Left: text content */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "30px",
              fontWeight: 800,
              color: "white",
              marginBottom: "10px",
              flexWrap: "wrap",
            }}
            className="discord-title-row"
          >
            <DiscordIcon size={30} />
            Join Our&nbsp;
            <span style={{ color: "#93C5FD" }}>Discord</span>
          </div>

          <div
            style={{
              color: "#DBEAFE",
              fontSize: "15px",
              fontWeight: 500,
              marginBottom: "4px",
            }}
          >
            Connect with our community of gamers and developers
          </div>

          <div style={{ color: "#BFDBFE", fontSize: "14px", opacity: 0.85 }}>
            Get instant support, share experiences, and stay updated with the
            latest news
          </div>
        </div>

        {/* Right: Discord badge */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            flexShrink: 0,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: "12px",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            backdropFilter: "blur(8px)",
            opacity: 0.85,
            cursor: "pointer",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
          }}
          className="discord-badge"
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              background: "rgba(255,255,255,0.15)",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <DiscordIcon size={28} />
          </div>

          <div>
            <div
              style={{
                fontSize: "10px",
                color: "rgba(255,255,255,0.7)",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Join us on
            </div>
            <div
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: "white",
                letterSpacing: "-0.01em",
              }}
            >
              DISCORD
            </div>
          </div>
        </div>

        <style jsx>{`
          @media (max-width: 640px) {
            .discord-inner {
              flex-direction: column !important;
              align-items: flex-start !important;
              gap: 28px !important;
              padding: 32px 24px !important;
            }
            .discord-title-row {
              font-size: 24px !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}