import { useState, useRef, useEffect, useCallback } from 'react';

export const useSpeechRecognition = ({ onFinalTranscript, onError } = {}) => {
  const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'listening' | 'processing' | 'stopped' | 'error'
  const [interimText, setInterimText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');

  const recognitionRef = useRef(null);
  const sessionIdRef = useRef(0);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const userStoppedRef = useRef(false);

  const isSupported = typeof window !== 'undefined' && Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );

  // Clean up recognition instance
  const cleanupRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch (e) {
        // Ignore abort errors on stale instances
      }
      recognitionRef.current = null;
    }
    isListeningRef.current = false;
  }, []);

  // Stop listening
  const stopListening = useCallback(() => {
    userStoppedRef.current = true;
    if (recognitionRef.current && isListeningRef.current) {
      try {
        setStatus('processing');
        recognitionRef.current.stop();
      } catch (e) {
        cleanupRecognition();
        setStatus('stopped');
      }
    } else {
      setStatus('stopped');
    }
    setInterimText('');
  }, [cleanupRecognition]);

  // Cancel recording and discard
  const cancelListening = useCallback(() => {
    userStoppedRef.current = true;
    cleanupRecognition();
    finalTranscriptRef.current = '';
    setInterimText('');
    setStatus('idle');
  }, [cleanupRecognition]);

  // Start listening
  const startListening = useCallback(
    ({ language = selectedLanguage, onStart } = {}) => {
      if (!isSupported) {
        const err = 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.';
        setErrorMessage(err);
        setStatus('error');
        onError && onError(err);
        return;
      }

      // If already listening, stop previous session first
      cleanupRecognition();

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      sessionIdRef.current += 1;
      const currentSessionId = sessionIdRef.current;
      userStoppedRef.current = false;
      finalTranscriptRef.current = '';
      setInterimText('');
      setErrorMessage('');
      setStatus('requesting');

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = language || 'en-US';

      recognition.onstart = () => {
        if (sessionIdRef.current !== currentSessionId) return;
        isListeningRef.current = true;
        setStatus('listening');
        onStart && onStart();
      };

      recognition.onresult = (event) => {
        if (sessionIdRef.current !== currentSessionId) return;

        let sessionInterim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript || '';

          if (result.isFinal) {
            // Commit final recognized words exactly once
            const cleanFinal = transcript.trim();
            if (cleanFinal) {
              if (finalTranscriptRef.current) {
                finalTranscriptRef.current += ' ' + cleanFinal;
              } else {
                finalTranscriptRef.current = cleanFinal;
              }
            }
          } else {
            sessionInterim += transcript;
          }
        }

        setInterimText(sessionInterim);

        // Notify callback of incremental verified transcript
        if (onFinalTranscript) {
          onFinalTranscript({
            final: finalTranscriptRef.current,
            interim: sessionInterim,
          });
        }
      };

      recognition.onerror = (event) => {
        if (sessionIdRef.current !== currentSessionId) return;

        console.warn('Speech recognition error:', event.error);
        let readableError = 'Voice recognition error occurred.';

        switch (event.error) {
          case 'not-allowed':
          case 'permission-denied':
            readableError = 'Microphone permission denied. Please allow microphone access in your browser.';
            break;
          case 'no-speech':
            readableError = 'No speech detected. Please speak into your microphone.';
            break;
          case 'network':
            readableError = 'Network error during speech recognition.';
            break;
          case 'audio-capture':
            readableError = 'Microphone hardware unavailable or disconnected.';
            break;
          case 'aborted':
            // If user explicitly stopped, not an error
            if (userStoppedRef.current) return;
            readableError = 'Speech recognition was stopped.';
            break;
          default:
            readableError = `Speech recognition error: ${event.error}`;
        }

        setErrorMessage(readableError);
        setStatus('error');
        onError && onError(readableError);
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== currentSessionId) return;

        isListeningRef.current = false;
        setInterimText('');
        setStatus('stopped');

        // Deliver final accumulated transcript on end
        if (onFinalTranscript && finalTranscriptRef.current) {
          onFinalTranscript({
            final: finalTranscriptRef.current,
            interim: '',
            isEnd: true,
          });
        }
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setErrorMessage('Failed to initialize microphone.');
        setStatus('error');
        onError && onError('Failed to initialize microphone.');
      }
    },
    [isSupported, selectedLanguage, cleanupRecognition, onFinalTranscript, onError]
  );

  // Toggle listening
  const toggleListening = useCallback(
    (options) => {
      if (isListeningRef.current || status === 'listening' || status === 'requesting') {
        stopListening();
      } else {
        startListening(options);
      }
    },
    [status, startListening, stopListening]
  );

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      cleanupRecognition();
    };
  }, [cleanupRecognition]);

  return {
    isSupported,
    status,
    isListening: status === 'listening',
    interimText,
    finalTranscript: finalTranscriptRef.current,
    errorMessage,
    selectedLanguage,
    setSelectedLanguage,
    startListening,
    stopListening,
    cancelListening,
    toggleListening,
  };
};

