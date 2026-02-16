# Quick Setup Guide - 100% Free & Open Source

Complete setup guide for the Speech-to-Text application using local Whisper.

## 🎯 What You're Setting Up

- **Frontend**: React app for recording audio
- **Backend**: Node.js server with local Whisper.cpp
- **LiveKit**: Real-time communication server
- **Whisper.cpp**: Local speech recognition (no API keys!)
- **FFmpeg**: Audio format conversion

## 📋 Prerequisites Checklist

Before starting, install these:

- [ ] Node.js (v18+) - https://nodejs.org/
- [ ] Git - https://git-scm.com/
- [ ] FFmpeg - See installation below
- [ ] Build tools (Windows: Visual Studio, macOS: Xcode CLI, Linux: GCC)

---

## Step 1: Install FFmpeg

### Windows
```powershell
# Option A: Using Chocolatey (easiest)
choco install ffmpeg

# Option B: Manual installation
# 1. Download from: https://ffmpeg.org/download.html
# 2. Extract to C:\ffmpeg
# 3. Add C:\ffmpeg\bin to PATH
# 4. Restart terminal
```

### macOS
```bash
brew install ffmpeg
```

### Linux
```bash
sudo apt update
sudo apt install ffmpeg
```

**Verify installation:**
```bash
ffmpeg -version
```

---

## Step 2: Setup Whisper.cpp

### Windows

1. **Run the setup script:**
```cmd
cd backend
setup-whisper-simple.bat
```

2. **Compile Whisper.cpp:**

**Option A - Using Visual Studio (Recommended):**
- Install [Visual Studio 2022 Community](https://visualstudio.microsoft.com/downloads/)
- During installation, select "Desktop development with C++"
- Open `backend\whisper.cpp\whisper.sln`
- Build → Build Solution (Release, x64)
- Executable location: `whisper.cpp\x64\Release\main.exe`

**Option B - Download Pre-built Binary:**
- Visit: https://github.com/ggerganov/whisper.cpp/releases
- Download Windows binary (main.exe)
- Place in `backend\whisper.cpp\`

3. **Update .env file:**
```env
WHISPER_PATH=./whisper.cpp/x64/Release
WHISPER_MODEL=./whisper.cpp/models/ggml-base.en.bin
```

### macOS

```bash
cd backend
chmod +x setup-whisper.sh
./setup-whisper.sh
```

This automatically:
- Clones whisper.cpp
- Compiles it
- Downloads the model

### Linux

```bash
cd backend
chmod +x setup-whisper.sh
./setup-whisper.sh
```

---

## Step 3: Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install Node.js dependencies
npm install

# Create environment file
copy .env.example .env    # Windows
cp .env.example .env      # macOS/Linux

# The default .env works out of the box!
```

**backend/.env** should contain:
```env
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
LIVEKIT_URL=ws://localhost:7880
PORT=3001
```

---

## Step 4: Setup Frontend

```bash
# Navigate to frontend folder (from project root)
cd frontend

# Install dependencies
npm install
```

---

## Step 5: Start LiveKit Server

### Option A: Docker (Easiest - Recommended)

```bash
docker run --rm -p 7880:7880 \
  -e LIVEKIT_KEYS="devkey: secret" \
  livekit/livekit-server --dev
```

### Option B: Binary

**Download:**
- Visit: https://github.com/livekit/livekit/releases
- Download for your OS
- Extract the binary

**Run:**
```bash
# macOS/Linux
./livekit-server --dev

# Windows
livekit-server.exe --dev
```

**Verify it's running:**
- Open: http://localhost:7880
- Should see LiveKit status page

---

## Step 6: Start Everything

Open **3 separate terminals**:

### Terminal 1 - LiveKit Server
```bash
# Using Docker
docker run --rm -p 7880:7880 -e LIVEKIT_KEYS="devkey: secret" livekit/livekit-server --dev

# OR using binary
livekit-server --dev
```

### Terminal 2 - Backend
```bash
cd backend
npm start
```

Expected output:
```
Server running on http://localhost:3001
Endpoints:
  POST http://localhost:3001/token - Generate LiveKit token
  POST http://localhost:3001/transcribe - Transcribe audio
  GET  http://localhost:3001/health - Health check
```

### Terminal 3 - Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

---

## Step 7: Test the Application

1. **Open browser:** http://localhost:3000

2. **Connect to room:**
   - Room Name: `test-room`
   - Your Name: `John`
   - Click "Connect to Room"

3. **Start recording:**
   - Click "Start Recording"
   - Allow microphone access when prompted

4. **Speak:**
   - Say: "Hello, this is a test of the speech recognition system"
   - Wait 5 seconds for the chunk to process

5. **Verify:**
   - ✅ Transcription appears on screen
   - ✅ Browser speaks the text back to you
   - ✅ Backend logs show transcription in terminal

---

## 🎯 Testing Checklist

- [ ] FFmpeg installed and in PATH
- [ ] Whisper.cpp compiled successfully
- [ ] Whisper model downloaded (ggml-base.en.bin)
- [ ] Backend npm install completed
- [ ] Frontend npm install completed
- [ ] LiveKit server running on port 7880
- [ ] Backend running on port 3001
- [ ] Frontend running on port 3000
- [ ] Can connect to room
- [ ] Can start recording
- [ ] Microphone access granted
- [ ] Transcription appears
- [ ] TTS speaks text back

---

## 🐛 Common Issues & Solutions

### Issue: "Whisper executable not found"

**Solution:**
```bash
# Verify whisper is compiled
cd backend/whisper.cpp
ls main      # macOS/Linux
dir main.exe # Windows

# If missing, recompile:
make         # macOS/Linux
# OR rebuild in Visual Studio (Windows)
```

### Issue: "FFmpeg not found"

**Solution:**
```bash
# Verify FFmpeg installation
ffmpeg -version

# If not found, add to PATH and restart terminal
# Windows: System Properties → Environment Variables → PATH
```

### Issue: "Failed to connect to room"

**Solution:**
```bash
# Verify LiveKit is running
curl http://localhost:7880

# Check .env has correct URL
LIVEKIT_URL=ws://localhost:7880
```

### Issue: "Model not found"

**Solution:**
```bash
# Download model manually
cd backend/whisper.cpp
bash ./models/download-ggml-model.sh base.en

# Or download from:
# https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
# Place in: backend/whisper.cpp/models/
```

### Issue: "Transcription is slow"

**Solutions:**
- Use smaller model: `tiny.en` instead of `base.en`
- Ensure Release build (not Debug)
- Close other applications
- Use faster hardware

### Issue: "No sound from TTS"

**Solutions:**
- Check browser volume
- Try Chrome or Edge
- Check system volume
- Open browser console (F12) for errors

---

## 📊 File Size Reference

| Component | Size |
|-----------|------|
| whisper.cpp source | ~5 MB |
| Compiled binary | ~2 MB |
| tiny.en model | 75 MB |
| base.en model | 150 MB |
| small.en model | 500 MB |
| Backend node_modules | ~50 MB |
| Frontend node_modules | ~200 MB |

---

## 🚀 Quick Commands Reference

```bash
# Start LiveKit (Docker)
docker run --rm -p 7880:7880 -e LIVEKIT_KEYS="devkey: secret" livekit/livekit-server --dev

# Start Backend
cd backend && npm start

# Start Frontend
cd frontend && npm run dev

# Test backend
curl http://localhost:3001/health

# Download different Whisper model
cd backend/whisper.cpp
bash ./models/download-ggml-model.sh tiny.en
```

---

## 💡 Performance Tips

1. **Start with tiny.en model** for testing (fastest)
2. **Upgrade to base.en** for better accuracy
3. **Use Release build** for whisper.cpp (not Debug)
4. **Close browser tabs** to free up resources
5. **Reduce chunk size** to 3 seconds for faster feedback

---

## ✅ Success!

If all checks pass, you now have a **fully functional, 100% free and open-source** speech-to-text application running locally!

**No API keys. No cloud costs. Complete privacy.**

Enjoy! 🎤🔊
