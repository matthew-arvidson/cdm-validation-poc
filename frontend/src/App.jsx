import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [comparison, setComparison] = useState(null)
  const [loadingComparison, setLoadingComparison] = useState(false)
  const [csvIngestion, setCsvIngestion] = useState(null)
  const [loadingCsvIngestion, setLoadingCsvIngestion] = useState(false)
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

  const loadCsvIngestion = async () => {
    setLoadingCsvIngestion(true)
    try {
      const response = await axios.get('/api/cdm/csv-ingestion')
      setCsvIngestion(response.data)
    } catch (err) {
      alert('Error loading CSV ingestion: ' + err.message)
    } finally {
      setLoadingCsvIngestion(false)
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

        <div className="csv-ingestion-card">
          <h3>🎯 CSV Ingestion - Real World Flexibility</h3>
          <p className="csv-subtitle">
            Import from ANY format - Not just industry standards
          </p>
          <p className="csv-hint">
            💡 <strong>Business Value:</strong> Same validated CDM output whether you send FpML XML, CSV exports, or custom formats
          </p>
          <button 
            onClick={loadCsvIngestion} 
            className="load-btn csv-btn"
            disabled={loadingCsvIngestion}
          >
            {loadingCsvIngestion ? '⏳ Loading...' : '📊 Demo CSV Ingestion'}
          </button>

          {csvIngestion && csvIngestion.success && (
            <div className="csv-container">
              <div className="csv-comparison">
                <div className="csv-side input-side">
                  <div className="side-header">
                    <h4>📋 CSV INPUT</h4>
                    <span className="format-badge csv">{csvIngestion.csvInput.format}</span>
                  </div>
                  <p className="side-description">{csvIngestion.csvInput.description}</p>
                  <div className="stats">
                    <span className="stat-item">📏 {csvIngestion.csvInput.recordCount} trade(s)</span>
                  </div>
                  <details className="code-details" open>
                    <summary>View CSV Data (Simple Format)</summary>
                    <pre className="code-display csv-display">
                      {csvIngestion.csvInput.data}
                    </pre>
                  </details>
                </div>

                <div className="comparison-arrow">
                  <div className="arrow-icon">→</div>
                  <div className="arrow-label">Transform & Validate</div>
                </div>

                <div className="csv-side output-side">
                  <div className="side-header">
                    <h4>✅ CDM OUTPUT</h4>
                    <span className="format-badge cdm">{csvIngestion.cdmOutput.format}</span>
                  </div>
                  <p className="side-description">{csvIngestion.cdmOutput.description}</p>
                  <div className="stats">
                    {csvIngestion.validation && csvIngestion.validation.isValid && (
                      <span className="stat-item validation-badge">✅ Validated</span>
                    )}
                  </div>
                  <details className="code-details">
                    <summary>View CDM JSON (Validated Output)</summary>
                    <pre className="code-display json-display">
                      {JSON.stringify(JSON.parse(csvIngestion.cdmOutput.data), null, 2)}
                    </pre>
                  </details>
                </div>
              </div>

              {csvIngestion.validation && (
                <div className="csv-validation-results">
                  {csvIngestion.validation.isValid ? (
                    <div className="validation-success">
                      <h4>✅ CSV Data Successfully Validated!</h4>
                      <p className="success-message">
                        CSV input transformed to CDM and validated against all ISDA standards
                      </p>
                    </div>
                  ) : (
                    <div className="validation-failure">
                      <h4>⚠️ Validation Issues Detected</h4>
                      <p className="error-message">
                        {csvIngestion.validation.stats?.failures || 0} validation issue(s) found in transformed data
                      </p>
                    </div>
                  )}

                  <div className="validation-details">
                    <div className="validation-stats">
                      <div className="stat-box">
                        <div className="stat-value">{csvIngestion.validation.stats?.successes || 0}</div>
                        <div className="stat-label">CDM Rules Passed</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-value">{csvIngestion.validation.stats?.failures || 0}</div>
                        <div className="stat-label">Rules Failed</div>
                      </div>
                      <div className="stat-box">
                        <div className="stat-value">{csvIngestion.validation.stats?.totalValidations || 0}</div>
                        <div className="stat-label">Total Rules Checked</div>
                      </div>
                    </div>

                    {csvIngestion.validation.qualifications && csvIngestion.validation.qualifications.length > 0 && (
                      <div className="qualifications-section">
                        <h5>🎯 Trade Qualifications</h5>
                        <div className="qualifications-list">
                          {csvIngestion.validation.qualifications.map((qual, idx) => (
                            <div key={idx} className={`qualification-item ${qual.success ? 'success' : 'failed'}`}>
                              <span className="qual-icon">{qual.success ? '✅' : '❌'}</span>
                              <span className="qual-type">{qual.type}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {csvIngestion.analysis && (
                      <div className="compliance-analysis">
                        <h5>📊 CDM Validation Analysis</h5>
                        
                        <div className="analysis-summary-simple">
                          <p className="validation-summary-text">{csvIngestion.analysis.summary}</p>
                        </div>

                        {csvIngestion.analysis.validatedAreas && (
                          <details className="validated-areas-details" open>
                            <summary>📋 Validated CDM Fields ({csvIngestion.analysis.validatedAreas.length})</summary>
                            <div className="validated-areas-list">
                              {csvIngestion.analysis.validatedAreas.map((area, idx) => (
                                <div key={idx} className="validated-area-item">
                                  <div className="area-name">{area.area}</div>
                                  <div className="area-field-name">{area.cdmField}</div>
                                  <div className="area-references">
                                    <div className="reference-row">
                                      <span className="reference-label">CDM Schema:</span>
                                      <a href={area.cdmSource} target="_blank" rel="noopener noreferrer" className="reference-link">
                                        {area.regulatorySpec} →
                                      </a>
                                    </div>
                                    <div className="reference-row">
                                      <span className="reference-label">Regulation:</span>
                                      <a href={area.regulatorySource} target="_blank" rel="noopener noreferrer" className="reference-link">
                                        {area.regulatorySpec} →
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}

                        {csvIngestion.analysis.failureDetails && csvIngestion.analysis.failureDetails.length > 0 && (
                          <details className="failure-guidance-details" open>
                            <summary>⚠️ Validation Failures Explained ({csvIngestion.analysis.failureDetails.length})</summary>
                            <div className="failure-guidance-list">
                              {csvIngestion.analysis.failureDetails.map((failure, idx) => (
                                <div key={idx} className="guidance-item">
                                  <div className="guidance-rule-name">{failure.rule}</div>
                                  <div className="guidance-type-badge">{failure.type}</div>
                                  <div className="guidance-description">{failure.description}</div>
                                  <div className="guidance-impact">
                                    <strong>Impact:</strong> {failure.impact}
                                  </div>
                                  {failure.source && (
                                    <div className="guidance-source">
                                      <a href={failure.source} target="_blank" rel="noopener noreferrer" className="source-link">
                                        📖 View Rule in FINOS CDM →
                                      </a>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    )}

                    {csvIngestion.validation.validationMessage && (
                      <div className="validation-message">
                        <p>{csvIngestion.validation.validationMessage}</p>
                      </div>
                    )}

                    {csvIngestion.validation.validationErrors && csvIngestion.validation.validationErrors.length > 0 && (
                      <details className="error-details">
                        <summary>📋 View Validation Errors ({csvIngestion.validation.validationErrors.length})</summary>
                        <div className="errors-list">
                          {csvIngestion.validation.validationErrors.map((error, idx) => (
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
                      ✅ <strong>Validated using FINOS CDM v{csvIngestion.validation.cdmVersion || '6.0.0'} official validators</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="csv-message-box">
                <p className="success-message">
                  {csvIngestion.message}
                </p>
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

