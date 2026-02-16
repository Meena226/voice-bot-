# Speech-to-Text (STT) and Text-to-Speech (TTS) Application

A **100% free and open-source** real-time speech-to-text and text-to-speech application using LiveKit, Whisper.cpp (local), and React.

## 🎯 Features

- ✅ **Completely Free** - No API keys or cloud services required
- ✅ **Open Source** - Uses Whisper.cpp (local Whisper model)
- ✅ **Real-time Audio Recording** - Capture microphone audio in 5-second chunks
- ✅ **Local Speech-to-Text** - Transcribe audio using local Whisper.cpp
- ✅ **Text-to-Speech** - Speak transcriptions using browser's built-in TTS
- ✅ **LiveKit Integration** - Connect to LiveKit rooms for real-time communication
- ✅ **Modern UI** - Beautiful, responsive interface built with React

## 📁 Project Structure

```
Ai Speech/
├── backend/                          # Node.js Express backend
│   ├── server.js                    # Main server with local Whisper integration
│   ├── package.json                 # Backend dependencies
│   ├── .env.example                 # Environment variables template
│   ├── setup-whisper.sh            # Setup script for Linux/macOS
│   ├── setup-whisper.ps1           # Setup script for Windows (PowerShell)
│   ├── setup-whisper-simple.bat    # Setup script for Windows (Batch)
│   ├── whisper.cpp/                # Whisper.cpp (created by setup script)
│   └── temp/                       # Temporary audio files
│
├── frontend/                         # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx                 # Main React component
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Styling
│   ├── index.html
│   ├── vite.config.js
│   └── package.json                # Frontend dependencies
│
└── README.md                         # This file
```

## 🚀 Quick Setup Guide

### Prerequisites

- **Node.js** (v18 or higher)
- **Git**
- **FFmpeg** (for audio conversion)
- **Build tools** (for compiling Whisper.cpp):
  - Windows: Visual Studio with C++ or CMake
  - macOS: Xcode Command Line Tools
  - Linux: GCC/Clang

### 1. Install FFmpeg

**Windows:**
```bash
# Using Chocolatey
choco install ffmpeg

# Or download from: https://ffmpeg.org/download.html
# Add to PATH after installation
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install ffmpeg
```

### 2. Setup Whisper.cpp

Navigate to the backend directory and run the setup script:

**Linux/macOS:**
```bash
cd backend
chmod +x setup-whisper.sh
./setup-whisper.sh
```

**Windows (PowerShell):**
```powershell
cd backend
powershell -ExecutionPolicy Bypass -File setup-whisper.ps1
```

**Windows (Command Prompt):**
```cmd
cd backend
setup-whisper-simple.bat
```

This will:
1. Clone the whisper.cpp repository
2. Download the base English model (~150MB)
3. Compile whisper.cpp (Linux/macOS) or provide instructions (Windows)

### 3. Compile Whisper.cpp (Windows Only)

**Option A - Using Visual Studio:**
1. Install Visual Studio 2022 (Community Edition is free)
2. Include "Desktop development with C++" workload
3. Open `backend/whisper.cpp/whisper.sln`
4. Build → Build Solution (Release, x64)
5. Executable will be at: `whisper.cpp/x64/Release/main.exe`

**Option B - Download Pre-built Binary:**
1. Visit: https://github.com/ggerganov/whisper.cpp/releases
2. Download the Windows binary
3. Extract to `backend/whisper.cpp/`

### 4. Setup Backend

```bash
cd backend
npm install

# Create .env file
copy .env.example .env    # Windows
cp .env.example .env      # macOS/Linux

# Edit .env (optional - uses defaults)
```

Default `.env` configuration:
```env
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
LIVEKIT_URL=ws://localhost:7880
PORT=3001
```

### 5. Setup Frontend

```bash
cd frontend
npm install
```

### 6. Run LiveKit Server

**Option A - Docker (Easiest):**
```bash
docker run --rm -p 7880:7880 \
  -e LIVEKIT_KEYS="devkey: secret" \
  livekit/livekit-server --dev
```

**Option B - Binary:**
Download from https://github.com/livekit/livekit/releases
```bash
livekit-server --dev
```

### 7. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Open browser: `http://localhost:3000`

## 🎮 How to Use

1. **Connect to Room**:
   - Enter room name (e.g., "speech-room")
   - Enter your name
   - Click "Connect to Room"

2. **Start Recording**:
   - Click "Start Recording"
   - Allow microphone access
   - Speak into your microphone

3. **See Results**:
   - Audio recorded in 5-second chunks
   - Transcription appears in UI
   - Browser speaks transcription aloud

## 🔧 Technical Details

### How It Works

1. **Frontend** captures microphone audio using MediaRecorder API
2. **Audio chunks** (5 seconds) sent to backend via POST /transcribe
3. **Backend** converts WebM to WAV using FFmpeg
4. **Whisper.cpp** transcribes the WAV file locally (no internet needed)
5. **Transcription** sent back to frontend
6. **Browser TTS** speaks the text using SpeechSynthesis API

### API Endpoints

#### `POST /token`
Generate LiveKit access token

**Request:**
```json
{
  "roomName": "speech-room",
  "participantName": "User-123"
}
```

**Response:**
```json
{
  "token": "eyJhbGc...",
  "url": "ws://localhost:7880"
}
```

#### `POST /transcribe`
Transcribe audio using local Whisper.cpp

**Request:** FormData with `audio` file

**Response:**
```json
{
  "text": "Hello, this is a test transcription.",
  "success": true
}
```

## 📦 Dependencies

### Backend
- `express` - Web framework
- `cors` - CORS middleware
- `multer` - File upload handling
- `livekit-server-sdk` - LiveKit token generation
- `dotenv` - Environment variables
- `fluent-ffmpeg` - FFmpeg wrapper for audio conversion

### Frontend
- `react` + `react-dom` - UI library
- `livekit-client` - LiveKit client SDK
- `vite` - Build tool

### External Tools
- **Whisper.cpp** - Local Whisper implementation (C++)
- **FFmpeg** - Audio format conversion
- **LiveKit Server** - Real-time communication

## 🛠️ Whisper Models

The setup script downloads the **base.en** model by default (~150MB). Other models available:

| Model | Size | Speed | Accuracy | Download Command |
|-------|------|-------|----------|------------------|
| tiny.en | 75 MB | Fastest | Good | `bash models/download-ggml-model.sh tiny.en` |
| base.en | 150 MB | Fast | Better | `bash models/download-ggml-model.sh base.en` (default) |
| small.en | 500 MB | Medium | Great | `bash models/download-ggml-model.sh small.en` |
| medium.en | 1.5 GB | Slow | Excellent | `bash models/download-ggml-model.sh medium.en` |

To change models, update `.env`:
```env
WHISPER_MODEL=./whisper.cpp/models/ggml-small.en.bin
```

## 🐛 Troubleshooting

### "Whisper executable not found"
- Ensure whisper.cpp is compiled (run setup script)
- Check `WHISPER_PATH` in `.env` points to correct directory
- Windows: Verify `main.exe` exists in the path

### "Whisper model not found"
- Run setup script to download model
- Check `WHISPER_MODEL` path in `.env`
- Manually download from: https://huggingface.co/ggerganov/whisper.cpp

### "Audio conversion failed"
- Install FFmpeg and add to PATH
- Verify FFmpeg works: `ffmpeg -version`
- Restart terminal after installing FFmpeg

### "Failed to connect to room"
- Ensure LiveKit server is running on port 7880
- Check `LIVEKIT_URL` in `.env` is `ws://localhost:7880`

### Transcription is slow
- Use a smaller model (tiny.en or base.en)
- Reduce chunk size in frontend
- Ensure whisper.cpp is compiled with optimizations

### No audio from TTS
- Check browser supports SpeechSynthesis
- Verify system volume is not muted
- Try different browser (Chrome recommended)

## 🚀 Performance Tips

1. **Use smaller Whisper model** for faster transcription (tiny.en)
2. **Compile whisper.cpp with optimizations** (Release build)
3. **Adjust chunk size** in frontend (5s default, try 3s)
4. **Use SSD** for faster file I/O
5. **Close other applications** to free up CPU

## 💡 Why This Approach?

### Advantages
- ✅ **No API costs** - Everything runs locally
- ✅ **Privacy** - Audio never leaves your machine
- ✅ **No internet required** - Works offline (after setup)
- ✅ **No rate limits** - Transcribe as much as you want
- ✅ **Open source** - Fully auditable and customizable

### Limitations
- ⚠️ Slower than cloud APIs (depends on CPU)
- ⚠️ Requires compilation/setup
- ⚠️ Uses local CPU resources
- ⚠️ Model quality lower than cloud (but still very good!)

## 📊 System Requirements

- **CPU**: Multi-core processor (faster is better)
- **RAM**: 4GB minimum, 8GB+ recommended
- **Disk**: 500MB for base model, more for larger models
- **OS**: Windows 10+, macOS 10.15+, or Linux

## 🔄 Future Enhancements

- Multi-user transcription sharing
- Real-time streaming transcription
- Language selection
- Custom wake words
- Export transcriptions
- GPU acceleration (CUDA/Metal)
- Docker compose setup
- Web-based model selection

## 📄 License

MIT License - Free for personal and commercial use!

## 🤝 Credits

- **Whisper.cpp** by Georgi Gerganov - https://github.com/ggerganov/whisper.cpp
- **OpenAI Whisper** - Original model by OpenAI
- **LiveKit** - Real-time communication framework
- **React** - UI library

---

**Enjoy your 100% free, open-source speech application!** 🎤🔊

