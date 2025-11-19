import React from 'react';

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
      { value: 'Yes', label: 'అవును', color: 'success' },
      { value: 'No', label: 'కాదు', color: 'danger' },
      { value: 'DoNotKnow', label: 'తెలియదు', color: 'warning' }
    ],
    english: [
      { value: 'Yes', label: 'Yes', color: 'success' },
      { value: 'No', label: 'No', color: 'danger' },
      { value: 'DoNotKnow', label: "Don't Know", color: 'warning' }
    ]
  };

  const options = answerOptions[language] || answerOptions.english;

  const handleAnswerClick = (answerValue) => {
    if (!disabled && onAnswerSelect) {
      onAnswerSelect(answerValue);
    }
  };

  return (
    <div className="answer-buttons">
      <div className={`answer-instruction ${language === 'telugu' ? 'telugu-text' : ''}`}>
        {isAudioPlaying ? (
          language === 'telugu' 
            ? 'ప్రశ్న వినిపిస్తోంది... దయచేసి వినడం పూర్తయ్యే వరకు వేచి ఉండండి' 
            : 'Audio is playing... Please wait until it finishes'
        ) : showReadingRequirement ? (
          language === 'telugu'
            ? 'ప్రశ్నను పూర్తిగా చదివిన తర్వాత సమాధానం ఎంచుకోండి'
            : 'Please read the question completely before selecting your answer'
        ) : (
          language === 'telugu' 
            ? 'దయచేసి మీ సమాధానాన్ని ఎంచుకోండి:' 
            : 'Please select your answer:'
        )}
      </div>
      
      <div className="answer-options">
        {options.map((option) => {
          const isSelected = selectedAnswer === option.value;
          
          return (
            <button
              key={option.value}
              className={`answer-btn ${option.color} ${isSelected ? 'selected' : ''} ${
                disabled ? 'disabled' : ''
              } ${isAudioPlaying ? 'audio-playing' : ''} ${language === 'telugu' ? 'telugu-text' : ''}`}
              onClick={() => handleAnswerClick(option.value)}
              disabled={disabled}
              aria-label={`Select ${option.label}`}
              aria-pressed={isSelected}
              title={isAudioPlaying ? (language === 'telugu' ? 'ప్రశ్న వినడం పూర్తయ్యే వరకు వేచి ఉండండి' : 'Please wait for audio to finish') : ''}
            >
              <div className="answer-label">
                {option.label}
              </div>
            </button>
          );
        })}
      </div>
      
      {selectedAnswer && (
        <div className={`selected-answer-feedback ${language === 'telugu' ? 'telugu-text' : ''}`}>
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

// Additional CSS for AnswerButtons (add to index.css)
const answerButtonsStyles = `
.answer-buttons {
  margin: 2rem 0;
}

.answer-instruction {
  text-align: center;
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 1.5rem;
  transition: all 0.3s ease;
}

.answer-instruction:has(+ .answer-options .audio-playing) {
  color: var(--warning-color);
  font-style: italic;
}

.answer-options {
  display: grid;
  gap: 1rem;
  margin-bottom: 1rem;
}

.answer-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border: 2px solid var(--border-color);
  background: var(--background-white);
  border-radius: var(--border-radius);
  font-size: 1.125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  min-height: 64px;
}

.answer-btn:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.answer-btn.success:hover:not(.disabled) {
  border-color: var(--success-color);
  background: rgb(16 185 129 / 0.05);
}

.answer-btn.success.selected {
  border-color: var(--success-color);
  background: var(--success-color);
  color: white;
}

.answer-btn.danger:hover:not(.disabled) {
  border-color: var(--danger-color);
  background: rgb(239 68 68 / 0.05);
}

.answer-btn.danger.selected {
  border-color: var(--danger-color);
  background: var(--danger-color);
  color: white;
}

.answer-btn.warning:hover:not(.disabled) {
  border-color: var(--warning-color);
  background: rgb(245 158 11 / 0.05);
}

.answer-btn.warning.selected {
  border-color: var(--warning-color);
  background: var(--warning-color);
  color: white;
}

.answer-btn.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.answer-btn.audio-playing {
  opacity: 0.5;
  cursor: wait;
  pointer-events: none;
  animation: pulse-disabled 2s infinite;
}

@keyframes pulse-disabled {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 0.3; }
}

.answer-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.answer-label {
  flex: 1;
  text-align: left;
}

.selected-indicator {
  color: white;
  opacity: 0.9;
}

.answer-btn:not(.selected) .selected-indicator {
  display: none;
}

.selected-answer-feedback {
  text-align: center;
  padding: 0.75rem 1rem;
  background: var(--background-light);
  border-radius: var(--border-radius);
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-style: italic;
}

@media (max-width: 768px) {
  .answer-btn {
    padding: 1rem 1.25rem;
    font-size: 1rem;
    min-height: 56px;
  }
  
  .answer-instruction {
    font-size: 1rem;
  }
  
  .answer-icon {
    width: 28px;
    height: 28px;
  }
}

@media (max-width: 480px) {
  .answer-btn {
    padding: 0.875rem 1rem;
    font-size: 0.9rem;
    min-height: 52px;
  }
  
  .answer-icon {
    width: 24px;
    height: 24px;
  }
}
`;