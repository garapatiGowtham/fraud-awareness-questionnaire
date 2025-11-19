import React, { useState, useEffect } from 'react';
import LanguageSelector from './components/LanguageSelector';
import WelcomeForm from './components/WelcomeForm';
import QuestionPlayerNew from './components/QuestionPlayerNew';
import NavigationButtons from './components/NavigationButtons';
import ResultView from './components/ResultView';
import { sessionAPI, questionsAPI, answerAPI, scoreAPI } from './services/api';

// Application states
const APP_STATES = {
  LANGUAGE_SELECTION: 'language_selection',
  WELCOME: 'welcome',
  QUESTIONNAIRE: 'questionnaire',
  RESULT: 'result',
  ERROR: 'error'
};

function App() {
  const [appState, setAppState] = useState(APP_STATES.LANGUAGE_SELECTION);
  const [language, setLanguage] = useState('english');
  const [sessionData, setSessionData] = useState(null);
  const [questionsData, setQuestionsData] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize language from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('fraud-awareness-language');
    if (savedLanguage && ['telugu', 'english'].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Save language to localStorage
  useEffect(() => {
    localStorage.setItem('fraud-awareness-language', language);
  }, [language]);

  // Handle language selection
  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    if (appState === APP_STATES.LANGUAGE_SELECTION) {
      setAppState(APP_STATES.WELCOME);
    }
  };

  // Handle welcome form submission
  const handleWelcomeSubmit = async (userData) => {
    setLoading(true);
    setError(null);

    try {
      // Create session
      const session = await sessionAPI.createSession({
        name: userData.name,
        tokenNumber: userData.tokenNumber,
        language: language
      });
      setSessionData(session);

      // Load questions
      const questions = await questionsAPI.getQuestions(language);
      setQuestionsData(questions);

      // Initialize empty answers object
      setAnswers({});

      setAppState(APP_STATES.QUESTIONNAIRE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle answer selection
  const handleAnswerSelect = async (answer, responseTime) => {
    const currentQuestion = questionsData?.questions[currentQuestionIndex];
    if (!currentQuestion || !sessionData?.tokenNumber) return;

    setLoading(true);
    try {
      // Save answer to backend
      const answerResult = await answerAPI.saveAnswer({
        tokenNumber: sessionData.tokenNumber,
        questionId: currentQuestion.id,
        answer: answer
      });

      // Update local state
      const newAnswers = { ...answers };
      newAnswers[currentQuestion.id] = {
        questionId: currentQuestion.id,
        answer: answer,
        weight: answerResult.weight,
        responseTimeMs: responseTime
      };
      setAnswers(newAnswers);

      console.log('Answer saved:', answerResult);
    } catch (err) {
      setError(`Failed to save answer: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Navigate to previous question
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Navigate to next question
  const handleNext = () => {
    if (questionsData?.questions && currentQuestionIndex < questionsData.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  // Check if current question is answered
  const isCurrentQuestionAnswered = () => {
    const currentQuestion = questionsData?.questions[currentQuestionIndex];
    return currentQuestion && answers[currentQuestion.id] !== undefined;
  };

  // Check if all questions are answered
  const areAllQuestionsAnswered = () => {
    if (!questionsData?.questions) return false;
    return questionsData.questions.every(q => answers[q.id] !== undefined);
  };

  // Submit questionnaire
  const handleSubmit = async () => {
    if (!sessionData?.tokenNumber || !areAllQuestionsAnswered()) return;

    setLoading(true);
    setError(null);

    try {
      // Compute final score
      console.log('Computing final score for token:', sessionData.tokenNumber);
      const result = await scoreAPI.computeFinalScore(sessionData.tokenNumber);
      console.log('Final score result:', result);
      setResult(result);
      setAppState(APP_STATES.RESULT);
    } catch (err) {
      console.error('Error computing final score:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Restart questionnaire
  const handleRestart = () => {
    setAppState(APP_STATES.WELCOME);
    setSessionData(null);
    setQuestionsData(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
    setError(null);
  };

  // Change language (restart process)
  const handleChangeLanguage = () => {
    setAppState(APP_STATES.LANGUAGE_SELECTION);
    setSessionData(null);
    setQuestionsData(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
    setError(null);
  };

  // Get current question
  const currentQuestion = questionsData?.questions[currentQuestionIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null;

  // Error boundary
  if (error && appState !== APP_STATES.WELCOME) {
    return (
      <div className="container">
        <div className="card">
          <div className="error-container">
            <h2>{language === 'telugu' ? 'లోపం వచ్చింది' : 'An Error Occurred'}</h2>
            <p className={language === 'telugu' ? 'telugu-text' : ''}>{error}</p>
            <button 
              className={`btn btn-primary ${language === 'telugu' ? 'telugu-text' : ''}`}
              onClick={handleRestart}
            >
              {language === 'telugu' ? 'మళ్లీ ప్రయత్నించండి' : 'Try Again'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {/* Official Government Header Bar */}
      <header className="official-header">
        <div className="official-header-content">
          <div className="official-logo">
            <div className="official-emblem" aria-label="AP Police Official Emblem">
              <img 
                src="/images/ap-police-logo.png" 
                alt="Andhra Pradesh Police Logo" 
                className="official-emblem-img"
              />
            </div>
            <div className="official-title">
              <div className={`official-department ${language === 'telugu' ? 'telugu-text' : ''}`}>
                {language === 'telugu' 
                  ? 'ఆంధ్రప్రదేశ్ సైబర్ క్రైమ్ డిపార్ట్మెంట్ | పార్టనర్ బ్యాంక్'
                  : 'AP Cybercrime Department of Police | Partner Bank'
                }
              </div>
              <div className="official-partner">
                {language === 'telugu' 
                  ? 'కస్టమర్ భద్రత ధృవీకరణ వ్యవస్థ'
                  : 'Customer Safety Verification System'
                }
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container">
        {/* Language Selection */}
        {appState === APP_STATES.LANGUAGE_SELECTION && (
          <div className="card">
            <LanguageSelector
              selectedLanguage={language}
              onLanguageChange={handleLanguageChange}
            />
          </div>
        )}

        {/* Welcome Form */}
        {appState === APP_STATES.WELCOME && (
          <div className="card">
            {/* Simple professional header */}
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '64px',
                height: '64px',
                background: 'var(--primary-subtle)',
                borderRadius: 'var(--border-radius-lg)',
                marginBottom: 'var(--spacing-lg)',
                border: '1px solid var(--border-medium)',
                padding: 'var(--spacing-xs)'
              }}>
                <img 
                  src="/images/ap-police-logo.png" 
                  alt="AP Police Logo" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <h1 className={language === 'telugu' ? 'telugu-text' : ''}>
                {language === 'telugu' 
                  ? 'కస్టమర్ భద్రత ప్రశ్నావళి' 
                  : 'Customer Safety Questionnaire'
                }
              </h1>
              <p className={language === 'telugu' ? 'telugu-text' : ''} style={{ 
                color: 'var(--text-secondary)',
                fontSize: '1rem',
                marginBottom: 0
              }}>
                {language === 'telugu' 
                  ? 'ఈ ప్రక్రియ మీ బ్యాంకింగ్ లావాదేవీ సురక్షితంగా ఉండేలా చూస్తుంది.' 
                  : 'This process ensures your banking transaction is safe.'
                }
              </p>
            </div>

            {/* Language toggle */}
            <div className="language-toggle">
              <button
                className={`language-btn ${language === 'telugu' ? 'active' : ''}`}
                onClick={() => setLanguage('telugu')}
                aria-label="Select Telugu language"
              >
                తెలుగు
              </button>
              <button
                className={`language-btn ${language === 'english' ? 'active' : ''}`}
                onClick={() => setLanguage('english')}
                aria-label="Select English language"
              >
                English
              </button>
            </div>

            <WelcomeForm
              language={language}
              onSubmit={handleWelcomeSubmit}
              loading={loading}
              error={error}
            />
          </div>
        )}

        {/* Questionnaire */}
        {appState === APP_STATES.QUESTIONNAIRE && currentQuestion && (
          <>
            <div className="card">
              <QuestionPlayerNew
                question={currentQuestion}
                questionNumber={currentQuestionIndex + 1}
                totalQuestions={questionsData.questions.length}
                language={language}
                selectedAnswer={currentAnswer?.answer}
                onAnswerSelect={handleAnswerSelect}
                disabled={loading}
              />

              <NavigationButtons
                language={language}
                currentQuestion={currentQuestionIndex + 1}
                totalQuestions={questionsData.questions.length}
                canGoPrevious={currentQuestionIndex > 0}
                canGoNext={isCurrentQuestionAnswered() && currentQuestionIndex < questionsData.questions.length - 1}
                onPrevious={handlePrevious}
                onNext={handleNext}
                disabled={loading}
                showSubmit={areAllQuestionsAnswered() && currentQuestionIndex === questionsData.questions.length - 1}
                onSubmit={handleSubmit}
                submitting={loading}
              />
            </div>
          </>
        )}

        {/* Results */}
        {appState === APP_STATES.RESULT && (
          <div className="card">
            <ResultView
              result={result}
              language={language}
              onRestart={handleRestart}
              onChangeLanguage={handleChangeLanguage}
              loading={loading}
            />
          </div>
        )}

        {/* Loading state for questionnaire setup */}
        {appState === APP_STATES.QUESTIONNAIRE && !questionsData && (
          <div className="card">
            <div className="loading">
              <div className="loading-spinner" />
              <p className={language === 'telugu' ? 'telugu-text' : ''}>
                {language === 'telugu' 
                  ? 'ప్రశ్నలు లోడ్ అవుతున్నాయి...' 
                  : 'Loading questions...'
                }
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <div className="container">
          <p className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' 
              ? '© 2025 ఆంధ్రప్రదేశ్ సైబర్ క్రైమ్ డిపార్ట్మెంట్ ఆఫ్ పోలీస్ — కస్టమర్ భద్రత ధృవీకరణ వ్యవస్థ'
              : '© 2025 AP Cybercrime Department of Police — Customer Safety Verification System'
            }
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;