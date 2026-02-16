# Backend - Speech-to-Text Server

Node.js Express server that handles LiveKit token generation and local speech-to-text using Whisper.cpp.

## 📋 Features

- LiveKit token generation with room permissions
- Local speech-to-text using Whisper.cpp (no API keys!)
- Audio format conversion (WebM → WAV)
- File upload handling
- CORS enabled for frontend communication

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Whisper.cpp

**Linux/macOS:**
```bash
chmod +x setup-whisper.sh
./setup-whisper.sh
```

**Windows:**
```cmd
setup-whisper-simple.bat
```

Then compile using Visual Studio or download pre-built binary.

### 3. Install FFmpeg

**Windows:**
```bash
choco install ffmpeg
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg
```

### 4. Configure Environment

```bash
# Create .env file
copy .env.example .env    # Windows
cp .env.example .env      # macOS/Linux
```

Default configuration works out of the box:
```env
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
LIVEKIT_URL=ws://localhost:7880
PORT=3001
```

### 5. Start Server

```bash
npm start
```

Server will run on: http://localhost:3001

## 📡 API Endpoints

### POST /token

Generate LiveKit access token for room connection.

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
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "url": "ws://localhost:7880"
}
```

### POST /transcribe

Transcribe audio file using local Whisper.cpp.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with `audio` field (audio file)

**Response:**
```json
{
  "text": "This is the transcribed text",
  "success": true
}
```

**Error Response:**
```json
{
  "error": "Failed to transcribe audio",
  "details": "Error message details"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

## 🔧 How It Works

1. **Audio Upload**: Frontend sends audio chunk (WebM format)
2. **Save to Disk**: Audio saved temporarily
3. **Format Conversion**: FFmpeg converts WebM → 16kHz mono WAV
4. **Transcription**: Whisper.cpp processes WAV file
5. **Parse Output**: Extract transcribed text from whisper output
6. **Return Result**: Send transcription back to frontend
7. **Cleanup**: Delete temporary files

## 📁 File Structure

```
backend/
├── server.js                 # Main Express server
├── package.json             # Dependencies
├── .env                     # Environment variables (create from .env.example)
├── .env.example            # Environment template
├── setup-whisper.sh        # Setup script (Linux/macOS)
├── setup-whisper.ps1       # Setup script (Windows PowerShell)
├── setup-whisper-simple.bat # Setup script (Windows Batch)
├── whisper.cpp/            # Whisper.cpp (created by setup)
│   ├── main                # Whisper executable (macOS/Linux)
│   ├── main.exe            # Whisper executable (Windows)
│   └── models/
│       └── ggml-base.en.bin # Whisper model
└── temp/                   # Temporary audio files (auto-created)
```

## 🎛️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `LIVEKIT_API_KEY` | LiveKit API key | `devkey` |
| `LIVEKIT_API_SECRET` | LiveKit API secret | `secret` |
| `LIVEKIT_URL` | LiveKit server URL | `ws://localhost:7880` |
| `PORT` | Backend server port | `3001` |
| `WHISPER_PATH` | Path to whisper.cpp directory | `./whisper.cpp` |
| `WHISPER_MODEL` | Path to Whisper model file | `./whisper.cpp/models/ggml-base.en.bin` |

### Whisper Models

Available models (download using setup script):

| Model | Size | Speed | Accuracy |
|-------|------|-------|----------|
| tiny.en | 75 MB | Very Fast | Good |
| base.en | 150 MB | Fast | Better |
| small.en | 500 MB | Medium | Great |
| medium.en | 1.5 GB | Slow | Excellent |

To change model:
```bash
cd whisper.cpp
bash ./models/download-ggml-model.sh small.en
```

Update `.env`:
```env
WHISPER_MODEL=./whisper.cpp/models/ggml-small.en.bin
```

## 🐛 Troubleshooting

### Error: "Whisper executable not found"

**Cause**: Whisper.cpp not compiled or wrong path

**Solution**:
```bash
# Verify executable exists
ls whisper.cpp/main      # macOS/Linux
dir whisper.cpp\main.exe # Windows

# If missing, compile:
cd whisper.cpp
make                     # macOS/Linux
# OR rebuild in Visual Studio (Windows)
```

### Error: "FFmpeg not found"

**Cause**: FFmpeg not installed or not in PATH

**Solution**:
```bash
# Install FFmpeg (see setup guide)
# Verify installation:
ffmpeg -version

# Add to PATH if needed (Windows):
# System Properties → Environment Variables → PATH → Add FFmpeg bin folder
```

### Error: "Model not found"

**Cause**: Whisper model not downloaded

**Solution**:
```bash
cd whisper.cpp
bash ./models/download-ggml-model.sh base.en

# Or download manually from:
# https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
```

### Error: "Failed to transcribe audio"

**Possible causes**:
- Audio file too short (< 1 second)
- Corrupted audio file
- Insufficient permissions
- Disk space issues

**Solution**:
- Check backend logs for detailed error
- Verify temp folder has write permissions
- Ensure sufficient disk space

### Slow Transcription

**Solutions**:
- Use smaller model (tiny.en)
- Ensure Release build of whisper.cpp
- Close other applications
- Upgrade hardware (CPU)

## 🧪 Testing

### Test Health Endpoint
```bash
curl http://localhost:3001/health
```

### Test Token Generation
```bash
curl -X POST http://localhost:3001/token \
  -H "Content-Type: application/json" \
  -d '{"roomName":"test","participantName":"user1"}'
```

### Test Transcription
```bash
# Create a test audio file first, then:
curl -X POST http://localhost:3001/transcribe \
  -F "audio=@test-audio.webm"
```

## 📊 Performance

Typical transcription times (5-second audio chunk):

| Model | CPU | Time |
|-------|-----|------|
| tiny.en | i5 | ~1-2s |
| base.en | i5 | ~2-4s |
| small.en | i5 | ~5-8s |
| tiny.en | i7 | ~0.5-1s |
| base.en | i7 | ~1-2s |

## 🔒 Security Notes

- Server runs locally (no external exposure by default)
- No API keys or cloud services (complete privacy)
- Temporary files auto-deleted after processing
- CORS enabled (configure for production)

## 📝 Dependencies

- `express` - Web framework
- `cors` - Cross-origin resource sharing
- `multer` - Multipart/form-data handling
- `livekit-server-sdk` - LiveKit token generation
- `dotenv` - Environment variable loading
- `fluent-ffmpeg` - FFmpeg wrapper (audio conversion)

External:
- `whisper.cpp` - Local Whisper implementation
- `FFmpeg` - Audio format conversion

## 🚀 Production Considerations

1. **Configure CORS** for specific frontend origin
2. **Add rate limiting** to prevent abuse
3. **Implement authentication** for /token endpoint
4. **Use environment-specific configs**
5. **Add logging** (Winston, Morgan)
6. **Monitor disk space** (temp folder cleanup)
7. **Consider queue** for concurrent transcriptions
8. **Add health checks** for whisper.cpp

## 📄 License

MIT License
