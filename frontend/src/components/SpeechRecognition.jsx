import React, { useState, useEffect, useRef } from 'react';

const SpeechRecognitionComponent = ({ questionText, language, onReadingComplete }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [readingProgress, setReadingProgress] = useState(0);
  const [isReadingComplete, setIsReadingComplete] = useState(false);
  const [error, setError] = useState('');
  
  const recognitionRef = useRef(null);
  const matchThreshold = 80; // 80% match required for completion

  // Reset state when question changes
  useEffect(() => {
    setShouldRestart(false);
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    setTranscript('');
    setReadingProgress(0);
    setIsReadingComplete(false);
    setError('');
    setIsListening(false);
    onReadingComplete(false);
    
    // Stop any ongoing recognition
    if (recognitionRef.current && recognitionRef.current.continuous) {
      recognitionRef.current.stop();
    }
  }, [questionText, onReadingComplete]);

  useEffect(() => {
    // Check for speech recognition support
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = language === 'telugu' ? 'te-IN' : 'en-US';
    recognitionRef.current.maxAlternatives = 1;
    
    // More aggressive settings to keep listening
    try {
      // These properties may not be available in all browsers
      if ('speechTimeout' in recognitionRef.current) {
        recognitionRef.current.speechTimeout = 15000; // 15 seconds
      }
      if ('speechTimeoutBuffer' in recognitionRef.current) {
        recognitionRef.current.speechTimeoutBuffer = 5000; // 5 seconds buffer
      }
    } catch (e) {
      console.log('Advanced speech recognition settings not available');
    }

    recognitionRef.current.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      let hasSpeech = false;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptText = event.results[i][0].transcript.trim();
        if (transcriptText.length > 0) {
          hasSpeech = true;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptText + ' ';
          } else {
            interimTranscript += transcriptText;
          }
        }
      }

      if (hasSpeech) {
        setLastSpeechTime(Date.now());
        setIsActivelySpeaking(true);
      }

      const fullTranscript = (finalTranscript + interimTranscript).trim();
      setTranscript(fullTranscript);
      
      // Calculate reading progress with both final and interim text
      const progress = calculateReadingProgress(fullTranscript, questionText);
      setReadingProgress(progress);
      
      console.log(`Reading progress: ${progress}% (threshold: ${matchThreshold}%)`);

      // Check if reading is complete
      if (progress >= matchThreshold && !isReadingComplete) {
        console.log('Reading threshold reached, marking as complete');
        setIsReadingComplete(true);
        onReadingComplete(true);
        stopListening();
      }
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      
      // Handle different types of errors
      if (event.error === 'network') {
        // Network error - try to restart automatically
        console.log('Network error detected, attempting restart...');
        if (shouldRestart && !isReadingComplete) {
          setTimeout(() => {
            if (shouldRestart && !isReadingComplete) {
              try {
                recognitionRef.current.start();
                setIsListening(true);
              } catch (restartError) {
                setError('Network connection lost. Please try again.');
                setShouldRestart(false);
              }
            }
          }, 1000);
        }
      } else if (event.error === 'not-allowed') {
        setError(texts.micPermission);
        setShouldRestart(false);
      } else if (event.error === 'no-speech') {
        // No speech detected - this is normal, just continue listening
        console.log('No speech detected, continuing to listen...');
        // Don't set error for no-speech, it's expected during pauses
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      console.log('Speech recognition ended, shouldRestart:', shouldRestart, 'isComplete:', isReadingComplete);
      setIsListening(false);
      setIsActivelySpeaking(false);
      
      // Auto-restart if we should continue listening and reading is not complete
      if (shouldRestart && !isReadingComplete) {
        // Immediate restart for better continuity
        restartTimeoutRef.current = setTimeout(() => {
          if (recognitionRef.current && shouldRestart && !isReadingComplete) {
            let attemptCount = 0;
            const maxAttempts = 3;
            
            const attemptRestart = () => {
              try {
                console.log(`Auto-restarting speech recognition (attempt ${attemptCount + 1})...`);
                recognitionRef.current.start();
                setIsListening(true);
              } catch (error) {
                console.error('Error restarting recognition:', error);
                attemptCount++;
                
                if (error.name === 'InvalidStateError' && error.message.includes('already started')) {
                  // Recognition is already running, just update state
                  setIsListening(true);
                } else if (attemptCount < maxAttempts) {
                  // Try again with exponential backoff
                  setTimeout(attemptRestart, 100 * Math.pow(2, attemptCount));
                } else {
                  console.error('Failed to restart after multiple attempts');
                  setShouldRestart(false);
                  setError('Speech recognition stopped unexpectedly. Please click "Start Reading" again.');
                }
              }
            };
            
            attemptRestart();
          }
        }, 50); // Very short delay for immediate restart
      }
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
      if (keepAliveRef.current) {
        clearInterval(keepAliveRef.current);
      }
      if (speechCheckRef.current) {
        clearInterval(speechCheckRef.current);
      }
    };
  }, [language, questionText, isReadingComplete, onReadingComplete, shouldRestart]);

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

  const calculateReadingProgress = (spokenText, targetText) => {
    const spokenWords = normalizeText(spokenText);
    const questionWords = normalizeText(targetText);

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
      return <span style={{ color: 'var(--text-primary)' }}>{text}</span>;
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
            color: isHighlighted ? '#ffffff' : 'var(--text-primary)',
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

  const startListening = async () => {
    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      
      if (recognitionRef.current && !isListening) {
        setTranscript('');
        setReadingProgress(0);
        setIsReadingComplete(false);
        setError('');
        setShouldRestart(true);
        
        // Start keep-alive mechanism and speech monitoring
        keepAliveRef.current = setInterval(() => {
          if (shouldRestart && !isReadingComplete) {
            console.log('Keep-alive: Speech recognition still active');
          }
        }, 3000); // Check every 3 seconds
        
        // Monitor speech activity and restart if needed
        speechCheckRef.current = setInterval(() => {
          if (shouldRestart && !isReadingComplete) {
            const timeSinceLastSpeech = Date.now() - lastSpeechTime;
            
            // If no speech detected for 2 seconds but we're supposed to be listening
            if (timeSinceLastSpeech > 2000 && isActivelySpeaking) {
              setIsActivelySpeaking(false);
            }
            
            // If recognition seems to have stopped unexpectedly, restart it
            if (!isListening && shouldRestart && !isReadingComplete) {
              console.log('Speech recognition appears to have stopped, restarting...');
              try {
                recognitionRef.current.start();
                setIsListening(true);
              } catch (error) {
                console.log('Restart attempt failed:', error.message);
              }
            }
          }
        }, 1000); // Check every second
        
        recognitionRef.current.start();
      }
    } catch (err) {
      console.error('Microphone permission denied:', err);
      setError(texts.micPermission);
      setHasPermission(false);
    }
  };

  const stopListening = () => {
    setShouldRestart(false);
    setIsActivelySpeaking(false);
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current);
    }
    if (speechCheckRef.current) {
      clearInterval(speechCheckRef.current);
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const resetReading = () => {
    setShouldRestart(false);
    setIsActivelySpeaking(false);
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current);
    }
    if (speechCheckRef.current) {
      clearInterval(speechCheckRef.current);
    }
    setTranscript('');
    setReadingProgress(0);
    setIsReadingComplete(false);
    setError('');
    setLastSpeechTime(Date.now());
    onReadingComplete(false);
  };

  const t = {
    telugu: {
      startReading: 'చదవడం ప్రారంభించండి',
      stopReading: 'చదవడం ఆపండి',
      readAgain: 'మళ్లీ చదవండి',
      listening: 'వింటోంది...',
      readingProgress: 'చదివే పురోగతి',
      readComplete: 'చదవడం ధృవీకరించబడింది! మీరు ఇప్పుడు సమాధానం ఇవ్వగలరు.',
      micPermission: 'కొనసాగించడానికి దయచేసి మైక్రోఫోన్ యాక్సెస్‌ను అనుమతించండి.'
    },
    english: {
      startReading: 'Start Reading',
      stopReading: 'Stop Reading',
      readAgain: 'Read Again',
      listening: 'Listening...',
      readingProgress: 'Reading Progress',
      readComplete: 'Reading verified! You can now answer.',
      micPermission: 'Please allow microphone access to continue.'
    }
  };

  const texts = t[language] || t.english;

  return (
    <div className="speech-recognition-component">
      {/* Question Text with Highlighting */}
      <div style={{
        padding: '1.5rem',
        backgroundColor: 'var(--background-elevated)',
        borderRadius: '8px',
        border: '1px solid var(--border-medium)',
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
              {texts.startReading}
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
                  {texts.listening}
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
                      {texts.readingProgress}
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
                setIsReadingComplete(false);
                setTranscript('');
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
              {texts.readAgain}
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
                {texts.readComplete}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          fontSize: '0.875rem',
          marginTop: '1rem',
          padding: '0.75rem',
          borderRadius: '6px'
        }}>
          {error}
        </div>
      )}

      {/* Transcript Display (for debugging) */}
      {transcript && process.env.NODE_ENV === 'development' && (
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem',
          backgroundColor: '#f8fafc',
          borderRadius: '6px',
          fontSize: '0.75rem',
          color: '#64748b',
          border: '1px solid #e2e8f0'
        }}>
          <strong>Debug - Transcript:</strong> {transcript}
        </div>
      )}
    </div>
  );
};

export default SpeechRecognitionComponent;