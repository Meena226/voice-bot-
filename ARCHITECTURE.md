# Architecture & Data Flow Diagram

Complete technical architecture of the Speech-to-Text application.

## 🎯 High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                          USER                                     │
│                     (Web Browser)                                 │
└────────────────────────┬─────────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────────────┐
│                   FRONTEND LAYER                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  React Application (http://localhost:3000)              │     │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │     │
│  │  │ UI Layer     │  │ Audio Layer  │  │ Network Layer│ │     │
│  │  │ - App.jsx    │  │ MediaRecorder│  │ LiveKit SDK  │ │     │
│  │  │ - index.css  │  │ SpeechSynth  │  │ Fetch API    │ │     │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │     │
│  └────────────────────────────────────────────────────────┘     │
└────────────────────────┬─────────────────────────────────────────┘
                         │
        HTTP/WebSocket   │   WebRTC
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                │                ▼
┌──────────────────┐    │    ┌──────────────────┐
│ BACKEND LAYER    │    │    │ LIVEKIT SERVER   │
│  (Port 3001)     │    │    │   (Port 7880)    │
│  ┌────────────┐  │    │    │  ┌────────────┐  │
│  │ Express.js │  │    │    │  │ WebRTC Hub │  │
│  │  Server    │  │    │    │  │ Signaling  │  │
│  └──────┬─────┘  │    │    │  └────────────┘  │
│         │        │    │    └──────────────────┘
│    ┌────┴────┐   │    │
│    │ Routes  │   │    │
│    │/token   │   │    │
│    │/transcr │   │    │
│    └────┬────┘   │    │
│         │        │    │
│  ┌──────▼──────┐ │    │
│  │ Processing  │ │    │
│  │  Layer      │ │    │
│  └──────┬──────┘ │    │
└─────────┼────────┘    │
          │             │
    ┌─────┴─────┐      │
    │           │      │
    ▼           ▼      │
┌──────────┐ ┌──────────────┐
│ FFmpeg   │ │ Whisper.cpp  │
│ Audio    │ │ Local STT    │
│ Convert  │ │ Model (~150MB)│
└──────────┘ └──────────────┘
```

---

## 🔄 Complete Data Flow

### 1. Connection Phase

```
User Opens Browser
        │
        ▼
React App Loads
        │
        ▼
User Enters Room Info
  - Room Name
  - Participant Name
        │
        ▼
Frontend: connectToRoom()
        │
        ├─→ POST /token (Backend)
        │         │
        │         ▼
        │   Generate JWT Token
        │   (LiveKit SDK)
        │         │
        │         ▼
        │   Return {token, url}
        │         │
        ├─────────┘
        │
        ▼
Connect to LiveKit Room
  room.connect(url, token)
        │
        ▼
Connected ✓
Room Status: Active
```

### 2. Recording & Transcription Phase

```
User Clicks "Start Recording"
        │
        ▼
Request Microphone Access
  navigator.mediaDevices.getUserMedia()
        │
        ▼
Permission Granted ✓
        │
        ▼
Create MediaRecorder
  - Format: WebM
  - Chunk Size: 5 seconds
        │
        ▼
Start Recording
mediaRecorder.start()
        │
        ▼
┌───────────────────────┐
│  Every 5 Seconds:     │
│  ┌─────────────────┐  │
│  │ Capture Chunk   │  │
│  │ (Audio Blob)    │  │
│  └────────┬────────┘  │
│           │           │
│           ▼           │
│  ┌─────────────────┐  │
│  │ Create FormData │  │
│  │ audio: blob     │  │
│  └────────┬────────┘  │
│           │           │
│           ▼           │
│  POST /transcribe     │
│  (Backend)            │
│           │           │
└───────────┼───────────┘
            │
            ▼
Backend Receives Audio
  multer.single('audio')
            │
            ▼
Save to Temp File
  temp/audio_123456.webm
            │
            ▼
FFmpeg Conversion
  ffmpeg -i input.webm
    -ar 16000        (Sample rate)
    -ac 1            (Mono)
    -c:a pcm_s16le   (PCM format)
    output.wav
            │
            ▼
Converted to WAV ✓
  temp/audio_123456.wav
            │
            ▼
Run Whisper.cpp
  ./main -m model.bin
    -f audio.wav
    -nt              (No timestamps)
    -np              (No progress)
            │
            ▼
Parse Output
  Extract transcription text
  Remove [TAGS]
            │
            ▼
Clean Up Temp Files
  Delete .webm, .wav
            │
            ▼
Return JSON Response
  { text: "...", success: true }
            │
            ▼
Frontend Receives Response
            │
            ├─→ Display in UI
            │   (Transcription List)
            │
            └─→ Text-to-Speech
                speechSynthesis.speak()
                    │
                    ▼
                Audio Plays 🔊
```

### 3. Stop Recording Phase

```
User Clicks "Stop Recording"
        │
        ▼
Clear Recording Interval
        │
        ▼
Stop MediaRecorder
  mediaRecorder.stop()
        │
        ▼
Process Final Chunk
  (Send to backend)
        │
        ▼
Stop All Audio Tracks
  track.stop()
        │
        ▼
Recording Stopped ✓
```

---

## 📦 Component Breakdown

### Frontend Components

```
App.jsx
├── State Management
│   ├── Connection State
│   │   ├── roomName
│   │   ├── participantName
│   │   ├── isConnected
│   │   └── room (LiveKit instance)
│   │
│   ├── Recording State
│   │   ├── isRecording
│   │   ├── isProcessing
│   │   └── transcriptions []
│   │
│   └── Refs
│       ├── mediaRecorderRef
│       ├── audioChunksRef
│       └── recordingIntervalRef
│
├── Functions
│   ├── connectToRoom()
│   │   └── Fetch token, connect to LiveKit
│   │
│   ├── disconnectFromRoom()
│   │   └── Stop recording, disconnect
│   │
│   ├── startRecording()
│   │   ├── Request mic access
│   │   ├── Create MediaRecorder
│   │   └── Start chunk interval
│   │
│   ├── stopRecording()
│   │   ├── Clear interval
│   │   └── Stop tracks
│   │
│   ├── sendAudioForTranscription()
│   │   ├── Create FormData
│   │   ├── POST to backend
│   │   └── Handle response
│   │
│   └── speakText()
│       └── SpeechSynthesis API
│
└── UI Sections
    ├── Connection Section
    │   ├── Input: Room Name
    │   ├── Input: Participant Name
    │   └── Button: Connect/Disconnect
    │
    ├── Recording Section
    │   ├── Button: Start/Stop
    │   ├── Recording Indicator
    │   └── Processing Indicator
    │
    └── Transcription Section
        └── Transcription List
            └── Item (text + timestamp)
```

### Backend Components

```
server.js
├── Configuration
│   ├── Express App Setup
│   ├── Middleware (CORS, JSON)
│   ├── Multer (File Upload)
│   └── Environment Variables
│
├── Routes
│   ├── POST /token
│   │   ├── Validate input
│   │   ├── Create AccessToken
│   │   ├── Add grants
│   │   └── Return JWT
│   │
│   ├── POST /transcribe
│   │   ├── Receive audio file
│   │   ├── Save to temp
│   │   ├── Convert to WAV
│   │   ├── Run Whisper
│   │   ├── Parse result
│   │   ├── Clean up
│   │   └── Return text
│   │
│   └── GET /health
│       └── Return status
│
└── Helper Functions
    ├── convertToWav()
    │   └── FFmpeg execution
    │
    └── transcribeWithWhisper()
        ├── Check executables
        ├── Run whisper.cpp
        └── Parse output
```

---

## 🔌 API Specifications

### POST /token

**Purpose**: Generate LiveKit access token

**Request**:
```http
POST /token HTTP/1.1
Content-Type: application/json

{
  "roomName": "speech-room",
  "participantName": "User-123"
}
```

**Response**:
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "url": "ws://localhost:7880"
}
```

**Flow**:
```
Client Request
     ↓
Validate Fields
     ↓
Create AccessToken
  - API Key
  - API Secret
  - Identity
  - TTL: 10h
     ↓
Add Grants
  - roomJoin: true
  - canPublish: true
  - canSubscribe: true
     ↓
Generate JWT
     ↓
Return Token + URL
```

### POST /transcribe

**Purpose**: Transcribe audio using local Whisper

**Request**:
```http
POST /transcribe HTTP/1.1
Content-Type: multipart/form-data

FormData:
  audio: [Binary Audio File - WebM]
```

**Response**:
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "text": "Hello, this is a test transcription.",
  "success": true
}
```

**Flow**:
```
Client Sends Audio (WebM)
     ↓
Multer Middleware
  - Parse FormData
  - Store in memory
     ↓
Validate File Exists
     ↓
Save to Disk
  temp/audio_123456.webm
     ↓
Convert with FFmpeg
  WebM → 16kHz Mono WAV
     ↓
Run Whisper.cpp
  ./main -m model.bin -f audio.wav
     ↓
Parse STDOUT
  - Extract text
  - Remove tags
  - Trim whitespace
     ↓
Delete Temp Files
     ↓
Return Transcription
```

---

## 🎨 UI/UX Flow

### User Journey

```
1. LANDING
   ├─ Beautiful gradient background
   ├─ "Speech-to-Text & Text-to-Speech" title
   └─ Connection form visible

2. CONNECTING
   ├─ User enters room name
   ├─ User enters their name
   ├─ Clicks "Connect to Room"
   ├─ Button disabled during connection
   └─ Status updates to "Connected ✓"

3. CONNECTED
   ├─ Green status bar shown
   ├─ Room info displayed
   ├─ "Disconnect" button visible
   └─ Recording section appears

4. RECORDING
   ├─ User clicks "Start Recording"
   ├─ Browser prompts for mic permission
   ├─ Permission granted
   ├─ Button changes to "Stop Recording" (red)
   ├─ Animated red dot shown
   └─ "Recording... Speak now!" indicator

5. TRANSCRIBING
   ├─ Every 5 seconds:
   │  ├─ "Processing audio..." shown
   │  ├─ Audio sent to backend
   │  └─ Transcription received
   │
   └─ For each transcription:
      ├─ New card appears in list
      ├─ Text displayed
      ├─ Timestamp shown
      └─ Browser speaks text aloud

6. STOPPING
   ├─ User clicks "Stop Recording"
   ├─ Final chunk processed
   ├─ Recording indicator removed
   └─ Button returns to "Start Recording"

7. DISCONNECTING
   ├─ User clicks "Disconnect"
   ├─ Recording stopped (if active)
   ├─ LiveKit room disconnected
   └─ Returns to step 1
```

---

## 🧩 Technology Integration

### Browser APIs Used

1. **MediaRecorder API**
   - Capture microphone audio
   - Format: WebM
   - Chunk-based recording

2. **getUserMedia API**
   - Request microphone permission
   - Access audio stream

3. **SpeechSynthesis API**
   - Text-to-Speech
   - Free, built-in
   - Customizable voice

4. **Fetch API**
   - HTTP requests to backend
   - FormData for file upload

5. **LiveKit Client SDK**
   - WebRTC connection
   - Room management
   - Token authentication

### System Dependencies

```
┌─────────────────────┐
│   Node.js v18+      │
│   Runtime           │
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌─────────┐  ┌─────────┐
│ npm/yarn│  │  Git    │
│ Package │  │ Version │
│ Manager │  │ Control │
└─────────┘  └─────────┘
     │
     ▼
┌─────────────────────┐
│   FFmpeg            │
│   Audio Processing  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Whisper.cpp       │
│   C++ Executable    │
│   + Model Files     │
└─────────────────────┘
```

---

## 🔐 Security Architecture

### Authentication Flow

```
User → Frontend
        ↓
Request Token
        ↓
Backend Creates JWT
  - Signed with API Secret
  - Contains:
    * Identity
    * Room permissions
    * Expiry (10h)
        ↓
Return Token to Frontend
        ↓
Frontend Uses Token
        ↓
LiveKit Validates Token
  - Verify signature
  - Check expiry
  - Check permissions
        ↓
Grant Access ✓
```

### Data Security

- ✅ Audio processed locally
- ✅ No cloud storage
- ✅ Temp files auto-deleted
- ✅ No persistent storage
- ✅ Token-based auth
- ✅ CORS protection

---

## 📊 Performance Characteristics

### Latency Breakdown (5s audio chunk)

```
User Speaks
    │ 5000ms (recording)
    ▼
Chunk Ready
    │ 50ms (network)
    ▼
Backend Receives
    │ 200ms (FFmpeg conversion)
    ▼
WAV File Ready
    │ 2000ms (Whisper transcription - base.en model)
    ▼
Transcription Ready
    │ 50ms (network)
    ▼
Frontend Displays
    │ 1000ms (TTS playback)
    ▼
User Hears Result

Total: ~8.3 seconds (from start of speech)
Real-time factor: ~1.7x (8.3s for 5s audio)
```

### Optimization Opportunities

1. **Use smaller model** (tiny.en): 1s transcription
2. **GPU acceleration**: 10x faster transcription
3. **Reduce chunk size**: 3s for faster feedback
4. **Stream processing**: Overlap recording + transcription

---

## 🚀 Deployment Architecture

### Local Development

```
Developer Machine
├── Terminal 1: LiveKit Server (Docker)
├── Terminal 2: Backend (npm start)
└── Terminal 3: Frontend (npm run dev)

All services: localhost
```

### Production Deployment

```
┌─────────────────────┐
│   Nginx Reverse     │
│   Proxy             │
│   (Port 80/443)     │
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌─────────┐  ┌─────────┐
│Frontend │  │Backend  │
│(Static) │  │(Node.js)│
│Port 3000│  │Port 3001│
└─────────┘  └────┬────┘
                  │
                  ▼
            ┌──────────────┐
            │  LiveKit     │
            │  Server      │
            │  Port 7880   │
            └──────────────┘
```

---

## 📄 Code Organization

### Directory Structure Philosophy

```
Root
├── Docs (README, guides)
├── Backend (Server logic)
│   ├── Core (server.js)
│   ├── Config (.env)
│   ├── Setup (scripts)
│   └── Dependencies (Whisper, FFmpeg)
│
└── Frontend (Client app)
    ├── Source (React code)
    ├── Config (Vite)
    └── Assets (CSS, HTML)
```

### Separation of Concerns

- **Frontend**: UI, recording, display
- **Backend**: API, token generation, transcription
- **Whisper.cpp**: Speech recognition only
- **FFmpeg**: Audio conversion only
- **LiveKit**: Real-time communication only

Each component has a single, clear responsibility.

---

**🎉 Architecture Complete!**

This document provides a comprehensive view of how every piece fits together in the Speech-to-Text application.
