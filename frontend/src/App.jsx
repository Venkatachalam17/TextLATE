import { useEffect, useState } from 'react'
import textlateIcon from './assets/textlate-icon.png'
import './App.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

function App() {
  const [languages, setLanguages] = useState([])
  const [sourceLang, setSourceLang] = useState('auto')
  const [targetLang, setTargetLang] = useState('ta')
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function loadLanguages() {
      try {
        const response = await fetch(`${API_URL}/api/languages`)
        if (!response.ok) {
          throw new Error('Could not load languages.')
        }

        const data = await response.json()
        setLanguages([
          { code: 'auto', name: 'Auto-detect' },
          ...data.languages,
        ])
      } catch {
        setError(`Cannot connect to the backend at ${API_URL}.`)
      }
    }

    loadLanguages()
  }, [])

  async function translateText() {
    const text = sourceText.trim()
    if (!text) {
      setError('Please enter text to translate.')
      return
    }

    setIsLoading(true)
    setError('')
    setTranslatedText('')

    try {
      const response = await fetch(`${API_URL}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          source_lang: sourceLang,
          target_lang: targetLang,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Translation failed.')
      }

      setTranslatedText(data.translated_text)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  function swapLanguages() {
    if (sourceLang === 'auto') {
      return
    }

    setSourceLang(targetLang)
    setTargetLang(sourceLang)
    setSourceText(translatedText)
    setTranslatedText(sourceText)
  }

  async function copyTranslation() {
    if (!translatedText) {
      return
    }

    await navigator.clipboard.writeText(translatedText)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main className="page-wrapper">
      <section className="translator-card">
        <header className="card-header">
          <div className="brand-group">
            <img
              className="brand-icon"
              src={textlateIcon}
              alt="TextLATE translation logo"
            />
            <div className="brand-copy">
              <h1 className="brand-title">TextLATE</h1>
              <p className="brand-subtitle">Fast and simple translation</p>
            </div>
          </div>
          <span className="lang-count-pill">
            {languages.length ? `${languages.length - 1} languages` : 'Loading...'}
          </span>
        </header>

        <div className="controls-bar">
          <label className="select-wrapper">
            <span className="select-label">From</span>
            <select
              className="lang-select"
              value={sourceLang}
              onChange={(event) => setSourceLang(event.target.value)}
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.name}
                </option>
              ))}
            </select>
          </label>

          <button
            className="swap-btn"
            type="button"
            onClick={swapLanguages}
            disabled={sourceLang === 'auto'}
            aria-label="Swap languages"
            title="Swap languages"
          >
            ⇄
          </button>

          <label className="select-wrapper">
            <span className="select-label">To</span>
            <select
              className="lang-select"
              value={targetLang}
              onChange={(event) => setTargetLang(event.target.value)}
            >
              {languages
                .filter((language) => language.code !== 'auto')
                .map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <div className="panels-grid">
          <div className="text-panel">
            <div className="panel-top">
              <span className="panel-tag">Source text</span>
              {sourceText && (
                <button
                  className="clear-btn"
                  type="button"
                  onClick={() => {
                    setSourceText('')
                    setTranslatedText('')
                    setError('')
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              className="source-textarea"
              value={sourceText}
              onChange={(event) => setSourceText(event.target.value)}
              placeholder="Enter text to translate..."
              maxLength={5000}
            />
            <div className="panel-bottom">
              <span className="char-count">{sourceText.length} / 5000</span>
            </div>
          </div>

          <div className="text-panel output-panel">
            <div className="panel-top">
              <span className="panel-tag">Translation</span>
            </div>
            <div className={`translated-box ${translatedText ? '' : 'placeholder-text'}`}>
              {translatedText || 'Your translation will appear here.'}
            </div>
            <div className="panel-bottom">
              <span className="char-count">{translatedText.length} characters</span>
              <button
                className={`copy-btn ${copied ? 'copied' : ''}`}
                type="button"
                onClick={copyTranslation}
                disabled={!translatedText}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <footer className="card-footer">
          <span className="error-msg" role="alert">
            {error}
          </span>
          <button
            className="translate-btn"
            type="button"
            onClick={translateText}
            disabled={isLoading || !sourceText.trim()}
          >
            {isLoading ? 'Translating...' : 'Translate'}
          </button>
        </footer>
      </section>
    </main>
  )
}

export default App