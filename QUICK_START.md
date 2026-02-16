# Quick Start - 5 Minutes to Running App

The fastest way to get the Speech-to-Text app running locally.

## ⚡ Super Quick Start (If you have everything)

If you already have Node.js, Git, FFmpeg, and Docker installed:

```bash
# Terminal 1 - Start LiveKit
docker run --rm -p 7880:7880 -e LIVEKIT_KEYS="devkey: secret" livekit/livekit-server --dev

# Terminal 2 - Setup & Start Backend
cd backend
./setup-whisper.sh        # macOS/Linux
# OR
setup-whisper-simple.bat  # Windows
npm install
cp .env.example .env
npm start

# Terminal 3 - Start Frontend
cd frontend
npm install
npm run dev

# Open: http://localhost:3000
```

---

## 📋 Step-by-Step (First Time)

### 1. Check Prerequisites

```bash
node --version    # Need v18+
git --version     # Any recent version
ffmpeg -version   # Need FFmpeg
```

**Missing something?**
- Node.js: https://nodejs.org/
- Git: https://git-scm.com/
- FFmpeg: https://ffmpeg.org/ (or `brew install ffmpeg` on macOS)

### 2. Setup Whisper (One Time)

**macOS/Linux:**
```bash
cd backend
chmod +x setup-whisper.sh
./setup-whisper.sh
```

**Windows:**
```cmd
cd backend
setup-whisper-simple.bat
```

Windows users: After the script, compile using Visual Studio OR download pre-built binary from https://github.com/ggerganov/whisper.cpp/releases

### 3. Install Dependencies

```bash
# Backend
cd backend
npm install
cp .env.example .env

# Frontend
cd frontend
npm install
```

### 4. Start Everything

**Option A - Docker (Easiest):**

Terminal 1:
```bash
docker run --rm -p 7880:7880 -e LIVEKIT_KEYS="devkey: secret" livekit/livekit-server --dev
```

Terminal 2:
```bash
cd backend
npm start
```

Terminal 3:
```bash
cd frontend
npm run dev
```

**Option B - No Docker:**

Download LiveKit from: https://github.com/livekit/livekit/releases

Terminal 1:
```bash
livekit-server --dev
```

Terminal 2:
```bash
cd backend
npm start
```

Terminal 3:
```bash
cd frontend
npm run dev
```

### 5. Test It!

1. Open: http://localhost:3000
2. Room: "test-room"
3. Name: "YourName"
4. Click "Connect to Room"
5. Click "Start Recording"
6. Say: "Hello, testing speech recognition"
7. Wait 5 seconds
8. See transcription appear + hear TTS

---

## 🎯 What's Running?

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend | 3001 | http://localhost:3001 |
| LiveKit | 7880 | ws://localhost:7880 |

---

## 🐛 Quick Troubleshooting

### "Whisper executable not found"
```bash
# Verify compilation
cd backend/whisper.cpp
ls main      # macOS/Linux - should exist
dir main.exe # Windows - should exist

# If missing, recompile or download binary
```

### "FFmpeg not found"
```bash
# Install FFmpeg
brew install ffmpeg        # macOS
choco install ffmpeg       # Windows
sudo apt install ffmpeg    # Linux

# Then restart terminals
```

### "Failed to connect to room"
```bash
# Check LiveKit is running
curl http://localhost:7880

# Should return LiveKit status
```

### Slow transcription
```bash
# Use smaller model
cd backend/whisper.cpp
bash ./models/download-ggml-model.sh tiny.en

# Update backend/.env
WHISPER_MODEL=./whisper.cpp/models/ggml-tiny.en.bin
```

---

## 📚 More Info

- **Full Setup Guide**: See `SETUP_GUIDE.md`
- **Complete Documentation**: See `README.md`
- **Backend Details**: See `backend/README.md`
- **Frontend Details**: See `frontend/README.md`

---

## ✅ Success Checklist

- [ ] Node.js installed
- [ ] Git installed
- [ ] FFmpeg installed
- [ ] Whisper.cpp compiled
- [ ] Model downloaded
- [ ] LiveKit running (port 7880)
- [ ] Backend running (port 3001)
- [ ] Frontend running (port 3000)
- [ ] Can record audio
- [ ] Transcription works
- [ ] TTS works

**All checked?** You're good to go! 🎉

---

## 🚀 Next Steps

- Try different Whisper models (tiny, base, small)
- Adjust chunk size for faster feedback
- Customize TTS voice and settings
- Build for production deployment

Enjoy your free, open-source speech app! 🎤🔊
