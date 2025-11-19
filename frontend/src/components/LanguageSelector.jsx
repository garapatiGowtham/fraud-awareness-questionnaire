import React from "react";
import { Check } from "lucide-react";

const LanguageSelector = ({ selectedLanguage, onLanguageChange, disabled = false }) => {
  const languages = [
    { code: "english", label: "English", nativeLabel: "English" },
    { code: "telugu", label: "తెలుగు", nativeLabel: "Telugu" },
  ];

  const handleLanguageSelect = (languageCode) => {
    if (!disabled && onLanguageChange) onLanguageChange(languageCode);
  };

  return (
    <div style={styles.wrapper}>
      {/* Inject a small bit of CSS for responsive behavior */}
      <style>{`
        .lang-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 10px;
          width: 100%;
        }
        .lang-card {
          transition: transform .12s ease, box-shadow .12s ease;
        }
        .lang-card:focus { outline: 3px solid rgba(59,130,246,0.12); outline-offset: 2px; }
        .lang-card:hover { transform: translateY(-3px); }
        @media (max-width: 420px) {
          .title-text { font-size: 1rem !important; }
          .subtitle-text { font-size: 0.72rem !important; }
        }
      `}</style>

      {/* Compact header */}
      <div style={styles.header}>
        <div style={styles.logoWrap}>
          <img
            src="/images/ap-police-logo.png"
            alt="AP Police Logo"
            style={styles.logo}
          />
        </div>

        <div style={{ marginLeft: 12, textAlign: "left" }}>
          <h1 className="title-text" style={styles.title}>
            {selectedLanguage === "telugu" ? "భాష ఎంచుకోండి" : "Select Your Language"}
          </h1>
          <p className="subtitle-text" style={styles.subtitle}>
            {selectedLanguage === "telugu"
              ? "దయచేసి మీ ఇష్టమైన భాషను ఎంచుకోండి"
              : "Please select your preferred language"}
          </p>
        </div>
      </div>

      {/* Grid of language cards */}
      <div className="lang-grid" style={{ marginTop: 12 }}>
        {languages.map((lang) => {
          const selected = selectedLanguage === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => handleLanguageSelect(lang.code)}
              disabled={disabled}
              aria-label={`Select ${lang.nativeLabel} language`}
              aria-pressed={selected}
              className="lang-card"
              style={{
                ...styles.card,
                background: selected ? "var(--primary-color)" : "var(--background-white)",
                color: selected ? "var(--text-inverse)" : "var(--text-primary)",
                border: `1.5px solid ${selected ? "var(--primary-color)" : "var(--border-medium)"}`,
                cursor: disabled ? "not-allowed" : "pointer",
              }}
            >
              {selected && (
                <div style={styles.tick}>
                  <Check size={14} />
                </div>
              )}

              <div
                style={{
                  ...styles.cardLabel,
                  fontFamily: lang.code === "telugu" ? "'Noto Sans Telugu', sans-serif" : "'Inter', sans-serif",
                }}
              >
                {lang.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirmation line (compact) */}
      {selectedLanguage && (
        <div style={styles.confirmContainer}>
          <div style={styles.confirmDot}>
            <Check size={12} />
          </div>
          <div style={{ marginLeft: 10, fontSize: 14, fontWeight: 600, color: "#16a34a" }}>
            {selectedLanguage === "telugu"
              ? "తెలుగు భాషను ఎంచుకున్నారు"
              : "English language selected"}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    boxSizing: "border-box",
    width: "100%",
    maxWidth: 700,
    margin: "0 auto",
    padding: "24px",
    borderRadius: 8,
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    paddingBottom: 16,
    borderBottom: "1px solid #e5e7eb",
    marginBottom: 20,
  },
  logoWrap: {
    width: 48,
    height: 48,
    borderRadius: 6,
    background: "#eff6ff",
    border: "1px solid #93c5fd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 8,
  },
  logo: { width: "100%", height: "100%", objectFit: "contain" },
  title: {
    fontSize: "1.5rem",
    margin: 0,
    fontWeight: 700,
    color: "#111827",
    lineHeight: 1.3,
  },
  subtitle: {
    fontSize: "0.875rem",
    margin: "4px 0 0 0",
    color: "#6b7280",
    fontWeight: 400,
  },
  card: {
    position: "relative",
    minHeight: 64,
    padding: "16px 20px",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    fontWeight: 600,
    fontSize: "1.125rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  },
  tick: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: "50%",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#1e40af",
    boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
  },
  cardLabel: {
    fontSize: "1.125rem",
    fontWeight: 700,
    textAlign: "center",
  },
  confirmContainer: {
    marginTop: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "12px 16px",
    borderRadius: 6,
    background: "#f0fdf4",
    border: "1px solid #86efac",
  },
  confirmDot: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#16a34a",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default LanguageSelector;
