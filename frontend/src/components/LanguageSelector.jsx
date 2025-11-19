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
          <div style={{ marginLeft: 8, fontSize: 12, fontWeight: 600 }}>
            {selectedLanguage === "telugu"
              ? "మీరు తెలుగు భాషను ఎంచుకున్నారు"
              : "You have selected English"}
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
    maxWidth: 820, // keeps layout compact on large screens
    margin: "8px auto",
    padding: "10px",
    borderRadius: 10,
    background: "var(--background-surface, #fff)",
    boxShadow: "0 6px 20px rgba(12,18,38,0.06)",
    maxHeight: "calc(100vh - 40px)", // ensure it never grows beyond viewport
    overflowY: "auto", // allow inner scroll instead of pushing page
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    paddingBottom: 6,
    borderBottom: "1px solid var(--border-weak)",
  },
  logoWrap: {
    width: 42,
    height: 42,
    borderRadius: 8,
    background: "var(--primary-subtle)",
    border: "1px solid var(--border-medium)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 6,
  },
  logo: { width: "100%", height: "100%", objectFit: "contain" },
  title: {
    fontSize: "1.1rem",
    margin: 0,
    fontWeight: 700,
    color: "var(--primary-color)",
  },
  subtitle: {
    fontSize: "0.80rem",
    margin: 0,
    color: "var(--text-secondary)",
  },
  card: {
    position: "relative",
    minHeight: 56,
    padding: "8px 10px",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  tick: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: "50%",
    background: "var(--background-white)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--primary-color)",
    boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
  },
  cardLabel: {
    fontSize: "1rem",
    fontWeight: 700,
    textAlign: "center",
  },
  confirmContainer: {
    marginTop: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
    padding: "8px 10px",
    borderRadius: 8,
    background: "rgba(5,150,105,0.06)",
    border: "1px solid rgba(5,150,105,0.18)",
    maxWidth: 340,
  },
  confirmDot: {
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "var(--success-color)",
    color: "var(--text-inverse)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default LanguageSelector;
