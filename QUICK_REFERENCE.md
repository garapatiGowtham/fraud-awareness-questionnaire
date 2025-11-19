# Government-Grade UI - Quick Reference Card

## 🎨 Color Palette

### Primary Colors

```css
--primary-color: #1e3a8a; /* Navy Blue - Main actions */
--primary-dark: #1e293b; /* Darker Navy - Hover states */
--primary-light: #3b82f6; /* Light Blue - Accents */
--accent-color: #0284c7; /* Professional Blue */
```

### Grey Scale

```css
--grey-50: #f8fafc; /* Almost white */
--grey-100: #f1f5f9; /* Very light - Backgrounds */
--grey-200: #e2e8f0; /* Light - Borders */
--grey-300: #cbd5e1; /* Medium light */
--grey-500: #64748b; /* Base grey */
--grey-700: #334155; /* Dark grey */
--grey-900: #0f172a; /* Almost black */
```

### Status Colors

```css
--success-color: #059669; /* Green - Success */
--warning-color: #d97706; /* Amber - Warning */
--danger-color: #dc2626; /* Red - Error */
--info-color: #0284c7; /* Blue - Info */
```

### Text Colors

```css
--text-primary: #0f172a; /* Almost black - Body */
--text-secondary: #475569; /* Dark grey - Supporting */
--text-tertiary: #64748b; /* Medium grey - Muted */
--text-inverse: #ffffff; /* White - Dark backgrounds */
```

---

## 📏 Spacing Scale

```css
--spacing-xs: 0.25rem; /* 4px */
--spacing-sm: 0.5rem; /* 8px */
--spacing-md: 1rem; /* 16px */
--spacing-lg: 1.5rem; /* 24px */
--spacing-xl: 2rem; /* 32px */
--spacing-2xl: 3rem; /* 48px */
--spacing-3xl: 4rem; /* 64px */
```

---

## 🔠 Typography

### Font Families

```css
/* English */
font-family: "Inter", "Roboto", system-ui, sans-serif;

/* Telugu */
font-family: "Noto Sans Telugu", "Ramabhadra", sans-serif;

/* Monospace (Tokens) */
font-family: "Roboto Mono", "Courier New", monospace;
```

### Font Sizes

```css
--font-xs: 0.75rem; /* 12px */
--font-sm: 0.875rem; /* 14px */
--font-base: 1rem; /* 16px */
--font-lg: 1.125rem; /* 18px */
--font-xl: 1.25rem; /* 20px */
--font-2xl: 1.5rem; /* 24px */
--font-3xl: 1.875rem; /* 30px */
--font-4xl: 2.25rem; /* 36px */
```

### Font Weights

```css
--weight-normal: 400;
--weight-medium: 500;
--weight-semibold: 600;
--weight-bold: 700;
```

---

## 📦 Component Patterns

### Button

```jsx
<button className="btn btn-primary btn-large">Click Me</button>
```

**Classes**:

- `btn` - Base button
- `btn-primary` - Navy blue (main actions)
- `btn-secondary` - Grey (secondary actions)
- `btn-success` - Green
- `btn-danger` - Red
- `btn-outline` - Outlined
- `btn-large` - 3.5rem height
- `btn-small` - 2.5rem height
- `btn-full` - Full width

### Form Input

```jsx
<div className="form-group">
  <label className="form-label" htmlFor="input-id">
    <Icon size={18} />
    <span>Label Text</span>
  </label>
  <input
    id="input-id"
    type="text"
    className="form-input"
    placeholder="Placeholder"
    aria-required="true"
  />
</div>
```

### Card

```jsx
<div className="card">{/* Content */}</div>
```

**Styling**: White background, 1px border, subtle shadow

### Error Message

```jsx
<div className="error-container">
  <p>Error message here</p>
</div>
```

### Success Message

```jsx
<div className="success-container">
  <p>Success message here</p>
</div>
```

---

## 🎯 Border & Shadow

### Border Radius

```css
--border-radius-sm: 0.25rem; /* 4px */
--border-radius: 0.5rem; /* 8px */
--border-radius-lg: 0.75rem; /* 12px */
--border-radius-xl: 1rem; /* 16px */
```

### Borders

```css
border: 1px solid var(--border-light); /* Light grey */
border: 1px solid var(--border-medium); /* Medium grey */
border: 2px solid var(--primary-color); /* Navy (emphasis) */
```

### Shadows

```css
box-shadow: var(--shadow-sm); /* Subtle */
box-shadow: var(--shadow-md); /* Standard */
box-shadow: var(--shadow-lg); /* Elevated */
```

---

## 🎨 Common Patterns

### Official Header

```jsx
<header className="official-header">
  <div className="official-header-content">
    <div className="official-logo">
      <div className="official-emblem">🛡️</div>
      <div className="official-title">
        <div className="official-department">
          AP Cybercrime Department of Police | Partner Bank
        </div>
        <div className="official-partner">
          Customer Safety Verification System
        </div>
      </div>
    </div>
  </div>
</header>
```

### Audio Controls

```jsx
<div className="audio-controls">
  <button className="audio-btn play-btn">
    <Play size={20} />
  </button>
  {/* More buttons */}
  <div className="audio-status">
    <Volume2 size={16} className="audio-playing" />
  </div>
</div>
```

### Answer Button

```jsx
<button className="answer-btn selected">
  <div className="answer-icon">
    <CheckCircle size={24} />
  </div>
  <div className="answer-label">Yes</div>
  <div className="selected-indicator">
    <CheckCircle size={20} />
  </div>
</button>
```

---

## ♿ Accessibility

### Focus Ring

```css
*:focus-visible {
  outline: 3px solid var(--primary-color);
  outline-offset: 2px;
}
```

### Touch Targets

- **Minimum**: 44px × 44px
- **Buttons**: Use `min-height: var(--min-touch-target)`

### ARIA Labels

```jsx
<button
  aria-label="Descriptive label"
  aria-pressed={isSelected}
  aria-invalid={hasError}
  aria-describedby="error-id"
>
  Button
</button>
```

---

## 📱 Responsive Breakpoints

```css
/* Mobile */
@media (max-width: 480px) {
}

/* Tablet */
@media (max-width: 768px) {
}

/* Desktop */
@media (min-width: 769px) {
}
```

---

## 🚫 Don't Use

### Avoid These Colors

- ❌ `#6366f1` (Old neon purple)
- ❌ `#8b5cf6` (Old purple)
- ❌ `#06b6d4` (Old cyan)

### Avoid These Effects

- ❌ `background: linear-gradient(...)`
- ❌ `backdrop-filter: blur(...)`
- ❌ `-webkit-background-clip: text`
- ❌ Glowing borders
- ❌ Heavy animations

### Avoid These Patterns

- ❌ All caps text (use normal case)
- ❌ Heavy letter-spacing (> 0.05em)
- ❌ Font weights < 400 or > 800
- ❌ Decorative icons without purpose

---

## ✅ Do Use

### Colors

- ✅ Navy blue (`#1e3a8a`)
- ✅ Grey scale
- ✅ White backgrounds
- ✅ High contrast text

### Effects

- ✅ Simple solid backgrounds
- ✅ Subtle shadows (var(--shadow-md))
- ✅ 1px borders
- ✅ Clean transitions

### Patterns

- ✅ Semantic HTML
- ✅ ARIA labels
- ✅ Touch-friendly sizes
- ✅ Clear visual hierarchy
- ✅ Professional tone

---

## 📚 File Structure

```
frontend/src/
├── index.css                      # Core variables
├── styles/
│   └── government-ui.css          # Component styles
├── theme/
│   └── governmentTheme.js         # Design system
├── components/
│   ├── LanguageSelector.jsx
│   ├── WelcomeForm.jsx
│   ├── QuestionPlayer.jsx
│   ├── AnswerButtons.jsx
│   ├── NavigationButtons.jsx
│   └── ResultView.jsx
└── App.jsx                        # Main app with header
```

---

## 🔧 Quick Fixes

### Text Not Readable

```css
color: var(--text-primary); /* Almost black */
```

### Button Too Small

```css
min-height: 44px; /* Touch-friendly */
padding: var(--spacing-md) var(--spacing-xl);
```

### Border Too Thick

```css
border: 1px solid var(--border-medium); /* Not 2px */
```

### Shadow Too Heavy

```css
box-shadow: var(--shadow-md); /* Not shadow-xl */
```

### Focus Not Visible

```css
*:focus-visible {
  outline: 3px solid var(--primary-color);
  outline-offset: 2px;
}
```

---

## 🎯 Design Principles

1. **Professional**: Navy blue, grey, white
2. **Clear**: High contrast, large text
3. **Simple**: Flat design, no decoration
4. **Accessible**: WCAG 2.1 AA compliant
5. **Touch-Friendly**: 44px minimum
6. **Official**: Government branding
7. **Consistent**: Design system throughout
8. **Efficient**: Fast, clear interactions

---

## 📖 Full Documentation

- **Complete Changes**: See `VISUAL_CHANGES.md`
- **Implementation**: See `IMPLEMENTATION_SUMMARY.md`
- **Verification**: See `UI_VERIFICATION_CHECKLIST.md`
- **Theme Config**: See `frontend/src/theme/governmentTheme.js`

---

## 🆘 Need Help?

1. Check the theme configuration file
2. Review the component CSS file
3. Look at existing component examples
4. Verify CSS import order
5. Check browser DevTools for applied styles

---

**Keep this card handy for quick reference during development!**

_Government-Grade UI Design System v2.0_
