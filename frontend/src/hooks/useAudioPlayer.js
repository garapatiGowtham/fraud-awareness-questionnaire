import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for audio file playback
 * Handles pre-recorded audio files for questions
 */
const useAudioPlayer = (language = 'english') => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  
  const audioRef = useRef(null);
  const currentQuestionId = useRef(null);

  // Check audio support
  useEffect(() => {
    const audio = new Audio();
    const canPlayMp3 = audio.canPlayType('audio/mpeg') !== '';
    setIsSupported(canPlayMp3);
    
    if (!canPlayMp3) {
      setError('MP3 audio playback is not supported in this browser');
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('loadstart', handleLoadStart);
        audioRef.current.removeEventListener('canplay', handleCanPlay);
        audioRef.current.removeEventListener('play', handlePlay);
        audioRef.current.removeEventListener('pause', handlePause);
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current.removeEventListener('error', handleError);
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current = null;
      }
    };
  }, []);

  // Event handlers
  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setError(null);
  }, []);

  const handleCanPlay = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    setIsPaused(false);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(true);
  }, []);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentTime(0);
  }, []);

  const handleError = useCallback((e) => {
    setIsPlaying(false);
    setIsPaused(false);
    setIsLoading(false);
    
    const audio = e.target;
    let errorMessage = 'Audio playback error';
    
    switch (audio.error?.code) {
      case 1: // MEDIA_ERR_ABORTED
        errorMessage = 'Audio playback was aborted';
        break;
      case 2: // MEDIA_ERR_NETWORK
        errorMessage = 'Network error occurred while loading audio';
        break;
      case 3: // MEDIA_ERR_DECODE
        errorMessage = 'Audio file is corrupted or unsupported';
        break;
      case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
        errorMessage = 'Audio file not found or unsupported format';
        break;
      default:
        errorMessage = `Audio error: ${audio.error?.message || 'Unknown error'}`;
    }
    
    setError(errorMessage);
    console.error('Audio Error:', errorMessage, audio.error);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  }, []);

  // Load audio file for a specific question
  const loadAudio = useCallback((questionId) => {
    if (!isSupported) {
      setError('Audio playback is not supported in this browser');
      return Promise.reject(new Error('Audio not supported'));
    }

    if (!questionId) {
      setError('No question ID provided');
      return Promise.reject(new Error('No question ID'));
    }

    return new Promise((resolve, reject) => {
      try {
        // Stop current audio if playing
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }

        // Reset states
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentTime(0);
        setDuration(0);
        setError(null);

        // Create new audio element
        const audio = new Audio();
        audioRef.current = audio;
        currentQuestionId.current = questionId;

        // Set up event listeners
        audio.addEventListener('loadstart', handleLoadStart);
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);
        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);

        // Set audio source
        const audioPath = `/audio/${language}/${questionId}.mp3`;
        audio.src = audioPath;
        audio.preload = 'auto';

        // Load the audio
        audio.load();

        // Resolve when audio can play
        const onCanPlay = () => {
          audio.removeEventListener('canplaythrough', onCanPlay);
          resolve(audio);
        };

        audio.addEventListener('canplaythrough', onCanPlay);

        // Handle load errors
        const onError = (e) => {
          audio.removeEventListener('error', onError);
          reject(new Error(`Failed to load audio: ${audioPath}`));
        };

        audio.addEventListener('error', onError, { once: true });

      } catch (error) {
        setError(error.message);
        reject(error);
      }
    });
  }, [isSupported, language, handleLoadStart, handleCanPlay, handlePlay, handlePause, handleEnded, handleError, handleTimeUpdate, handleLoadedMetadata]);

  // Play audio
  const play = useCallback(async () => {
    if (!audioRef.current) {
      setError('No audio loaded');
      return Promise.reject(new Error('No audio loaded'));
    }

    try {
      setError(null);
      await audioRef.current.play();
    } catch (error) {
      setError(`Playback failed: ${error.message}`);
      throw error;
    }
  }, []);

  // Pause audio
  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  // Stop audio
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  // Resume audio
  const resume = useCallback(async () => {
    if (audioRef.current && isPaused) {
      try {
        await audioRef.current.play();
      } catch (error) {
        setError(`Resume failed: ${error.message}`);
        throw error;
      }
    }
  }, [isPaused]);

  // Play specific question audio
  const playQuestion = useCallback(async (questionId) => {
    try {
      await loadAudio(questionId);
      await play();
    } catch (error) {
      console.error('Error playing question audio:', error);
      throw error;
    }
  }, [loadAudio, play]);

  // Replay current audio
  const replay = useCallback(async () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      try {
        await audioRef.current.play();
      } catch (error) {
        setError(`Replay failed: ${error.message}`);
        throw error;
      }
    } else if (currentQuestionId.current) {
      await playQuestion(currentQuestionId.current);
    }
  }, [playQuestion]);

  // Seek to specific time
  const seekTo = useCallback((time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, Math.min(time, duration));
    }
  }, [duration]);

  // Set volume (0 to 1)
  const setVolume = useCallback((volume) => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume));
    }
  }, []);

  return {
    // State
    isSupported,
    isPlaying,
    isPaused,
    isLoading,
    error,
    duration,
    currentTime,
    
    // Actions
    loadAudio,
    play,
    pause,
    stop,
    resume,
    replay,
    playQuestion,
    seekTo,
    setVolume,
    
    // Utilities
    canPlay: isSupported && !isLoading && !error,
    canPause: isPlaying && !isPaused,
    canResume: isPaused && !isLoading,
    canStop: isPlaying || isPaused,
    progress: duration > 0 ? (currentTime / duration) * 100 : 0,
    currentQuestionId: currentQuestionId.current
  };
};

export default useAudioPlayer;