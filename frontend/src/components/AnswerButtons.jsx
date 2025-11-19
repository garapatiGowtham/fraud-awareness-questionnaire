import React from 'react';
import { Circle, X, HelpCircle, CheckCircle } from 'lucide-react';

const AnswerButtons = ({ 
  language, 
  selectedAnswer, 
  onAnswerSelect, 
  disabled = false,
  isAudioPlaying = false,
  showReadingRequirement = false
}) => {
  const answerOptions = {
    telugu: [
      { value: 'Yes', label: 'అవును', color: 'success', icon: CheckCircle },
      { value: 'No', label: 'కాదు', color: 'danger', icon: X },
      { value: 'DoNotKnow', label: 'తెలియదు', color: 'warning', icon: HelpCircle }
    ],
    english: [
      { value: 'Yes', label: 'Yes', color: 'success', icon: CheckCircle },
      { value: 'No', label: 'No', color: 'danger', icon: X },
      { value: 'DoNotKnow', label: "Don't Know", color: 'warning', icon: HelpCircle }
    ]
  };

  const options = answerOptions[language] || answerOptions.english;

  const handleAnswerClick = (answerValue) => {
    if (!disabled && onAnswerSelect) {
      onAnswerSelect(answerValue);
    }
  };

  return (
    <div className="answer-buttons" style={{ marginTop: '1.5rem' }}>
      <div className={`answer-instruction ${language === 'telugu' ? 'telugu-text' : ''}`} style={{
        textAlign: 'center',
        fontSize: '1rem',
        fontWeight: '600',
        color: isAudioPlaying ? '#ca8a04' : showReadingRequirement ? '#92400e' : '#111827',
        marginBottom: '1.25rem',
        padding: '0.75rem',
        backgroundColor: isAudioPlaying ? '#fef3c7' : showReadingRequirement ? '#fef3c7' : '#f9fafb',
        borderRadius: '6px',
        border: `1px solid ${isAudioPlaying ? '#fde68a' : showReadingRequirement ? '#fde68a' : '#e5e7eb'}`
      }}>
        {isAudioPlaying ? (
          language === 'telugu' 
            ? 'ప్రశ్న వినిపిస్తోంది... దయచేసి వినడం పూర్తయ్యే వరకు వేచి ఉండండి' 
            : 'Audio is playing... Please wait until it finishes'
        ) : showReadingRequirement ? (
          language === 'telugu'
            ? 'ప్రశ్నను పూర్తిగా చదివిన తర్వాత సమాధానం ఎంచుకోండి'
            : 'Please read the question completely before selecting'
        ) : (
          language === 'telugu' 
            ? 'దయచేసి మీ సమాధానాన్ని ఎంచుకోండి:' 
            : 'Please select your answer:'
        )}
      </div>
      
      <div className="answer-options" style={{
        display: 'grid',
        gap: '1rem'
      }}>
        {options.map((option) => {
          const isSelected = selectedAnswer === option.value;
          const Icon = option.icon;
          
          return (
            <button
              key={option.value}
              onClick={() => handleAnswerClick(option.value)}
              disabled={disabled}
              aria-label={`Select ${option.label}`}
              aria-pressed={isSelected}
              title={isAudioPlaying ? (language === 'telugu' ? 'ప్రశ్న వినడం పూర్తయ్యే వరకు వేచి ఉండండి' : 'Please wait for audio to finish') : ''}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                padding: '1.25rem 1.5rem',
                border: `2px solid ${isSelected ? (
                  option.color === 'success' ? '#16a34a' : 
                  option.color === 'danger' ? '#dc2626' : 
                  '#ca8a04'
                ) : '#d1d5db'}`,
                background: isSelected ? (
                  option.color === 'success' ? '#16a34a' : 
                  option.color === 'danger' ? '#dc2626' : 
                  '#ca8a04'
                ) : '#ffffff',
                borderRadius: '8px',
                fontSize: '1.125rem',
                fontWeight: '600',
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
                minHeight: '64px',
                color: isSelected ? '#ffffff' : '#111827',
                opacity: disabled ? 0.6 : 1,
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                fontFamily: language === 'telugu' ? "'Noto Sans Telugu', sans-serif" : "'Inter', sans-serif"
              }}
              onMouseOver={(e) => {
                if (!disabled && !isSelected) {
                  e.currentTarget.style.borderColor = option.color === 'success' ? '#16a34a' : 
                                                       option.color === 'danger' ? '#dc2626' : '#ca8a04';
                  e.currentTarget.style.backgroundColor = option.color === 'success' ? '#f0fdf4' : 
                                                           option.color === 'danger' ? '#fef2f2' : '#fefce8';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 2px 4px 0 rgba(0, 0, 0, 0.1)';
                }
              }}
              onMouseOut={(e) => {
                if (!disabled && !isSelected) {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
                }
              }}
              className={`${language === 'telugu' ? 'telugu-text' : ''}`}
            >
              <Icon 
                size={24} 
                strokeWidth={2.5}
                style={{ 
                  color: isSelected ? '#ffffff' : (
                    option.color === 'success' ? '#16a34a' : 
                    option.color === 'danger' ? '#dc2626' : 
                    '#ca8a04'
                  ),
                  flexShrink: 0
                }}
              />
              <div style={{ flex: 1, textAlign: 'center' }}>
                {option.label}
              </div>
              {isSelected && (
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      
      {selectedAnswer && (
        <div className={`selected-answer-feedback ${language === 'telugu' ? 'telugu-text' : ''}`} style={{
          textAlign: 'center',
          padding: '0.875rem 1rem',
          background: '#f9fafb',
          borderRadius: '6px',
          color: '#6b7280',
          fontSize: '0.875rem',
          fontStyle: 'italic',
          marginTop: '1rem',
          border: '1px solid #e5e7eb'
        }}>
          {language === 'telugu' 
            ? `మీరు "${selectedAnswer}" అని ఎంచుకున్నారు` 
            : `You selected "${selectedAnswer}"`
          }
        </div>
      )}
    </div>
  );
};

export default AnswerButtons;