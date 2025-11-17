import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [comparison, setComparison] = useState(null)
  const [loadingComparison, setLoadingComparison] = useState(false)
  const [validation, setValidation] = useState(null)
  const [loadingValidation, setLoadingValidation] = useState(false)

  const loadComparison = async () => {
    setLoadingComparison(true)
    try {
      const response = await axios.get('/api/cdm/comparison')
      setComparison(response.data)
    } catch (err) {
      alert('Error loading comparison: ' + err.message)
    } finally {
      setLoadingComparison(false)
    }
  }

  const validateCdmSample = async () => {
    setLoadingValidation(true)
    try {
      const response = await axios.get('/api/cdm/validate')
      setValidation(response.data)
    } catch (err) {
      alert('Error validating CDM sample: ' + err.message)
    } finally {
      setLoadingValidation(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📊 CDM Implementation for Regulatory Reporting</h1>
        <p className="subtitle">ISDA CDM Validation & Compliance POC</p>
        <p className="regulatory-context">
          Digital Regulatory Reporting (DRR) using FINOS Common Domain Model
        </p>
      </header>

      <main className="main">
        <div className="comparison-card">
          <h3>🔀 Legacy Format vs Regulatory-Ready CDM</h3>
          <p className="comparison-subtitle">
            Transform legacy trade data into regulatory-compliant ISDA CDM format
          </p>
          <p className="comparison-hint">
            💡 <strong>Tip:</strong> Use Ctrl+F to search for values like "30" or "USD" to trace field mappings across formats
          </p>
          <button 
            onClick={loadComparison} 
            className="load-btn comparison-btn"
            disabled={loadingComparison}
          >
            {loadingComparison ? '⏳ Loading...' : '🎯 Load Comparison'}
          </button>

          {comparison && comparison.success && (
            <div className="comparison-container">
              <div className="comparison-side legacy-side">
                <div className="side-header">
                  <h4>📋 LEGACY FORMAT</h4>
                  <span className="format-badge legacy">{comparison.legacy.format}</span>
                </div>
                <p className="side-description">Current internal format - not regulatory compliant</p>
                <div className="stats">
                  <span className="stat-item">📏 {comparison.legacy.size.toLocaleString()} bytes</span>
                </div>
                <details className="code-details" open>
                  <summary>View Legacy FpML XML (Full)</summary>
                  <pre className="code-display xml-display">
                    {comparison.legacy.data}
                  </pre>
                </details>
              </div>

              <div className="comparison-arrow">
                <div className="arrow-icon">→</div>
                <div className="arrow-label">Transformation</div>
              </div>

              <div className="comparison-side cdm-side">
                <div className="side-header">
                  <h4>✅ REGULATORY-READY CDM</h4>
                  <span className="format-badge cdm">{comparison.cdm.format}</span>
                </div>
                <p className="side-description">Standardized format ready for regulatory submission</p>
                <div className="stats">
                  <span className="stat-item">📏 {comparison.cdm.size.toLocaleString()} bytes</span>
                </div>
                <details className="code-details" open>
                  <summary>View CDM JSON (Full)</summary>
                  <pre className="code-display json-display">
                    {JSON.stringify(JSON.parse(comparison.cdm.data), null, 2)}
                  </pre>
                </details>
              </div>
            </div>
          )}
        </div>

        <div className="validation-card">
          <h3>✅ Regulatory Compliance Validation</h3>
          <p className="validation-subtitle">
            FINOS CDM official validators (643 rules)
          </p>
          <button 
            onClick={validateCdmSample} 
            className="load-btn validate-btn"
            disabled={loadingValidation}
          >
            {loadingValidation ? '⏳ Validating...' : '🔍 Validate with FINOS CDM'}
          </button>

          {validation && validation.success && (
            <div className="validation-results">
              {validation.validationResult.isValid ? (
                <div className="validation-success">
                  <h4>✅ Regulatory Compliant!</h4>
                  <p className="success-message">
                    This data meets all ISDA CDM standards and is ready for regulatory submission
                  </p>
                </div>
              ) : (
                <div className="validation-failure">
                  <h4>⚠️ Compliance Gaps Detected</h4>
                  <p className="error-message">
                    {validation.validationResult.stats?.failures || 0} field(s) require attention before regulatory submission
                  </p>
                </div>
              )}

              <div className="validation-details">
                <div className="validation-stats">
                  <div className="stat-box">
                    <div className="stat-value">{validation.validationResult.stats?.successes || 0}</div>
                    <div className="stat-label">Compliance Rules Met</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">{validation.validationResult.stats?.failures || 0}</div>
                    <div className="stat-label">Gaps Requiring Review</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-value">{validation.validationResult.stats?.totalValidations || 0}</div>
                    <div className="stat-label">Total CDM Rules</div>
                  </div>
                </div>

                {validation.validationResult.qualifications && validation.validationResult.qualifications.length > 0 && (
                  <div className="qualifications-section">
                    <h5>🎯 Trade Qualifications</h5>
                    <div className="qualifications-list">
                      {validation.validationResult.qualifications.map((qual, idx) => (
                        <div key={idx} className={`qualification-item ${qual.success ? 'success' : 'failed'}`}>
                          <span className="qual-icon">{qual.success ? '✅' : '❌'}</span>
                          <span className="qual-type">{qual.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {validation.validationResult.validationMessage && (
                  <div className="validation-message">
                    <p>{validation.validationResult.validationMessage}</p>
                  </div>
                )}

                {validation.validationResult.validationErrors && validation.validationResult.validationErrors.length > 0 && (
                  <details className="error-details">
                    <summary>View Validation Errors</summary>
                    <div className="errors-list">
                      {validation.validationResult.validationErrors.map((error, idx) => (
                        <div key={idx} className="error-item">
                          <div className="error-path">{error.path}</div>
                          <div className="error-message">{error.message}</div>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              <div className="validation-proof">
                <p className="proof-text">
                  ✅ <strong>Validated using FINOS CDM v{validation.validationResult.cdmVersion || '6.0.0'} official validators</strong>
                </p>
              </div>
            </div>
          )}
        </div>

      </main>

      <footer className="footer">
        <p>RiskCare Inc. | POC for Sales Demo</p>
      </footer>
    </div>
  )
}

export default App

