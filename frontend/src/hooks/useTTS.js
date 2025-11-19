import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for Text-to-Speech functionality
 * Supports Telugu and English with proper language settings
 */
const useTTS = (language = 'english') => {
  const [isSupported, setIsSupported] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [error, setError] = useState(null);
  
  const utteranceRef = useRef(null);
  const timeoutRef = useRef(null);

  // Language configuration
  const languageConfig = {
    telugu: {
      lang: 'te-IN',
      fallbacks: ['te', 'hi-IN', 'en-IN'],
      rate: 0.8,
      pitch: 1.0,
      volume: 1.0
    },
    english: {
      lang: 'en-IN',
      fallbacks: ['en-US', 'en-GB', 'en'],
      rate: 0.9,
      pitch: 1.0,
      volume: 1.0
    }
  };

  // Check for TTS support and load voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setIsSupported(true);
      loadVoices();
      
      // Listen for voice changes (some browsers load voices asynchronously)
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
    } else {
      setIsSupported(false);
      setError('Text-to-speech is not supported in this browser');
    }

    return () => {
      // Cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      stopSpeaking();
    };
  }, []);

  // Update selected voice when language changes
  useEffect(() => {
    if (voices.length > 0) {
      selectVoiceForLanguage(language);
    }
  }, [language, voices]);

  // Load available voices
  const loadVoices = useCallback(() => {
    const availableVoices = speechSynthesis.getVoices();
    setVoices(availableVoices);
    
    if (availableVoices.length > 0) {
      selectVoiceForLanguage(language);
    }
  }, [language]);

  // Select appropriate voice for language
  const selectVoiceForLanguage = useCallback((lang) => {
    const config = languageConfig[lang];
    if (!config || voices.length === 0) return;

    // Try to find voice for primary language
    let voice = voices.find(v => 
      v.lang.toLowerCase().startsWith(config.lang.toLowerCase())
    );

    // If not found, try fallback languages
    if (!voice) {
      for (const fallback of config.fallbacks) {
        voice = voices.find(v => 
          v.lang.toLowerCase().startsWith(fallback.toLowerCase())
        );
        if (voice) break;
      }
    }

    // If still not found, use default voice
    if (!voice && voices.length > 0) {
      voice = voices[0];
    }

    setSelectedVoice(voice);
  }, [voices, languageConfig]);

  // Speak text
  const speak = useCallback((text, options = {}) => {
    if (!isSupported) {
      setError('Text-to-speech is not supported');
      return Promise.reject(new Error('TTS not supported'));
    }

    if (!text || text.trim() === '') {
      setError('No text provided');
      return Promise.reject(new Error('No text provided'));
    }

    return new Promise((resolve, reject) => {
      try {
        // Cancel any ongoing speech and clear timeout
        speechSynthesis.cancel();
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        
        // Reset states immediately to prevent race conditions
        setIsPlaying(false);
        setIsPaused(false);
        setError(null);
        
        // Small delay to ensure speechSynthesis.cancel() completes
        setTimeout(() => {
          try {
            // Create new utterance
            const utterance = new SpeechSynthesisUtterance(text.trim());
            utteranceRef.current = utterance;

            // Get language configuration
            const config = languageConfig[language];
            
            // Set utterance properties
            utterance.lang = config.lang;
            utterance.rate = options.rate || config.rate;
            utterance.pitch = options.pitch || config.pitch;
            utterance.volume = options.volume || config.volume;
            
            if (selectedVoice) {
              utterance.voice = selectedVoice;
            }

            // Event handlers
            utterance.onstart = () => {
              setIsPlaying(true);
              setIsPaused(false);
              setError(null);
            };

            utterance.onend = () => {
              setIsPlaying(false);
              setIsPaused(false);
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
              }
              resolve();
            };

            utterance.onerror = (event) => {
              setIsPlaying(false);
              setIsPaused(false);
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
              }
              const errorMessage = `Speech synthesis error: ${event.error}`;
              setError(errorMessage);
              reject(new Error(errorMessage));
            };

            utterance.onpause = () => {
              setIsPaused(true);
            };

            utterance.onresume = () => {
              setIsPaused(false);
            };

            // Start speaking
            speechSynthesis.speak(utterance);

            // Fallback timeout (some browsers may not fire onend)
            timeoutRef.current = setTimeout(() => {
              speechSynthesis.cancel();
              setIsPlaying(false);
              setIsPaused(false);
              resolve();
            }, text.length * 100 + 5000); // Rough estimate based on text length

          } catch (innerError) {
            setError(innerError.message);
            reject(innerError);
          }
        }, 100); // 100ms delay to ensure cleanup completes

      } catch (error) {
        setError(error.message);
        reject(error);
      }
    });
  }, [isSupported, language, selectedVoice, languageConfig]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    try {
      speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setError(null);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      
      if (utteranceRef.current) {
        utteranceRef.current = null;
      }
    } catch (error) {
      console.error('Error stopping speech:', error);
    }
  }, []);

  // Pause speaking
  const pauseSpeaking = useCallback(() => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  // Resume speaking
  const resumeSpeaking = useCallback(() => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  // Toggle play/pause
  const toggleSpeaking = useCallback(() => {
    if (isPlaying && !isPaused) {
      pauseSpeaking();
    } else if (isPaused) {
      resumeSpeaking();
    }
  }, [isPlaying, isPaused, pauseSpeaking, resumeSpeaking]);

  // Get available voices for current language
  const getVoicesForLanguage = useCallback((lang) => {
    const config = languageConfig[lang];
    if (!config) return [];
    
    return voices.filter(voice => {
      const voiceLang = voice.lang.toLowerCase();
      return config.fallbacks.some(fallback => 
        voiceLang.startsWith(fallback.toLowerCase())
      );
    });
  }, [voices, languageConfig]);

  // Test TTS with sample text
  const testTTS = useCallback(() => {
    const testTexts = {
      telugu: 'ఇది ఒక పరీక్ష వాక్యం',
      english: 'This is a test sentence'
    };
    
    return speak(testTexts[language] || testTexts.english);
  }, [language, speak]);

  return {
    // State
    isSupported,
    isPlaying,
    isPaused,
    voices,
    selectedVoice,
    error,
    
    // Actions
    speak,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    toggleSpeaking,
    testTTS,
    
    // Utilities
    getVoicesForLanguage,
    setSelectedVoice: (voice) => {
      if (voices.includes(voice)) {
        setSelectedVoice(voice);
      }
    },
    
    // Status
    canSpeak: isSupported && !isPlaying,
    canPause: isSupported && isPlaying && !isPaused,
    canResume: isSupported && isPaused,
    canStop: isSupported && (isPlaying || isPaused)
  };
};

export default useTTS;