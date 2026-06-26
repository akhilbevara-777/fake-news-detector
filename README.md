# AI Fake News Detector for Students

An intelligent web application that helps students identify fake news and misinformation using advanced AI models. The tool analyzes articles, assesses credibility, provides trustworthy summaries, and offers educational resources to promote media literacy.

## 🚀 Features

### Core Features
- **AI-Powered Fake News Detection**: Uses transformer models (DistilBERT) to analyze text credibility
- **Real-time Credibility Scoring**: Provides a 0-100% credibility score with detailed breakdown
- **Text Summarization**: Automatically generates concise summaries using BART model
- **Sentiment Analysis**: Detects the emotional tone of articles
- **Credibility Indicators**: Identifies red flags like sensationalist language, clickbait, and more

### Advanced Features
- **URL Scraping**: Automatically extracts article content from URLs for analysis
- **Domain Reputation Checking**: Verifies if the source domain is reliable or unreliable
- **Suspicious Phrase Highlighting**: Identifies and highlights sensationalist, clickbait, conspiracy, emotional, and absolute language
- **Enhanced Credibility Scoring**: Adjusts scores based on domain reputation
- **Analysis History**: Track and review previously analyzed articles
- **Key Points Extraction**: Automatically extracts important topics and entities
- **Risk Level Assessment**: Categorizes content as low, medium, or high risk
- **Educational Resources**: Built-in guides on identifying fake news and reliable sources
- **Modern UI**: Beautiful, responsive interface built with React and TailwindCSS

## 📋 Prerequisites

Before running this application, ensure you have:

- **Python 3.8 or higher** installed
- **Node.js 18 or higher** installed
- **pip** (Python package manager)
- **npm** (Node package manager)
- At least 4GB RAM (for AI models)
- Internet connection (to download AI models on first run)

## 🛠️ Installation

### Step 1: Clone or Download the Project

Navigate to the project directory:
```bash
cd c:\Users\bevar\OneDrive\Desktop\new_cursor
```

### Step 2: Set Up the Backend

1. Create a virtual environment (recommended):
```bash
cd backend
python -m venv venv
```

2. Activate the virtual environment:
```bash
# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

3. Install Python dependencies:
```bash
pip install -r requirements.txt
```

**Note**: The first time you run the backend, it will download AI models (approximately 1-2GB). This may take several minutes depending on your internet connection.

### Step 3: Set Up the Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

## 🚀 Running the Application

You need to run both the backend and frontend simultaneously.

### Option 1: Run in Separate Terminal Windows

**Terminal 1 - Backend:**
```bash
cd backend
# Activate virtual environment if using one
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

python app.py
```

The backend will start on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

### Option 2: Run with Background Processes

**Start Backend:**
```bash
cd backend
python app.py
```

**Start Frontend (in new terminal):**
```bash
cd frontend
npm run dev
```

## 🌐 Access the Application

Once both servers are running, open your browser and navigate to:

```
http://localhost:3000
```

## 📖 How to Use

### Analyzing an Article

1. **Enter Article Text**: Paste the article text you want to analyze in the text area
2. **Add URL (Optional)**: You can also provide the source URL for reference
3. **Click "Analyze Article"**: The AI will process the text and provide:
   - Overall credibility score (0-100%)
   - Verdict (Likely Reliable, Potentially Misleading, or Likely Fake)
   - Detailed AI detection analysis
   - Credibility indicators and risk level
   - Sentiment analysis
   - AI-generated summary
   - Key points extracted

### Viewing History

1. Click the **History** tab in the navigation
2. View all previously analyzed articles
3. Click any item to reload its analysis
4. Clear history using the "Clear History" button

### Educational Resources

1. Click the **Resources** tab
2. Learn about:
   - How to identify fake news
   - Reliable news sources
   - Red flags to watch for
   - How the AI tool works

## 🏗️ Project Structure

```
new_cursor/
├── backend/
│   ├── app.py                 # Flask API server
│   ├── requirements.txt       # Python dependencies
│   └── analysis_history.json  # Analysis history storage
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React component
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # TailwindCSS styles
│   ├── index.html            # HTML template
│   ├── package.json          # Node dependencies
│   ├── vite.config.js        # Vite configuration
│   ├── tailwind.config.js    # TailwindCSS configuration
│   └── postcss.config.js     # PostCSS configuration
└── README.md                  # This file
```

## 🔧 Technology Stack

### Backend
- **Flask**: Web framework for the API
- **Transformers**: Hugging Face library for AI models
- **PyTorch**: Deep learning framework
- **DistilBERT**: Pre-trained model for text classification
- **BART**: Model for text summarization
- **NLTK & TextBlob**: Natural language processing
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **React DOM**: DOM rendering

## 🤖 AI Models Used

1. **DistilBERT-base-uncased-finetuned-sst-2-english**
   - Used for fake news detection and sentiment analysis
   - Lightweight and fast version of BERT
   - Fine-tuned on sentiment analysis tasks

2. **facebook/bart-large-cnn**
   - Used for text summarization
   - State-of-the-art abstractive summarization
   - Trained on CNN/Daily Mail dataset

## 📊 API Endpoints

### POST `/api/analyze`
Analyzes an article for fake news indicators.

**Request Body:**
```json
{
  "text": "Article text to analyze...",
  "url": "https://example.com/article (optional)"
}
```

**Response:**
```json
{
  "timestamp": "2024-06-26T12:00:00",
  "overall_credibility": 75.5,
  "verdict": "Likely Reliable",
  "fake_news_analysis": {
    "credibility_score": 80.0,
    "fake_probability": 20.0,
    "real_probability": 80.0
  },
  "sentiment_analysis": {
    "sentiment": "POSITIVE",
    "confidence": 85.5
  },
  "credibility_indicators": {
    "indicators": {
      "sensationalist_words": 2,
      "exclamation_marks": 1,
      "all_caps_words": 0,
      "clickbait_phrases": 0,
      "unnamed_sources": 0
    },
    "total_indicators": 3,
    "risk_level": "low"
  },
  "summary": "AI-generated summary...",
  "key_points": {
    "key_points": ["topic1", "topic2"],
    "sentence_count": 15,
    "word_count": 250
  }
}
```

### GET `/api/history`
Retrieves analysis history.

### DELETE `/api/history`
Clears analysis history.

### GET `/api/health`
Health check endpoint.

## 🔒 Privacy & Data

- All analysis is performed locally on your machine
- No data is sent to external servers (except initial model download)
- Analysis history is stored locally in a JSON file
- No user tracking or analytics

## ⚠️ Limitations

- AI models are not 100% accurate - always use critical thinking
- Requires internet connection for initial model download
- Performance depends on your computer's specifications
- Text summarization works best with articles 100+ words
- Models are trained on English text; other languages may have reduced accuracy

## 🐛 Troubleshooting

### Backend Issues

**Problem**: "Module not found" errors
**Solution**: Ensure you've installed all dependencies: `pip install -r requirements.txt`

**Problem**: Models not loading
**Solution**: Check your internet connection for initial download. Models are cached locally after first use.

**Problem**: Port 5000 already in use
**Solution**: Change the port in `backend/app.py` (line 145): `app.run(debug=True, port=5001)`

### Frontend Issues

**Problem**: "npm command not found"
**Solution**: Install Node.js from https://nodejs.org/

**Problem**: Dependencies fail to install
**Solution**: Try clearing cache: `npm cache clean --force` then `npm install`

**Problem**: Port 3000 already in use
**Solution**: Vite will automatically suggest an alternative port

### General Issues

**Problem**: Frontend can't connect to backend
**Solution**: Ensure both servers are running. Check that backend is on port 5000 and frontend on port 3000.

## 🚀 Future Enhancements

Potential features for future versions:
- Multi-language support
- Integration with external fact-checking APIs (Google Fact Check Tools)
- User accounts and cloud sync
- Browser extension for real-time analysis
- Mobile app (React Native)
- Image analysis for manipulated media
- Advanced bias detection
- Stance detection on controversial topics

## 📝 License

This project is created for educational purposes as part of an internship project.

## 👥 Contributing

This is a student project. For suggestions or improvements, please contact the development team.

## 📧 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Ensure all prerequisites are met
3. Verify both backend and frontend are running
4. Check browser console for errors

## 🎓 Educational Purpose

This tool is designed to help students:
- Develop critical thinking skills
- Learn to identify misinformation
- Understand how AI can assist in fact-checking
- Improve media literacy
- Make informed decisions about information sources

---

**Built with ❤️ for students to promote truth and media literacy**
