import React, { useState, useEffect, useRef } from 'react';
import useTTS from '../hooks/useTTS';
import AnswerButtons from './AnswerButtons';

const QuestionPlayerNew = ({
  question,
  questionNumber,
  totalQuestions,
  language,
  selectedAnswer,
  onAnswerSelect,
  disabled = false
}) => {
  const [startTime, setStartTime] = useState(null);
  const [isReadingComplete, setIsReadingComplete] = useState(false);
  const [hasPlayedInstruction, setHasPlayedInstruction] = useState(false);
  
  // Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [readingProgress, setReadingProgress] = useState(0);
  const [speechError, setSpeechError] = useState('');
  
  const tts = useTTS(language);
  const recognitionRef = useRef(null);
  const matchThreshold = 90; // 90% match required for completion

  const texts = {
    telugu: {
      questionLabel: 'ప్రశ్న',
      readingInstruction: 'దయచేసి క్రింది ప్రశ్నను స్పష్టంగా మరియు బిగ్గరగా మైక్రోఫోన్‌లోకి చదవండి.',
      playInstruction: 'సూచనలను వినండి',
      stopSpeaking: 'మాట్లాడడం ఆపండి',
      questionText: 'ప్రశ్న టెక్స్ట్',
      readingRequired: 'ప్రశ్నను చదవడం పూర్తయిన తర్వాత మాత్రమే సమాధానం ఇవ్వగలరు.',
      ttsNotSupported: 'వాయిస్ గైడ్ మీ బ్రౌజర్‌లో సపోర్ట్ చేయబడలేదు',
      startReading: 'చదవడం ప్రారంభించండి',
      listening: 'వింటోంది...',
      readAgain: 'మళ్లీ చదవండి',
      readingProgress: 'చదివే పురోగతి',
      readComplete: 'చదవడం ధృవీకరించబడింది! మీరు ఇప్పుడు సమాధానం ఇవ్వగలరు.',
      micPermission: 'కొనసాగించడానికి దయచేసి మైక్రోఫోన్ యాక్సెస్‌ను అనుమతించండి.'
    },
    english: {
      questionLabel: 'Question',
      readingInstruction: 'Please read the question below clearly and loudly into the microphone.',
      playInstruction: 'Play Instructions',
      stopSpeaking: 'Stop Speaking',
      questionText: 'Question text',
      readingRequired: 'You can answer only after reading the question completely.',
      ttsNotSupported: 'Voice guide is not supported in your browser',
      startReading: 'Start Reading',
      listening: 'Listening...',
      readAgain: 'Read Again',
      readingProgress: 'Reading Progress',
      readComplete: 'Reading verified! You can now answer.',
      micPermission: 'Please allow microphone access to continue.'
    }
  };

  const t = texts[language] || texts.english;

  // Get question text based on language
  const questionText = question?.text?.[language] || question?.text?.english || '';

  // Track when question is displayed (for response time calculation)
  useEffect(() => {
    setStartTime(Date.now());
    setIsReadingComplete(false);
    setHasPlayedInstruction(false);
    
    // Reset speech recognition states
    setTranscript('');
    setReadingProgress(0);
    setSpeechError('');
    setIsListening(false);
    
    // Stop any ongoing recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, [question?.id]);

  // Auto-play reading instruction only for the first question
  useEffect(() => {
    if (question?.id === 1 && tts.isSupported && !hasPlayedInstruction) {
      const timer = setTimeout(() => {
        playReadingInstruction();
        setHasPlayedInstruction(true);
      }, 500); // Small delay to ensure component is ready

      return () => clearTimeout(timer);
    }
  }, [question?.id, tts.isSupported, hasPlayedInstruction]);

  const playReadingInstruction = async () => {
    try {
      await tts.speak(t.readingInstruction);
    } catch (error) {
      console.error('TTS Error:', error);
    }
  };

  // Speech Recognition Functions
  const normalizeText = (text) => {
    return text
      .toLowerCase()
      .replace(/[.,?!;:]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(word => word.length > 0);
  };

  const fuzzyMatch = (word1, word2) => {
    if (word1 === word2) return true;
    if (word1.includes(word2) || word2.includes(word1)) return true;
    
    const longer = word1.length > word2.length ? word1 : word2;
    const shorter = word1.length > word2.length ? word2 : word1;
    
    if (longer.length - shorter.length <= 2) {
      let matches = 0;
      for (let i = 0; i < shorter.length; i++) {
        if (longer.includes(shorter[i])) matches++;
      }
      const similarity = matches / shorter.length;
      if (similarity >= 0.65) return true;
    }
    
    return false;
  };

  const calculateMatchPercentage = (spokenText, questionText) => {
    const spokenWords = normalizeText(spokenText);
    const questionWords = normalizeText(questionText);

    if (questionWords.length === 0) return 0;

    let matchCount = 0;
    for (const qWord of questionWords) {
      if (qWord.length <= 2) {
        matchCount++;
        continue;
      }
      
      let found = false;
      for (const sWord of spokenWords) {
        if (fuzzyMatch(qWord, sWord)) {
          found = true;
          break;
        }
      }
      if (found) matchCount++;
    }

    return Math.round((matchCount / questionWords.length) * 100);
  };

  const highlightText = (text, spokenText) => {
    const normalizeWord = (word) => word.toLowerCase().replace(/[.,?!;:]/g, '');
    
    if (!spokenText) {
      return <span style={{ color: 'var(--text-primary, #1f2937)' }}>{text}</span>;
    }

    const spokenWords = spokenText.toLowerCase().split(' ').map(normalizeWord);
    const words = text.split(' ');

    return words.map((word, index) => {
      const normalizedWord = normalizeWord(word);
      const isHighlighted = spokenWords.includes(normalizedWord);
      
      return (
        <span
          key={index}
          style={{
            backgroundColor: isHighlighted ? '#3b82f6' : 'transparent',
            color: isHighlighted ? '#ffffff' : 'var(--text-primary, #1f2937)',
            padding: isHighlighted ? '2px 6px' : '0',
            borderRadius: '4px',
            margin: '0 2px',
            fontWeight: isHighlighted ? '500' : 'normal',
            transition: 'all 0.2s ease'
          }}
        >
          {word}{' '}
        </span>
      );
    });
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSpeechError('Speech recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language === 'telugu' ? 'te-IN' : 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setIsReadingComplete(false);
      setReadingProgress(0);
      setSpeechError('');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = 0; i < event.results.length; i++) {
        const transcriptPiece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPiece + ' ';
        } else {
          interimTranscript += transcriptPiece;
        }
      }

      const fullTranscript = (finalTranscript + interimTranscript).trim();
      setTranscript(fullTranscript);

      if (questionText) {
        const progress = calculateMatchPercentage(fullTranscript, questionText);
        setReadingProgress(progress);
        
        const isComplete = progress >= matchThreshold;
        if (isComplete && !isReadingComplete) {
          setIsReadingComplete(true);
          recognition.stop();
        }
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setSpeechError(t.micPermission);
      } else if (event.error === 'no-speech') {
        console.log('No speech detected');
      } else {
        setSpeechError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const resetReading = () => {
    setTranscript('');
    setReadingProgress(0);
    setIsReadingComplete(false);
    setSpeechError('');
  };

  const handleAnswerSelect = (answer) => {
    if (!isReadingComplete) {
      return; // Prevent answer selection if reading is not complete
    }

    const responseTime = startTime ? Date.now() - startTime : 0;
    
    if (onAnswerSelect) {
      onAnswerSelect(answer, responseTime);
    }

    // Stop any ongoing TTS when answer is selected
    if (tts.isSpeaking) {
      tts.stopSpeaking();
    }
  };

  if (!question) {
    return (
      <div className="question-player">
        <div className="loading">
          <div className="loading-spinner" />
          <p className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' ? 'ప్రశ్న లోడ్ అవుతోంది...' : 'Loading question...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="question-player">
      {/* Question Header */}
      <div className="question-header">
        <div className={`question-number ${language === 'telugu' ? 'telugu-text' : ''}`}>
          <span>{t.questionLabel}</span>
          <span style={{ fontWeight: 800 }}>{questionNumber}/{totalQuestions}</span>
        </div>
      </div>

      {/* TTS Controls */}
      {tts.isSupported && (
        <div className="tts-controls" style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          marginBottom: '1rem',
          padding: '0.75rem',
          backgroundColor: 'var(--background-elevated)',
          borderRadius: '8px',
          border: '1px solid var(--border-medium)'
        }}>
          <button
            onClick={playReadingInstruction}
            disabled={disabled || tts.isSpeaking}
            className={`btn btn-outline ${language === 'telugu' ? 'telugu-text' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <span>🔊</span>
            {tts.isSpeaking ? t.stopSpeaking : t.playInstruction}
          </button>
          
          {tts.isSpeaking && (
            <button
              onClick={tts.stopSpeaking}
              className="btn btn-secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span>⏹️</span>
              Stop
            </button>
          )}

          {tts.isSpeaking && (
            <div style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}>
              <div className="loading-spinner" style={{ width: '12px', height: '12px' }} />
              <span className={language === 'telugu' ? 'telugu-text' : ''}>
                {language === 'telugu' ? 'మాట్లాడుతోంది...' : 'Speaking...'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* TTS Not Supported Message */}
      {!tts.isSupported && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          color: '#ef4444',
          borderRadius: '8px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          <span className={language === 'telugu' ? 'telugu-text' : ''}>
            {t.ttsNotSupported}
          </span>
        </div>
      )}

      {/* Reading Instruction Text */}
      <div style={{
        padding: '1rem',
        backgroundColor: 'var(--primary-subtle)',
        borderRadius: '8px',
        marginBottom: '1.5rem',
        border: '1px solid var(--primary-border)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.5rem'
        }}>
          <span style={{ fontSize: '1.2rem' }}>📢</span>
          <strong className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' ? 'సూచన' : 'Instruction'}
          </strong>
        </div>
        <p className={language === 'telugu' ? 'telugu-text' : ''} style={{
          margin: 0,
          fontSize: language === 'telugu' ? '1rem' : '0.95rem',
          lineHeight: '1.5'
        }}>
          {t.readingInstruction}
        </p>
      </div>

      {/* Question Text with Highlighting */}
      <div style={{
        padding: '1.5rem',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #d1d5db',
        marginBottom: '1.5rem',
        fontSize: language === 'telugu' ? '1.1rem' : '1rem',
        lineHeight: '1.6',
        fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif',
        minHeight: '120px'
      }}>
        {highlightText(questionText, transcript)}
      </div>

      {/* Reading Controls */}
      <div style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          {!isListening && !isReadingComplete && (
            <button
              onClick={() => {
                setTranscript('');
                startListening();
              }}
              style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                fontSize: '0.95rem',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                transition: 'background-color 0.2s ease',
                fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
              {t.startReading}
            </button>
          )}

          {isListening && (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  onClick={stopListening}
                  style={{
                    backgroundColor: '#dc2626',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '6px',
                    fontSize: '0.95rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    transition: 'background-color 0.2s ease',
                    fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#b91c1c'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#dc2626'}
                >
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20" style={{ animation: 'pulse 2s infinite' }}>
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  {t.listening}
                </button>
              </div>
              
              {readingProgress > 0 && (
                <div style={{
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '0.75rem'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                    fontSize: '0.75rem',
                    color: '#64748b'
                  }}>
                    <span style={{ fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif' }}>
                      {t.readingProgress}
                    </span>
                    <span style={{ fontWeight: '600' }}>{readingProgress}%</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '8px',
                    backgroundColor: '#e2e8f0',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${readingProgress}%`,
                      height: '100%',
                      backgroundColor: '#3b82f6',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </div>
              )}
            </div>
          )}

          {isReadingComplete && !isListening && (
            <button
              onClick={() => {
                resetReading();
                startListening();
              }}
              style={{
                backgroundColor: 'white',
                color: '#374151',
                border: '1px solid #d1d5db',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                fontSize: '0.95rem',
                fontWeight: '500',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                transition: 'background-color 0.2s ease',
                fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#f9fafb'}
              onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
            >
              {t.readAgain}
            </button>
          )}
        </div>

        {/* Success Message */}
        {isReadingComplete && (
          <div style={{
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '6px',
            padding: '0.75rem',
            marginTop: '1rem'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}>
              <svg width="20" height="20" fill="#059669" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p style={{
                margin: 0,
                fontSize: '0.875rem',
                color: '#059669',
                fontWeight: '500',
                fontFamily: language === 'telugu' ? 'Noto Sans Telugu, sans-serif' : 'Inter, sans-serif'
              }}>
                {t.readComplete}
              </p>
            </div>
          </div>
        )}

        {/* Error Display */}
        {speechError && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            fontSize: '0.875rem',
            marginTop: '1rem',
            padding: '0.75rem',
            borderRadius: '6px'
          }}>
            {speechError}
          </div>
        )}
      </div>

      {/* Reading Requirement Notice */}
      {!isReadingComplete && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'rgba(251, 191, 36, 0.1)',
          color: '#f59e0b',
          borderRadius: '8px',
          marginTop: '1rem',
          marginBottom: '1rem',
          fontSize: '0.9rem',
          textAlign: 'center'
        }}>
          <span className={language === 'telugu' ? 'telugu-text' : ''}>
            {t.readingRequired}
          </span>
        </div>
      )}

      {/* Answer Options */}
      <AnswerButtons
        language={language}
        selectedAnswer={selectedAnswer}
        onAnswerSelect={handleAnswerSelect}
        disabled={disabled || !isReadingComplete}
        showReadingRequirement={!isReadingComplete}
      />

      {/* Reading Complete Confirmation */}
      {isReadingComplete && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'rgba(74, 222, 128, 0.1)',
          color: '#22c55e',
          borderRadius: '8px',
          marginTop: '1rem',
          fontSize: '0.9rem',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem'
        }}>
          <span>✅</span>
          <span className={language === 'telugu' ? 'telugu-text' : ''}>
            {language === 'telugu' 
              ? 'చదవడం పూర్తయింది! ఇప్పుడు మీ సమాధానం ఎంచుకోండి.' 
              : 'Reading complete! Now please select your answer.'
            }
          </span>
        </div>
      )}
    </div>
  );
};

export default QuestionPlayerNew;