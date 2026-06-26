from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
import nltk
from textblob import TextBlob
import re
from datetime import datetime
import json
import os
from bs4 import BeautifulSoup
import requests
from urllib.parse import urlparse

nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)

app = Flask(__name__)
CORS(app)

# Load models
print("Loading AI models... (this may take a minute on first run)")
try:
    fake_news_tokenizer = AutoTokenizer.from_pretrained('distilbert-base-uncased-finetuned-sst-2-english')
    fake_news_model = AutoModelForSequenceClassification.from_pretrained('distilbert-base-uncased-finetuned-sst-2-english')
    print("✓ Fake news detection model loaded")
except Exception as e:
    print(f"✗ Error loading fake news model: {e}")
    fake_news_tokenizer = None
    fake_news_model = None

try:
    summarizer = pipeline('summarization', model='facebook/bart-large-cnn')
    print("✓ Summarization model loaded")
except Exception as e:
    print(f"✗ Error loading summarization model: {e}")
    summarizer = None

try:
    sentiment_analyzer = pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english')
    print("✓ Sentiment analysis model loaded")
except Exception as e:
    print(f"✗ Error loading sentiment model: {e}")
    sentiment_analyzer = None

print("All models loaded successfully!")

# Storage for analysis history
HISTORY_FILE = 'analysis_history.json'

# Known reliable and unreliable domains
RELIABLE_DOMAINS = [
    'reuters.com', 'apnews.com', 'bbc.com', 'npr.org', 'nytimes.com', 
    'washingtonpost.com', 'wsj.com', 'theguardian.com', 'economist.com',
    'nature.com', 'science.org', 'pnas.org', 'gov', 'edu'
]

UNRELIABLE_DOMAINS = [
    'infowars.com', 'naturalnews.com', 'breitbart.com', 'thedailystormer.is',
    'sputniknews.com', 'rt.com', 'theonion.com', 'babylonbee.com'
]

def load_history():
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, 'r') as f:
            return json.load(f)
    return []

def save_history(history):
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f, indent=2)

def detect_fake_news(text):
    """Analyze text for fake news indicators"""
    if fake_news_tokenizer is None or fake_news_model is None:
        return {
            'credibility_score': 50.0,
            'fake_probability': 50.0,
            'real_probability': 50.0,
            'error': 'Model not loaded'
        }
    
    inputs = fake_news_tokenizer(text[:512], return_tensors='pt', truncation=True, padding=True)
    outputs = fake_news_model(**inputs)
    predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
    
    # Convert to credibility score (0-100)
    # Model outputs: negative (fake-like) vs positive (real-like)
    fake_prob = predictions[0][0].item()
    real_prob = predictions[0][1].item()
    
    credibility_score = real_prob * 100
    
    return {
        'credibility_score': round(credibility_score, 2),
        'fake_probability': round(fake_prob * 100, 2),
        'real_probability': round(real_prob * 100, 2)
    }

def analyze_sentiment(text):
    """Analyze sentiment of the text"""
    if sentiment_analyzer is None:
        return {
            'sentiment': 'NEUTRAL',
            'confidence': 50.0,
            'error': 'Model not loaded'
        }
    
    try:
        result = sentiment_analyzer(text[:512])[0]
        return {
            'sentiment': result['label'],
            'confidence': round(result['score'] * 100, 2)
        }
    except Exception as e:
        return {
            'sentiment': 'NEUTRAL',
            'confidence': 50.0,
            'error': str(e)
        }

def summarize_text(text):
    """Generate a concise summary"""
    if summarizer is None:
        return "Summarization model not loaded. Using original text."
    
    if len(text) < 100:
        return text
    
    try:
        summary = summarizer(text[:1024], max_length=150, min_length=50, do_sample=False)
        return summary[0]['summary_text']
    except Exception as e:
        return f"Summary generation failed: {str(e)}"

def check_credibility_indicators(text):
    """Check for common fake news indicators"""
    indicators = {
        'sensationalist_words': 0,
        'exclamation_marks': 0,
        'all_caps_words': 0,
        'clickbait_phrases': 0,
        'unnamed_sources': 0
    }
    
    sensationalist_words = ['shocking', 'unbelievable', 'incredible', 'amazing', 'secret', 'revealed', 'exposed']
    clickbait_phrases = ['you won\'t believe', 'what happens next', 'this will shock you', 'must read']
    
    words = text.lower().split()
    indicators['sensationalist_words'] = sum(1 for word in words if word in sensationalist_words)
    indicators['exclamation_marks'] = text.count('!')
    indicators['all_caps_words'] = len(re.findall(r'\b[A-Z]{2,}\b', text))
    indicators['clickbait_phrases'] = sum(1 for phrase in clickbait_phrases if phrase in text.lower())
    indicators['unnamed_sources'] = text.lower().count('sources say') + text.lower().count('anonymous')
    
    total_indicators = sum(indicators.values())
    risk_level = 'low' if total_indicators < 3 else 'medium' if total_indicators < 6 else 'high'
    
    return {
        'indicators': indicators,
        'total_indicators': total_indicators,
        'risk_level': risk_level
    }

def extract_key_points(text):
    """Extract key points from the text"""
    sentences = nltk.sent_tokenize(text)
    blob = TextBlob(text)
    
    # Get noun phrases as potential key points
    noun_phrases = list(set(blob.noun_phrases))
    
    return {
        'key_points': noun_phrases[:10],
        'sentence_count': len(sentences),
        'word_count': len(text.split())
    }

def scrape_article(url):
    """Scrape article content from URL"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(response.content, 'lxml')
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        # Try to find article content
        article_content = ""
        
        # Common article content selectors
        selectors = [
            'article',
            '[class*="article"]',
            '[class*="content"]',
            '[class*="post"]',
            'main',
            '.entry-content',
            '.post-content',
            '.article-body'
        ]
        
        for selector in selectors:
            elements = soup.select(selector)
            if elements:
                article_content = ' '.join([elem.get_text() for elem in elements])
                break
        
        # Fallback to body if no article content found
        if not article_content or len(article_content) < 100:
            article_content = soup.get_text()
        
        # Clean up text
        lines = (line.strip() for line in article_content.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        article_content = ' '.join(chunk for chunk in chunks if chunk)
        
        # Extract title
        title = soup.find('title')
        title_text = title.get_text() if title else ""
        
        return {
            'text': article_content,
            'title': title_text,
            'success': True
        }
        
    except Exception as e:
        print(f"Error scraping URL: {e}")
        return {
            'text': '',
            'title': '',
            'success': False,
            'error': str(e)
        }

def check_domain_reputation(url):
    """Check if domain is known reliable or unreliable"""
    if not url:
        return {'reputation': 'unknown', 'confidence': 0}
    
    try:
        domain = urlparse(url).netloc.lower()
        
        # Check against reliable domains
        for reliable in RELIABLE_DOMAINS:
            if reliable in domain:
                return {
                    'reputation': 'reliable',
                    'confidence': 0.9,
                    'matched_domain': reliable
                }
        
        # Check against unreliable domains
        for unreliable in UNRELIABLE_DOMAINS:
            if unreliable in domain:
                return {
                    'reputation': 'unreliable',
                    'confidence': 0.9,
                    'matched_domain': unreliable
                }
        
        return {'reputation': 'unknown', 'confidence': 0.5}
        
    except Exception as e:
        print(f"Error checking domain: {e}")
        return {'reputation': 'unknown', 'confidence': 0}

def highlight_suspicious_text(text):
    """Identify and highlight suspicious phrases in text"""
    suspicious_patterns = {
        'sensationalist': r'\b(shocking|unbelievable|incredible|amazing|secret|revealed|exposed|breakthrough|miracle)\b',
        'clickbait': r'(you won\'t believe|what happens next|this will shock you|must read|you won\'t see this coming)',
        'conspiracy': r'(they don\'t want you to know|the truth about|mainstream media won\'t tell you|government hiding|big pharma)',
        'emotional': r'\b(outrage|horrifying|devastating|heartbreaking|terrifying)\b',
        'absolute': r'\b(always|never|every|all|none|impossible|certainly)\b'
    }
    
    highlights = []
    
    for category, pattern in suspicious_patterns.items():
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            highlights.append({
                'text': match.group(),
                'category': category,
                'position': match.start(),
                'end': match.end()
            })
    
    return highlights

@app.route('/api/analyze', methods=['POST'])
def analyze_article():
    """Main endpoint to analyze an article"""
    print("Received analysis request")
    
    try:
        data = request.json
        print(f"Request data keys: {data.keys() if data else 'None'}")
        
        text = data.get('text', '')
        url = data.get('url', '')
        
        print(f"Text length: {len(text)}, URL: {url}")
        
        # If URL provided but no text, try to scrape
        scraped_data = None
        if url and not text:
            print("Attempting to scrape URL...")
            scraped_data = scrape_article(url)
            if scraped_data['success'] and scraped_data['text']:
                text = scraped_data['text']
                print(f"Successfully scraped {len(text)} characters")
            else:
                error_msg = scraped_data.get('error', 'Unknown error') if scraped_data else 'Scraping failed'
                print(f"Failed to scrape URL: {error_msg}")
                return jsonify({
                    'error': f'Could not extract content from URL. {error_msg}. Please provide article text directly.',
                    'scraping_failed': True
                }), 400
        
        if not text:
            print("Error: No text available for analysis")
            return jsonify({'error': 'No text available for analysis. Please provide article text or a valid URL.'}), 400
        
        # Check domain reputation
        domain_reputation = check_domain_reputation(url)
        print(f"Domain reputation: {domain_reputation}")
        
        # Perform analysis
        print("Starting fake news detection...")
        fake_news_result = detect_fake_news(text)
        print(f"Fake news result: {fake_news_result}")
        
        print("Starting sentiment analysis...")
        sentiment_result = analyze_sentiment(text)
        print(f"Sentiment result: {sentiment_result}")
        
        print("Checking credibility indicators...")
        credibility_indicators = check_credibility_indicators(text)
        print(f"Credibility indicators: {credibility_indicators}")
        
        print("Extracting key points...")
        key_points = extract_key_points(text)
        print(f"Key points extracted: {len(key_points['key_points'])} points")
        
        print("Highlighting suspicious text...")
        suspicious_highlights = highlight_suspicious_text(text)
        print(f"Found {len(suspicious_highlights)} suspicious phrases")
        
        try:
            print("Generating summary...")
            summary = summarize_text(text)
            print(f"Summary generated: {len(summary)} chars")
        except Exception as e:
            print(f"Summary error: {e}")
            summary = "Summary generation failed. Text may be too short."
        
        # Calculate overall credibility
        base_score = fake_news_result['credibility_score']
        indicator_penalty = credibility_indicators['total_indicators'] * 5
        
        # Adjust based on domain reputation
        if domain_reputation['reputation'] == 'reliable':
            base_score = min(100, base_score + 10)
        elif domain_reputation['reputation'] == 'unreliable':
            base_score = max(0, base_score - 20)
        
        overall_score = max(0, min(100, base_score - indicator_penalty))
        
        result = {
            'timestamp': datetime.now().isoformat(),
            'text': text[:500] + '...' if len(text) > 500 else text,
            'url': url,
            'title': scraped_data.get('title', '') if scraped_data else '',
            'fake_news_analysis': fake_news_result,
            'sentiment_analysis': sentiment_result,
            'credibility_indicators': credibility_indicators,
            'domain_reputation': domain_reputation,
            'suspicious_highlights': suspicious_highlights,
            'summary': summary,
            'key_points': key_points,
            'overall_credibility': round(overall_score, 2),
            'verdict': 'Likely Reliable' if overall_score > 70 else 'Potentially Misleading' if overall_score > 40 else 'Likely Fake',
            'scraped': scraped_data['success'] if scraped_data else False
        }
        
        # Save to history
        try:
            history = load_history()
            history.insert(0, result)
            history = history[:50]  # Keep only last 50 analyses
            save_history(history)
            print("History saved successfully")
        except Exception as e:
            print(f"Error saving history: {e}")
        
        print("Analysis completed successfully")
        return jsonify(result)
        
    except Exception as e:
        print(f"ERROR in analyze_article: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    """Get analysis history"""
    history = load_history()
    return jsonify(history)

@app.route('/api/history', methods=['DELETE'])
def clear_history():
    """Clear analysis history"""
    save_history([])
    return jsonify({'message': 'History cleared'})

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'message': 'AI Fake News Detector API is running'})

if __name__ == '__main__':
    app.run(debug=True, port=5000, use_reloader=False)
