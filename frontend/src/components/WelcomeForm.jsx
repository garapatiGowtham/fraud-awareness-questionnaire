import React, { useState } from 'react';
import { User, Shield } from 'lucide-react';
import { utils } from '../services/api';

const WelcomeForm = ({ 
  language, 
  onSubmit, 
  loading = false, 
  error = null 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    tokenNumber: ''
  });
  const [validationErrors, setValidationErrors] = useState({});

  const texts = {
    telugu: {
      title: 'కస్టమర్ భద్రత ప్రశ్నావళి',
      subtitle: 'మీ వ్యక్తిగత వివరాలను నమోదు చేయండి',
      nameLabel: 'మీ పేరు',
      namePlaceholder: 'దయచేసి మీ పేరు నమోదు చేయండి',
      tokenLabel: 'టోకెన్ నంబర్',
      tokenPlaceholder: 'మీ ప్రత్యేక టోకెన్ నంబర్ నమోదు చేయండి',
      submitButton: 'ప్రారంభించండి',
      privacyNote: 'మీ వ్యక్తిగత సమాచారం సురక్షితంగా ఉంచబడుతుంది',
      description: 'ఈ ప్రశ్నావళి మీ బ్యాంక్ మోసం అవగాహన స్థాయిని అంచనా వేయడానికి రూపొందించబడింది. దయచేసి అన్ని ప్రశ్నలకు నిజాయితీగా సమాధానం ఇవ్వండి.',
      errors: {
        nameRequired: 'దయచేసి మీ పేరు నమోదు చేయండి',
        nameInvalid: 'దయచేసి చెల్లుబాటు అయ్యే పేరు నమోదు చేయండి',
        tokenRequired: 'దయచేసి టోకెన్ నంబర్ నమోదు చేయండి',
        tokenInvalid: 'దయచేసి చెల్లుబాటు అయ్యే టోకెన్ నంబర్ నమోదు చేయండి'
      }
    },
    english: {
      title: 'Customer Safety Questionnaire',
      subtitle: 'Enter your personal details to get started',
      nameLabel: 'Your Name',
      namePlaceholder: 'Please enter your full name',
      tokenLabel: 'Token Number',
      tokenPlaceholder: 'Enter your unique token number',
      submitButton: 'Get Started',
      privacyNote: 'Your personal information will be kept secure and confidential',
      description: 'This questionnaire is designed to assess your awareness level about bank fraud prevention. Please answer all questions honestly.',
      errors: {
        nameRequired: 'Please enter your name',
        nameInvalid: 'Please enter a valid name',
        tokenRequired: 'Please enter your token number',
        tokenInvalid: 'Please enter a valid token number'
      }
    }
  };

  const t = texts[language] || texts.english;

  const validateForm = () => {
    const errors = {};

    // Validate name
    if (!formData.name.trim()) {
      errors.name = t.errors.nameRequired;
    } else if (!utils.validateName(formData.name)) {
      errors.name = t.errors.nameInvalid;
    }

    // Validate token number
    if (!formData.tokenNumber.trim()) {
      errors.tokenNumber = t.errors.tokenRequired;
    } else if (!utils.validateTokenNumber(formData.tokenNumber)) {
      errors.tokenNumber = t.errors.tokenInvalid;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm() && onSubmit) {
      onSubmit({
        name: formData.name.trim(),
        tokenNumber: formData.tokenNumber.trim(),
        language
      });
    }
  };



  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {/* Description */}
      <div style={{
        padding: 'var(--spacing-lg)',
        background: 'var(--background-grey)',
        borderRadius: 'var(--border-radius)',
        marginBottom: 'var(--spacing-xl)',
        borderLeft: '3px solid var(--primary-color)'
      }}>
        <p className={language === 'telugu' ? 'telugu-text' : ''} style={{
          margin: 0,
          color: 'var(--text-secondary)',
          fontSize: '0.938rem',
          lineHeight: 1.6
        }}>
          {t.description}
        </p>
      </div>

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label 
            htmlFor="name" 
            className={`form-label ${language === 'telugu' ? 'telugu-text' : ''}`}
          >
            <User size={18} />
            <span>{t.nameLabel}</span>
          </label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder={t.namePlaceholder}
            className={`form-input ${validationErrors.name ? 'error' : ''} ${
              language === 'telugu' ? 'telugu-text' : ''
            }`}
            disabled={loading}
            maxLength={100}
            aria-required="true"
            aria-invalid={!!validationErrors.name}
            aria-describedby={validationErrors.name ? "name-error" : undefined}
          />
          {validationErrors.name && (
            <div id="name-error" className={`form-error ${language === 'telugu' ? 'telugu-text' : ''}`}>
              {validationErrors.name}
            </div>
          )}
        </div>

        <div className="form-group">
          <label 
            htmlFor="tokenNumber" 
            className={`form-label ${language === 'telugu' ? 'telugu-text' : ''}`}
          >
            <Shield size={18} />
            <span>{t.tokenLabel}</span>
          </label>
          <input
            id="tokenNumber"
            type="text"
            value={formData.tokenNumber}
            onChange={(e) => handleInputChange('tokenNumber', e.target.value)}
            placeholder={t.tokenPlaceholder}
            className={`form-input ${validationErrors.tokenNumber ? 'error' : ''} ${
              language === 'telugu' ? 'telugu-text' : ''
            }`}
            disabled={loading}
            maxLength={50}
            aria-required="true"
            aria-invalid={!!validationErrors.tokenNumber}
            aria-describedby={validationErrors.tokenNumber ? "token-error" : undefined}
          />
          {validationErrors.tokenNumber && (
            <div id="token-error" className={`form-error ${language === 'telugu' ? 'telugu-text' : ''}`}>
              {validationErrors.tokenNumber}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn-primary btn-large btn-full ${language === 'telugu' ? 'telugu-text' : ''}`}
          disabled={loading}
          aria-label={loading ? (language === 'telugu' ? 'దయచేసి వేచి ఉండండి...' : 'Please wait...') : t.submitButton}
        >
          {loading ? (
            <>
              <div className="loading-spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
              <span>{language === 'telugu' ? 'దయచేసి వేచి ఉండండి...' : 'Please wait...'}</span>
            </>
          ) : (
            t.submitButton
          )}
        </button>
      </form>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-sm)',
        marginTop: 'var(--spacing-xl)',
        padding: 'var(--spacing-md)',
        background: 'rgba(5, 150, 105, 0.05)',
        borderRadius: 'var(--border-radius)',
        border: '1px solid rgba(5, 150, 105, 0.2)'
      }}>
        <Shield size={16} style={{ color: 'var(--success-color)', flexShrink: 0 }} />
        <p className={language === 'telugu' ? 'telugu-text' : ''} style={{
          margin: 0,
          fontSize: '0.875rem',
          color: 'var(--text-secondary)'
        }}>
          {t.privacyNote}
        </p>
      </div>
    </div>
  );
};

export default WelcomeForm;