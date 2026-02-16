# Frontend - Speech-to-Text UI

React (Vite) application for recording audio, connecting to LiveKit, and displaying transcriptions.

## 📋 Features

- Connect to LiveKit rooms
- Record microphone audio in chunks
- Send audio to backend for transcription
- Display transcriptions in real-time
- Text-to-Speech using browser's SpeechSynthesis API
- Beautiful, responsive UI

## 🚀 Setup

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

App will run on: http://localhost:3000

### Build for Production

```bash
npm run build
```

Output in `dist/` folder.

## 🎯 How to Use

1. **Open app** in browser: http://localhost:3000

2. **Connect to Room**:
   - Enter room name (e.g., "speech-room")
   - Enter your name
   - Click "Connect to Room"

3. **Start Recording**:
   - Click "Start Recording" button
   - Allow microphone access when prompted
   - Speak into microphone

4. **See Results**:
   - Transcriptions appear in real-time
   - Browser speaks text aloud (TTS)

## 🔧 Configuration

### Backend API URL

Edit `src/App.jsx` to change backend URL:

```javascript
const API_URL = 'http://localhost:3001';
```

### Recording Chunk Size

Edit `src/App.jsx` to change chunk duration:

```javascript
// Record in 5-second chunks (adjust as needed)
recordingIntervalRef.current = setInterval(() => {
  // ... recording logic
}, 5000); // Change to 3000 for 3-second chunks
```

### TTS Settings

Edit `src/App.jsx` to customize Text-to-Speech:

```javascript
const speakText = (text) => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0;   // Speed (0.1 to 10)
  utterance.pitch = 1.0;  // Pitch (0 to 2)
  utterance.volume = 1.0; // Volume (0 to 1)
  window.speechSynthesis.speak(utterance);
};
```

## 📁 File Structure

```
frontend/
├── src/
│   ├── App.jsx          # Main component
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies
```

## 🎨 UI Components

### Connection Section
- Room name input
- Participant name input
- Connect/Disconnect button
- Connection status indicator

### Recording Section
- Start/Stop recording button
- Recording indicator (animated red dot)
- Processing indicator

### Transcription Section
- List of transcriptions
- Timestamp for each transcription
- Auto-scroll to latest

## 🔊 Audio Recording

### How It Works

1. Request microphone access via `getUserMedia`
2. Create `MediaRecorder` instance with WebM format
3. Record in chunks (5 seconds by default)
4. Send each chunk to backend via POST request
5. Display returned transcription
6. Speak transcription using browser TTS

### Browser Compatibility

| Browser | MediaRecorder | SpeechSynthesis |
|---------|---------------|-----------------|
| Chrome | ✅ | ✅ |
| Firefox | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Safari | ✅ | ✅ |
| Opera | ✅ | ✅ |

## 🎤 Text-to-Speech

Uses browser's built-in **SpeechSynthesis API**:

- **Free** - No API costs
- **Offline** - Works without internet
- **Multi-language** - Supports many voices
- **Customizable** - Rate, pitch, volume

### Available Voices

```javascript
// List available voices
const voices = window.speechSynthesis.getVoices();
console.log(voices);

// Use specific voice
utterance.voice = voices[0];
```

## 🐛 Troubleshooting

### Microphone Not Working

**Issue**: "Permission denied" or no audio

**Solutions**:
- Allow microphone in browser settings
- Use HTTPS or localhost (required by getUserMedia)
- Check browser supports MediaRecorder
- Ensure microphone is not used by other apps

### TTS Not Speaking

**Issue**: Text appears but no sound

**Solutions**:
- Check browser volume
- Verify system volume not muted
- Try different browser (Chrome recommended)
- Check browser console for errors
- Wait for voices to load: `speechSynthesis.onvoiceschanged`

### Connection Failed

**Issue**: Can't connect to LiveKit room

**Solutions**:
- Verify backend is running on port 3001
- Check LiveKit server is running on port 7880
- Check browser console for CORS errors
- Verify room name and participant name are provided

### No Transcriptions Appearing

**Issue**: Recording works but no text appears

**Solutions**:
- Check backend logs for errors
- Verify Whisper.cpp is setup correctly
- Check network tab in browser dev tools
- Ensure audio chunks are > 1 second
- Verify FFmpeg is installed

## 🧪 Testing

### Test Without Backend

Comment out the transcription API call and use mock data:

```javascript
// Mock transcription for testing
const mockTranscription = {
  text: "This is a test transcription",
  timestamp: new Date().toLocaleTimeString(),
};
setTranscriptions(prev => [...prev, mockTranscription]);
speakText(mockTranscription.text);
```

### Test TTS Separately

Open browser console and run:

```javascript
const utterance = new SpeechSynthesisUtterance("Hello world");
window.speechSynthesis.speak(utterance);
```

## 📦 Dependencies

- `react` (^18.2.0) - UI library
- `react-dom` (^18.2.0) - React DOM renderer
- `livekit-client` (^2.0.7) - LiveKit SDK

Dev Dependencies:
- `vite` (^5.0.8) - Build tool
- `@vitejs/plugin-react` (^4.2.1) - React plugin

## 🎨 Styling

CSS uses:
- Flexbox for layout
- CSS Grid for components
- CSS animations for recording indicator
- Gradient background
- Responsive design

### Color Palette

- Primary: `#667eea` (purple-blue)
- Danger: `#f56565` (red)
- Success: `#48bb78` (green)
- Background: Gradient from `#667eea` to `#764ba2`

### Customize Styles

Edit `src/index.css` to change colors, fonts, etc.

## 🚀 Performance Tips

1. **Reduce chunk size** for faster feedback (3s instead of 5s)
2. **Limit transcription history** to prevent memory issues
3. **Disable TTS** if not needed (comment out `speakText()`)
4. **Use production build** for deployment

## 🔒 Security Notes

- Microphone access requires user permission
- Use HTTPS in production
- Validate backend responses
- Implement proper error handling

## 📱 Mobile Support

App works on mobile browsers with:
- Touch-friendly buttons
- Responsive layout
- Mobile microphone access

**Note**: Some mobile browsers may have limitations with MediaRecorder format.

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Serve Static Files

```bash
npm run preview
```

Or use any static file server:
```bash
npx serve dist
```

### Environment Variables

For production, create `.env.production`:

```env
VITE_API_URL=https://your-backend-url.com
```

Update `App.jsx`:
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
```

## 📄 License

MIT License
