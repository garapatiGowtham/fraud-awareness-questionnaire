    import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, RotateCcw, Volume2, VolumeX, Loader } from 'lucide-react';
import useAudioPlayer from '../hooks/useAudioPlayer';
import AnswerButtons from './AnswerButtons';

const QuestionPlayer = ({
  question,
  questionNumber,
  totalQuestions,
  language,
  selectedAnswer,
  onAnswerSelect,
  autoPlay = true,
  disabled = false
}) => {
  const [startTime, setStartTime] = useState(null);
  const audioPlayer = useAudioPlayer(language);

  const texts = {
    telugu: {
      questionLabel: 'ప్రశ్న',
      playAudio: 'ప్రశ్నను వినండి',
      pauseAudio: 'ఆపండి',
      stopAudio: 'ఆపివేయండి',
      replayAudio: 'మళ్లీ వినండి',
      audioError: 'ఆడియో ఫైల్ లోడ్ కాలేదు',
      audioLoading: 'ఆడియో లోడ్ అవుతోంది...',
      audioNotSupported: 'మీ బ్రౌజర్ ఆడియో ప్లేబ్యాక్ ను సపోర్ట్ చేయదు',
      questionText: 'ప్రశ్న టెక్స్ట్',
      audioGuide: 'ఆడియో గైడ్ అందుబాటులో ఉంది. దయచేసి వినండి మరియు సమాధానం ఇవ్వండి.'
    },
    english: {
      questionLabel: 'Question',
      playAudio: 'Play question audio',
      pauseAudio: 'Pause audio',
      stopAudio: 'Stop audio',
      replayAudio: 'Replay question',
      audioError: 'Failed to load audio file',
      audioLoading: 'Loading audio...',
      audioNotSupported: 'Audio playback is not supported in your browser',
      questionText: 'Question text',
      audioGuide: 'Audio guide available. Please listen and answer.'
    }
  };

  const t = texts[language] || texts.english;

  // Get question text based on language
  const questionText = question?.text?.[language] || question?.text?.english || '';

  // Track when question is displayed (for response time calculation)
  useEffect(() => {
    setStartTime(Date.now());
  }, [question?.id]);

  // Auto-play question when it changes
  useEffect(() => {
    if (autoPlay && question?.id && audioPlayer.isSupported && !disabled) {
      // Stop any ongoing audio first
      if (audioPlayer.isPlaying || audioPlayer.isPaused) {
        audioPlayer.stop();
      }
      
      const timer = setTimeout(() => {
        // Only start if not already playing and component is still mounted
        if (!audioPlayer.isPlaying && question?.id) {
          handlePlayAudio();
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        // Stop audio when component unmounts or question changes
        if (audioPlayer.isPlaying || audioPlayer.isPaused) {
          audioPlayer.stop();
        }
      };
    }
  }, [question?.id, autoPlay, audioPlayer.isSupported, disabled]);

  const handlePlayAudio = async () => {
    if (!question?.id) return;

    try {
      await audioPlayer.playQuestion(question.id);
    } catch (error) {
      console.error('Audio Play Error:', error);
    }
  };

  const handleReplayAudio = async () => {
    if (!question?.id) return;

    try {
      await audioPlayer.replay();
    } catch (error) {
      console.error('Audio Replay Error:', error);
    }
  };

  const handleAnswerSelect = (answer) => {
    const responseTime = startTime ? Date.now() - startTime : 0;
    
    if (onAnswerSelect) {
      onAnswerSelect(answer, responseTime);
    }

    // Stop any ongoing audio when answer is selected
    if (audioPlayer.isPlaying) {
      audioPlayer.stop();
    }
  };

  if (!question) {
    return (
      <div className="question-player">
        <div className="loading">
          <div className="loading-spinner" />
          <p>{language === 'telugu' ? 'ప్రశ్న లోడ్ అవుతోంది...' : 'Loading question...'}</p>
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

      {/* Audio Guide Text */}
      {audioPlayer.isSupported && (
        <div className={`audio-guide-text ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {t.audioGuide}
        </div>
      )}
      
      {/* Audio Controls */}
      {audioPlayer.isSupported && (
        <div className="audio-controls">
          {audioPlayer.isLoading && (
            <button
              className="audio-btn loading-btn"
              disabled={true}
              title={t.audioLoading}
              aria-label={t.audioLoading}
            >
              <Loader size={20} className="spinning" />
            </button>
          )}

          {!audioPlayer.isPlaying && !audioPlayer.isPaused && !audioPlayer.isLoading && (
            <button
              className="audio-btn play-btn"
              onClick={handlePlayAudio}
              disabled={disabled || !question?.id}
              title={t.playAudio}
              aria-label={t.playAudio}
            >
              <Play size={20} />
            </button>
          )}

          {audioPlayer.isPlaying && !audioPlayer.isPaused && (
            <button
              className="audio-btn pause-btn"
              onClick={audioPlayer.pause}
              disabled={disabled}
              title={t.pauseAudio}
              aria-label={t.pauseAudio}
            >
              <Pause size={20} />
            </button>
          )}

          {audioPlayer.isPaused && (
            <button
              className="audio-btn resume-btn"
              onClick={audioPlayer.resume}
              disabled={disabled}
              title={t.playAudio}
              aria-label={t.playAudio}
            >
              <Play size={20} />
            </button>
          )}

          {(audioPlayer.isPlaying || audioPlayer.isPaused) && (
            <button
              className="audio-btn stop-btn"
              onClick={audioPlayer.stop}
              disabled={disabled}
              title={t.stopAudio}
              aria-label={t.stopAudio}
            >
              <Square size={20} />
            </button>
          )}

          <button
            className="audio-btn replay-btn"
            onClick={handleReplayAudio}
            disabled={disabled || !question?.id || audioPlayer.isLoading}
            title={t.replayAudio}
            aria-label={t.replayAudio}
          >
            <RotateCcw size={20} />
          </button>

          {/* Audio Status Indicator */}
          <div className="audio-status">
            {audioPlayer.isPlaying ? (
              <Volume2 size={16} className="audio-playing" />
            ) : audioPlayer.isLoading ? (
              <Loader size={16} className="audio-loading spinning" />
            ) : (
              <VolumeX size={16} className="audio-stopped" />
            )}
          </div>
        </div>
      )}

      {/* Audio Error Display */}
      {audioPlayer.error && (
        <div className="error-container">
          <p>{t.audioError}: {audioPlayer.error}</p>
        </div>
      )}

      {/* Question Text */}
      <div className="question-content">
        <div 
          className={`question-text ${language === 'telugu' ? 'telugu-text' : ''}`}
          role="main"
          aria-label={t.questionText}
        >
          {questionText}
        </div>
      </div>

      {/* Answer Options */}
      <AnswerButtons
        language={language}
        selectedAnswer={selectedAnswer}
        onAnswerSelect={handleAnswerSelect}
        disabled={disabled || audioPlayer.isPlaying}
        isAudioPlaying={audioPlayer.isPlaying}
      />

      {/* Audio Status Text */}
      {audioPlayer.isSupported && audioPlayer.isPlaying && (
        <div className={`audio-status-text ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {language === 'telugu' ? 'ప్రశ్న వినిపిస్తోంది...' : 'Playing question audio...'}
        </div>
      )}

      {audioPlayer.isSupported && audioPlayer.isLoading && (
        <div className={`audio-status-text ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {t.audioLoading}
        </div>
      )}

      {!audioPlayer.isSupported && (
        <div className={`audio-not-supported ${language === 'telugu' ? 'telugu-text' : ''}`}>
          {t.audioNotSupported}
        </div>
      )}
    </div>
  );
};

export default QuestionPlayer;