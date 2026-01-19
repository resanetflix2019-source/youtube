# 🎓 Video Learning Hub - V2

A modern, premium web application for organizing, transcribing, and studying YouTube videos with advanced features like transcript search, study mode, and flashcard creation.

## ✨ Features

### Core Functionality
- **Video Management**: Add YouTube videos by URL or ID, organize with tags and notes
- **Transcript Support**: 
  - Manual transcript paste with timestamp parsing
  - Clickable timestamps to jump to specific video moments
  - Full-text search across transcripts
- **Smart Search**: Unified search across video titles, tags, notes, and transcripts
- **Study Mode**: 
  - Select text from transcripts to create flashcards
  - Keyboard shortcuts (S = save as flashcard, N = add to notes)
  - Review flashcards with video context
- **Download Options**: Download videos in multiple qualities or extract MP3 audio

### UI/UX
- Premium glassmorphism design with dark mode
- Smooth animations and micro-interactions
- Responsive layout for all devices
- Tab-based interface (Player / Notes / Transcript / Study)

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Local web server (for proper module support)

### Installation

1. Clone or download this repository
2. Start a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx serve ./

# Using PHP
php -S localhost:8000
```

3. Open http://localhost:8000 in your browser

### Usage

#### Adding a Video
1. Paste a YouTube URL or video ID
2. Optionally add a custom title and tags
3. Click "Add Video"

#### Adding Transcripts
1. Open a video and go to the "Transcript" tab
2. Click "Add Manual Transcript"
3. Paste transcript in format: `12:34 Text here`
4. Save and enjoy clickable timestamps

#### Using Study Mode
1. Enable Study Mode toggle in video page
2. Select text in the transcript
3. Press `S` to save as flashcard or `N` to add to notes
4. Review flashcards in the "Study" tab

#### Searching
- Use the search bar on the home page
- Search across titles, tags, notes, and transcripts
- Click results with timestamps to jump directly to that moment

## 📁 Project Structure

```
video-learning-app/
├── index.html              # Main page (video list & search)
├── video.html              # Video detail page (player & tabs)
├── styles.css              # Premium design system
├── js/
│   ├── utils.js           # Utility functions
│   ├── storage.js         # localStorage management
│   ├── transcript.js      # Transcript parsing & rendering
│   ├── youtube-api.js     # YouTube Player API
│   ├── search.js          # Unified search
│   ├── study-mode.js      # Study mode features
│   ├── flashcards.js      # Flashcard management
│   └── downloader.js      # Download interface
└── README.md
```

## 🎨 Technology Stack

- **Frontend**: Vanilla JavaScript (ES6 modules)
- **Storage**: localStorage (with IndexedDB consideration for large data)
- **YouTube**: Official YouTube IFrame Player API
- **Styling**: Modern CSS with custom properties, glassmorphism

## 📦 Data Models

### Video
```javascript
{
  id: string,
  videoId: string,
  url: string,
  title: string,
  tags: string[],
  notes: Array<{id, text, timestamp?, createdAt}>,
  transcriptSource: "none" | "youtube" | "manual",
  transcriptText: string | null,
  transcriptLanguage: string | null,
  transcriptUpdatedAt: Date | null,
  addedAt: Date
}
```

### Flashcard
```javascript
{
  id: string,
  videoId: string,
  timestampSeconds: number,
  sentence: string,
  translation: string,
  createdAt: Date,
  reviewCount: number
}
```

## ⚠️ Important Notes

### YouTube Compliance
- This app uses YouTube's official IFrame API
- Video/audio downloads use third-party services (user's responsibility)
- No DRM bypass or unauthorized content extraction

### Transcript Sources
- V2 supports manual transcript paste only
- YouTube's official caption API requires server-side implementation
- AI-powered transcription planned for V3

### Storage Limits
- localStorage typical limit: 5-10MB
- Large transcripts may require data cleanup
- IndexedDB fallback planned for future versions

## 🔮 Future Enhancements (V3+)

- [ ] AI-powered transcript generation from audio
- [ ] Automatic translation support
- [ ] Spaced repetition algorithm for flashcards
- [ ] Cloud sync and backup
- [ ] Collaborative features (share videos/notes)
- [ ] Export to Anki, Quizlet, etc.
- [ ] Browser extension

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## 📧 Support

For questions or issues, please create an issue in the repository.

---

**Made with ❤️ for language learners and knowledge seekers**
