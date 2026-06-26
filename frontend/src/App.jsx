import React, { useState, useEffect } from 'react'
import { 
  Shield, 
  FileText, 
  History, 
  BookOpen, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Loader2,
  TrendingUp,
  Eye,
  Brain,
  Clock,
  Trash2
} from 'lucide-react'

function App() {
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [activeTab, setActiveTab] = useState('analyze')

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await fetch('/api/history')
      const data = await response.json()
      setHistory(data)
    } catch (error) {
      console.error('Error fetching history:', error)
    }
  }

  const analyzeArticle = async () => {
    if (!text.trim()) {
      alert('Please enter some text to analyze')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, url }),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setResult(data)
      fetchHistory()
    } catch (error) {
      console.error('Error analyzing article:', error)
      alert(`Error analyzing article: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = async () => {
    try {
      await fetch('/api/history', { method: 'DELETE' })
      setHistory([])
    } catch (error) {
      console.error('Error clearing history:', error)
    }
  }

  const loadFromHistory = (item) => {
    setText(item.text)
    setResult(item)
    setActiveTab('analyze')
  }

  const getCredibilityColor = (score) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCredibilityBgColor = (score) => {
    if (score >= 70) return 'bg-green-100'
    if (score >= 40) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  const getVerdictIcon = (verdict) => {
    if (verdict === 'Likely Reliable') return <CheckCircle className="w-6 h-6 text-green-600" />
    if (verdict === 'Potentially Misleading') return <AlertTriangle className="w-6 h-6 text-yellow-600" />
    return <XCircle className="w-6 h-6 text-red-600" />
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">AI Fake News Detector</h1>
                <p className="text-sm text-slate-600">Empowering students with truth</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('analyze')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'analyze'
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FileText className="w-5 h-5 inline mr-2" />
                Analyze
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'history'
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <History className="w-5 h-5 inline mr-2" />
                History
              </button>
              <button
                onClick={() => setActiveTab('resources')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'resources'
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <BookOpen className="w-5 h-5 inline mr-2" />
                Resources
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'analyze' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <div className="card">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-600" />
                Article Analysis
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Article URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/article"
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Article Text
                  </label>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste the article text here to analyze its credibility..."
                    className="input-field h-64 resize-none"
                  />
                </div>
                
                <button
                  onClick={analyzeArticle}
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5" />
                      Analyze Article
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Results Section */}
            {result && (
              <div className="space-y-4">
                {/* Verdict Card */}
                <div className={`card ${getCredibilityBgColor(result.overall_credibility)}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      {getVerdictIcon(result.verdict)}
                      Analysis Result
                    </h2>
                    <span className={`text-3xl font-bold ${getCredibilityColor(result.overall_credibility)}`}>
                      {result.overall_credibility}%
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-slate-700">{result.verdict}</p>
                  <p className="text-sm text-slate-600 mt-1">Overall Credibility Score</p>
                </div>

                {/* Fake News Analysis */}
                <div className="card">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary-600" />
                    AI Detection Analysis
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600">Real Probability</p>
                      <p className="text-2xl font-bold text-green-600">
                        {result.fake_news_analysis.real_probability}%
                      </p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600">Fake Probability</p>
                      <p className="text-2xl font-bold text-red-600">
                        {result.fake_news_analysis.fake_probability}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Domain Reputation */}
                {result.domain_reputation && (
                  <div className="card">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-primary-600" />
                      Source Reputation
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Domain Reputation</span>
                        <span className={`badge ${
                          result.domain_reputation.reputation === 'reliable' ? 'badge-success' :
                          result.domain_reputation.reputation === 'unreliable' ? 'badge-danger' :
                          'badge-warning'
                        }`}>
                          {result.domain_reputation.reputation.toUpperCase()}
                        </span>
                      </div>
                      {result.domain_reputation.matched_domain && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600">Matched Domain</span>
                          <span className="font-semibold">{result.domain_reputation.matched_domain}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Confidence</span>
                        <span className="font-semibold">{Math.round(result.domain_reputation.confidence * 100)}%</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Credibility Indicators */}
                <div className="card">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-primary-600" />
                    Credibility Indicators
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Risk Level</span>
                      <span className={`badge ${
                        result.credibility_indicators.risk_level === 'low' ? 'badge-success' :
                        result.credibility_indicators.risk_level === 'medium' ? 'badge-warning' :
                        'badge-danger'
                      }`}>
                        {result.credibility_indicators.risk_level.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Sensationalist Words</span>
                      <span className="font-semibold">{result.credibility_indicators.indicators.sensationalist_words}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Exclamation Marks</span>
                      <span className="font-semibold">{result.credibility_indicators.indicators.exclamation_marks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">All Caps Words</span>
                      <span className="font-semibold">{result.credibility_indicators.indicators.all_caps_words}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Clickbait Phrases</span>
                      <span className="font-semibold">{result.credibility_indicators.indicators.clickbait_phrases}</span>
                    </div>
                  </div>
                </div>

                {/* Suspicious Text Highlights */}
                {result.suspicious_highlights && result.suspicious_highlights.length > 0 && (
                  <div className="card">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-primary-600" />
                      Suspicious Phrases Detected
                    </h3>
                    <div className="space-y-2">
                      {result.suspicious_highlights.slice(0, 10).map((highlight, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-red-50 rounded border border-red-200">
                          <span className="text-red-800 font-medium">"{highlight.text}"</span>
                          <span className="badge badge-danger text-xs">{highlight.category}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sentiment Analysis */}
                <div className="card">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary-600" />
                    Sentiment Analysis
                  </h3>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Detected Sentiment</span>
                    <span className="badge badge-success">{result.sentiment_analysis.sentiment}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-slate-600">Confidence</span>
                    <span className="font-semibold">{result.sentiment_analysis.confidence}%</span>
                  </div>
                </div>

                {/* Summary */}
                <div className="card">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary-600" />
                    AI Summary
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{result.summary}</p>
                </div>

                {/* Key Points */}
                <div className="card">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-primary-600" />
                    Key Points Extracted
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {result.key_points.key_points.map((point, index) => (
                      <span key={index} className="badge bg-primary-100 text-primary-800">
                        {point}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 text-sm text-slate-600">
                    <span className="font-semibold">{result.key_points.sentence_count}</span> sentences • 
                    <span className="font-semibold ml-1">{result.key_points.word_count}</span> words
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <History className="w-5 h-5 text-primary-600" />
                Analysis History
              </h2>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="btn-secondary flex items-center gap-2 text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear History
                </button>
              )}
            </div>
            
            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Clock className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p>No analysis history yet</p>
                <p className="text-sm">Analyze an article to see it here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item, index) => (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-lg p-4 hover:border-primary-300 transition-colors cursor-pointer"
                    onClick={() => loadFromHistory(item)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-lg font-bold ${getCredibilityColor(item.overall_credibility)}`}>
                        {item.overall_credibility}% Credibility
                      </span>
                      <span className={`badge ${
                        item.verdict === 'Likely Reliable' ? 'badge-success' :
                        item.verdict === 'Potentially Misleading' ? 'badge-warning' :
                        'badge-danger'
                      }`}>
                        {item.verdict}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm line-clamp-2">{item.text}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="card">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-600" />
              Educational Resources
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-6 rounded-lg">
                <h3 className="font-bold text-slate-800 mb-3">Identifying Fake News</h3>
                <ul className="space-y-2 text-slate-600 text-sm">
                  <li>• Check the source and author credibility</li>
                  <li>• Look for sensationalist language and excessive punctuation</li>
                  <li>• Verify claims with multiple reliable sources</li>
                  <li>• Be wary of articles that evoke strong emotions</li>
                  <li>• Check the publication date for outdated information</li>
                </ul>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-lg">
                <h3 className="font-bold text-slate-800 mb-3">Reliable News Sources</h3>
                <ul className="space-y-2 text-slate-600 text-sm">
                  <li>• Established newspapers with editorial standards</li>
                  <li>• Academic and research institutions</li>
                  <li>• Government websites with .gov domains</li>
                  <li>• Peer-reviewed journals</li>
                  <li>• Fact-checking organizations like Snopes, FactCheck.org</li>
                </ul>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-lg">
                <h3 className="font-bold text-slate-800 mb-3">Red Flags to Watch For</h3>
                <ul className="space-y-2 text-slate-600 text-sm">
                  <li>• Clickbait headlines that promise shocking revelations</li>
                  <li>• Articles without named sources or authors</li>
                  <li>• Content that confirms your existing biases</li>
                  <li>• Poor grammar and spelling errors</li>
                  <li>• Websites that mimic legitimate news sources</li>
                </ul>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-lg">
                <h3 className="font-bold text-slate-800 mb-3">How This Tool Works</h3>
                <ul className="space-y-2 text-slate-600 text-sm">
                  <li>• Uses AI models trained on vast datasets</li>
                  <li>• Analyzes language patterns and credibility indicators</li>
                  <li>• Detects sensationalist and clickbait content</li>
                  <li>• Provides sentiment analysis and summarization</li>
                  <li>• Offers a comprehensive credibility score</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
              <p className="text-sm text-primary-800">
                <strong>Remember:</strong> This AI tool is designed to assist in identifying potentially misleading content, but always use your own critical thinking and verify information with multiple reliable sources.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-slate-600 text-sm">
          <p>AI Fake News Detector - Built for Students</p>
          <p className="mt-1">Using advanced AI to promote media literacy and critical thinking</p>
        </div>
      </footer>
    </div>
  )
}

export default App
