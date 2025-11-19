import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const NavigationButtons = ({ 
  language,
  currentQuestion,
  totalQuestions,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
  disabled = false,
  showSubmit = false,
  onSubmit,
  submitting = false
}) => {
  const texts = {
    telugu: {
      previous: 'మునుపటి',
      next: 'తదుపరి',
      submit: 'పూర్తి చేయండి',
      submitting: 'దాఖలు చేస్తున్నాము...',
      progress: (current, total) => `ప్రశ్న ${current} / మొత్తం ${total}`
    },
    english: {
      previous: 'Previous',
      next: 'Next',
      submit: 'Submit Answers',
      submitting: 'Submitting...',
      progress: (current, total) => `Question ${current} of ${total}`
    }
  };

  const t = texts[language] || texts.english;

  const handlePrevious = () => {
    if (!disabled && canGoPrevious && onPrevious) {
      onPrevious();
    }
  };

  const handleNext = () => {
    if (!disabled && canGoNext && onNext) {
      onNext();
    }
  };

  const handleSubmit = () => {
    if (!disabled && !submitting && onSubmit) {
      onSubmit();
    }
  };

  return (
    <div className="navigation-container">
      {/* Progress Indicator */}
      <div className="navigation-progress">
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ width: `${(currentQuestion / totalQuestions) * 100}%` }}
          />
        </div>
        <div className={`progress-text ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {t.progress(currentQuestion, totalQuestions)}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="navigation-buttons">
        <button
          className={`btn btn-secondary navigation-btn ${language === 'telugu' ? 'telugu-text' : ''}`}
          onClick={handlePrevious}
          disabled={disabled || !canGoPrevious}
          aria-label={t.previous}
        >
          <ChevronLeft size={20} />
          {t.previous}
        </button>

        <div className="navigation-spacer" />

        {showSubmit ? (
          <button
            className={`btn btn-primary navigation-btn submit-btn ${language === 'telugu' ? 'telugu-text' : ''}`}
            onClick={handleSubmit}
            disabled={disabled || submitting}
            aria-label={submitting ? t.submitting : t.submit}
          >
            {submitting ? (
              <>
                <div className="loading-spinner" style={{ width: '20px', height: '20px' }} />
                {t.submitting}
              </>
            ) : (
              t.submit
            )}
          </button>
        ) : (
          <button
            className={`btn btn-primary navigation-btn ${language === 'telugu' ? 'telugu-text' : ''}`}
            onClick={handleNext}
            disabled={disabled || !canGoNext}
            aria-label={t.next}
          >
            {t.next}
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* Navigation Helper Text */}
      {!showSubmit && (
        <div className={`navigation-helper ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {language === 'telugu' 
            ? 'ప్రశ్నకు సమాధానం ఇచ్చిన తర్వాత "తదుపరి" బటన్ క్లిక్ చేయండి'
            : 'Answer the question and click "Next" to continue'
          }
        </div>
      )}

      {showSubmit && (
        <div className={`submission-helper ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {language === 'telugu' 
            ? 'అన్ని ప్రశ్నలకు సమాధానం ఇచ్చారు. మీ రిస్క్ స్కోర్ చూడటానికి "పూర్తి చేయండి" క్లిక్ చేయండి.'
            : 'You have answered all questions. Click "Submit Answers" to see your risk score.'
          }
        </div>
      )}
    </div>
  );
};

export default NavigationButtons;

// Additional CSS for NavigationButtons (add to index.css)
const navigationButtonsStyles = `
.navigation-container {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border-color);
}

.navigation-progress {
  margin-bottom: 2rem;
}

.progress-bar-container {
  background: var(--border-color);
  border-radius: 1rem;
  height: 8px;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.progress-bar-fill {
  background: linear-gradient(90deg, var(--primary-color), var(--success-color));
  height: 100%;
  transition: width 0.3s ease;
  border-radius: 1rem;
  min-width: 8px;
}

.progress-text {
  text-align: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.navigation-buttons {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.navigation-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 120px;
  justify-content: center;
}

.navigation-spacer {
  flex: 1;
}

.submit-btn {
  background: var(--success-color);
  min-width: 160px;
}

.submit-btn:hover:not(:disabled) {
  background: #059669;
}

.navigation-helper,
.submission-helper {
  text-align: center;
  font-size: 0.875rem;
  color: var(--text-secondary);
  padding: 1rem;
  background: var(--background-light);
  border-radius: var(--border-radius);
  font-style: italic;
}

.submission-helper {
  background: rgb(16 185 129 / 0.1);
  border: 1px solid var(--success-color);
  color: var(--success-color);
}

@media (max-width: 768px) {
  .navigation-buttons {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .navigation-btn {
    width: 100%;
    min-width: auto;
  }
  
  .navigation-spacer {
    display: none;
  }
  
  .progress-text {
    font-size: 0.8rem;
  }
}

@media (max-width: 480px) {
  .navigation-btn {
    font-size: 0.875rem;
    padding: 0.75rem 1rem;
  }
  
  .navigation-helper,
  .submission-helper {
    font-size: 0.8rem;
    padding: 0.75rem;
  }
}
`;