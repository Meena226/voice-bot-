import { useState, useEffect, useRef } from 'react';
import { Room } from 'livekit-client';

// Backend API URL
const API_URL = 'http://localhost:3001';

function App() {
  // Connection state
  const [roomName, setRoomName] = useState('speech-room');
  const [participantName, setParticipantName] = useState('User-' + Math.floor(Math.random() * 1000));
  const [isConnected, setIsConnected] = useState(false);
  const [room, setRoom] = useState(null);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptions, setTranscriptions] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const recognitionRef = useRef(null);

  /**
   * Connect to LiveKit room
   */
  const connectToRoom = async () => {
    try {
      // Request token from backend
      const response = await fetch(`${API_URL}/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomName, participantName }),
      });

      if (!response.ok) {
        throw new Error('Failed to get token');
      }

      const { token, url } = await response.json();

      // Create LiveKit room instance
      const newRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
      });

      // Set up room event listeners
      newRoom.on('connected', () => {
        console.log('Connected to room');
        setIsConnected(true);
      });

      newRoom.on('disconnected', () => {
        console.log('Disconnected from room');
        setIsConnected(false);
      });

      // Connect to the room
      await newRoom.connect(url, token);
      setRoom(newRoom);

      console.log('Successfully connected to LiveKit room');
    } catch (error) {
      console.error('Error connecting to room:', error);
      alert('Failed to connect to room: ' + error.message);
    }
  };

  /**
   * Disconnect from LiveKit room
   */
  const disconnectFromRoom = async () => {
    if (room) {
      // Stop recording if active
      if (isRecording) {
        stopRecording();
      }
      
      await room.disconnect();
      setRoom(null);
      setIsConnected(false);
      console.log('Disconnected from room');
    }
  };

  /**
   * Start recording audio in chunks
   */
  const startRecording = async () => {
    try {
      // Initialize Web Speech Recognition API
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              // Final result - add to transcriptions
              if (transcript.trim()) {
                const newTranscription = {
                  text: transcript,
                  timestamp: new Date().toLocaleTimeString(),
                };
                setTranscriptions(prev => [...prev, newTranscription]);
                console.log('Transcribed:', transcript);
              }
            } else {
              interimTranscript += transcript;
            }
          }
        };

        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
        };

        // Start speech recognition
        recognitionRef.current.start();
      }

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Create MediaRecorder instance
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Handle audio data availability
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // No longer sending to backend - using Web Speech API instead
        audioChunksRef.current = [];
      };

      // Start recording
      mediaRecorder.start();
      setIsRecording(true);

      // Record in 5-second chunks
      recordingIntervalRef.current = setInterval(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
          audioChunksRef.current = [];
          mediaRecorderRef.current.start();
        }
      }, 5000);

      console.log('Started recording with Web Speech Recognition');
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to start recording: ' + error.message);
    }
  };

  /**
   * Stop recording audio
   */
  const stopRecording = () => {
    // Clear interval
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }

    // Stop Web Speech Recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      
      // Stop all audio tracks
      const tracks = mediaRecorderRef.current.stream.getTracks();
      tracks.forEach(track => track.stop());
    }

    setIsRecording(false);
    console.log('Stopped recording');
  };

  /**
   * Send audio blob to backend for transcription
   */
  const sendAudioForTranscription = async (audioBlob) => {
    try {
      setIsProcessing(true);

      // Create FormData to send audio file
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      // Send to backend transcription endpoint
      const response = await fetch(`${API_URL}/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Transcription failed');
      }

      const data = await response.json();

      if (data.text && data.text.trim()) {
        // Add transcription to list
        const newTranscription = {
          text: data.text,
          timestamp: new Date().toLocaleTimeString(),
        };

        setTranscriptions(prev => [...prev, newTranscription]);

        // Speak the transcribed text using browser TTS
        speakText(data.text);

        console.log('Transcription received:', data.text);
      }
    } catch (error) {
      console.error('Error sending audio for transcription:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Use browser's Web Speech API to speak text (Text-to-Speech)
   */
  const speakText = (text) => {
    // Check if browser supports SpeechSynthesis
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      // Create speech utterance
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Get available voices and select the first one (or English voice if available)
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Try to find an English voice, otherwise use the first available
        const englishVoice = voices.find(voice => voice.lang.includes('en'));
        utterance.voice = englishVoice || voices[0];
      }

      // Configure speech parameters
      utterance.rate = 1.0;      // Speech rate (0.1 to 10)
      utterance.pitch = 1.0;     // Speech pitch (0 to 2)
      utterance.volume = 1.0;    // Volume (0 to 1)
      utterance.lang = 'en-US';  // Language

      // Handle errors
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        alert('Error playing audio: ' + event.error);
      };

      utterance.onstart = () => {
        console.log('🔊 Speaking started:', text);
      };

      utterance.onend = () => {
        console.log('✓ Speaking finished');
      };

      // Speak the text
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Browser does not support Text-to-Speech');
      alert('Your browser does not support Text-to-Speech. Please use Chrome, Edge, or Safari.');
    }
  };

  /**
   * Cleanup on component unmount
   */
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopRecording();
      }
      if (room) {
        room.disconnect();
      }
    };
  }, []);

  return (
    <div className="app">
      <div className="header">
        <div className="header-content">
          <h1>🎙️ Voice Transcription Studio</h1>
          <p>Real-time AI-powered speech recognition & text-to-speech conversion</p>
        </div>
      </div>

      {/* Connection Section */}
      <div className="connection-section">
        {!isConnected ? (
          <div className="connection-form">
            <div className="form-title">Start a New Session</div>
            <div className="input-group">
              <label>Session ID</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g., meeting-room-01"
              />
            </div>
            <div className="input-group">
              <label>Display Name</label>
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="e.g., John Doe"
              />
            </div>
            <button className="btn btn-primary btn-lg" onClick={connectToRoom}>
              ▶ Start Session
            </button>
          </div>
        ) : (
          <div className="session-active">
            <div className="status status-connected">
              ✓ Connected to <strong>{roomName}</strong> as <strong>{participantName}</strong>
            </div>
            <button className="btn btn-danger" onClick={disconnectFromRoom}>
              End Session
            </button>
          </div>
        )}
      </div>

      {/* Recording Section - Only show when connected */}
      {isConnected && (
        <div className="recording-section">
          <div className="recording-header">
            <h2>Session Active</h2>
            <p>Record your voice and watch it transcribe in real-time</p>
          </div>

          <div className="recording-controls">
            {!isRecording ? (
              <button className="btn btn-success btn-lg" onClick={startRecording}>
                ● Start Recording
              </button>
            ) : (
              <button className="btn btn-danger btn-lg" onClick={stopRecording}>
                ⏹ Stop Recording
              </button>
            )}
          </div>

          {/* Recording Indicator */}
          {isRecording && (
            <div className="recording-indicator">
              <div className="recording-dot"></div>
              <span>🎙️ Listening... Recording in progress</span>
            </div>
          )}

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="loading">⏳ Processing audio...</div>
          )}

          {/* Transcriptions Section */}
          <div className="transcription-section">
            <div className="transcription-header">
              <h2>📝 Transcription History</h2>
              <span className="count">{transcriptions.length} item(s)</span>
            </div>
            <div className="transcription-box">
              {transcriptions.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎤</div>
                  <div>No transcriptions yet</div>
                  <div className="empty-hint">Click "Start Recording" to begin capturing your voice</div>
                </div>
              ) : (
                transcriptions.map((item, index) => (
                  <div key={index} className="transcription-item">
                    <div className="transcription-content">
                      <div className="transcription-text">{item.text}</div>
                      <div className="transcription-time">⏰ {item.timestamp}</div>
                    </div>
                    <div className="transcription-actions">
                      <button 
                        className="btn-speak" 
                        onClick={() => speakText(item.text)}
                        title="Read out loud"
                      >
                        🔊
                      </button>
                      <button 
                        className="btn-delete" 
                        onClick={() => setTranscriptions(transcriptions.filter((_, i) => i !== index))}
                        title="Delete this transcription"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Text-to-Speech Section */}
          <div className="tts-section">
            <div className="tts-header">
              <h2>🔊 Text to Speech</h2>
              <p>Type any text and convert it to audio</p>
            </div>
            <div className="tts-input-group">
              <textarea
                id="tts-text"
                placeholder="Enter text here... e.g., Hello, this is a test message"
                className="tts-textarea"
              />
              <div className="tts-button-group">
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    const text = document.getElementById('tts-text').value;
                    if (text.trim()) {
                      speakText(text);
                    } else {
                      alert('Please enter some text first');
                    }
                  }}
                >
                  🔊 Read Text Aloud
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    document.getElementById('tts-text').value = '';
                    document.getElementById('tts-text').focus();
                  }}
                >
                  🗑️ Clear Text
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
