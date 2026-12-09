import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AIHealthInsights.css";

function AIHealthInsights() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patientName: "",
    age: "",
    symptoms: "",
    medicalNotes: "",
  });

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAnalyze = (e) => {
    e.preventDefault();

    if (
      !formData.patientName ||
      !formData.age ||
      !formData.symptoms
    ) {
      alert("Please enter patient name, age and symptoms.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);

    setTimeout(() => {
      const symptoms = formData.symptoms.toLowerCase();

      let riskLevel = "Low";
      let riskClass = "low";
      let summary =
        "Based on the provided symptoms, the current information suggests a low level of immediate risk.";
      let recommendation =
        "Monitor symptoms, maintain proper hydration and rest. Consult a healthcare professional if symptoms continue or worsen.";

      if (
        symptoms.includes("chest pain") ||
        symptoms.includes("difficulty breathing") ||
        symptoms.includes("unconscious")
      ) {
        riskLevel = "High";
        riskClass = "high";
        summary =
          "The reported symptoms may indicate a potentially serious health condition and require immediate medical attention.";
        recommendation =
          "Seek emergency medical care immediately. Do not rely only on this AI analysis.";
      } else if (
        symptoms.includes("fever") ||
        symptoms.includes("dizziness") ||
        symptoms.includes("vomiting") ||
        symptoms.includes("severe pain")
      ) {
        riskLevel = "Medium";
        riskClass = "medium";
        summary =
          "The reported symptoms may require medical evaluation depending on severity, duration and patient history.";
        recommendation =
          "Schedule a consultation with a qualified healthcare professional, especially if symptoms worsen or persist.";
      }

      setAnalysis({
        riskLevel,
        riskClass,
        summary,
        recommendation,
        analyzedAt: new Date().toLocaleString(),
      });

      setIsAnalyzing(false);
    }, 1500);
  };

  const handleClear = () => {
    setFormData({
      patientName: "",
      age: "",
      symptoms: "",
      medicalNotes: "",
    });

    setAnalysis(null);
  };

  return (
    <div className="ai-health-page">
      <header className="ai-health-header">
        <div>
          <p className="ai-health-subtitle">
            AI-POWERED HEALTH ANALYSIS
          </p>

          <h1>AI Health Insights 🤖</h1>

          <p>
            Enter patient information and symptoms for an AI-powered
            preliminary health analysis.
          </p>
        </div>

        <button
          className="back-dashboard-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Dashboard
        </button>
      </header>

      <div className="ai-health-grid">
        {/* INPUT FORM */}
        <section className="ai-input-card">
          <h2>Patient Information</h2>
          <p>Enter the available health details below.</p>

          <form onSubmit={handleAnalyze}>
            <div className="ai-form-group">
              <label>Patient Name</label>
              <input
                type="text"
                name="patientName"
                placeholder="Enter patient name"
                value={formData.patientName}
                onChange={handleChange}
              />
            </div>

            <div className="ai-form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                placeholder="Enter patient age"
                value={formData.age}
                onChange={handleChange}
              />
            </div>

            <div className="ai-form-group">
              <label>Symptoms</label>
              <textarea
                name="symptoms"
                placeholder="Example: Fever, headache, dizziness..."
                value={formData.symptoms}
                onChange={handleChange}
              />
            </div>

            <div className="ai-form-group">
              <label>Medical Notes (Optional)</label>
              <textarea
                name="medicalNotes"
                placeholder="Enter medical history or additional notes..."
                value={formData.medicalNotes}
                onChange={handleChange}
              />
            </div>

            <div className="ai-form-actions">
              <button
                type="button"
                className="clear-ai-button"
                onClick={handleClear}
              >
                Clear
              </button>

              <button
                type="submit"
                className="analyze-ai-button"
                disabled={isAnalyzing}
              >
                {isAnalyzing
                  ? "🤖 Analyzing..."
                  : "🤖 Analyze with AI"}
              </button>
            </div>
          </form>
        </section>

        {/* AI RESULT */}
        <section className="ai-result-card">
          <div className="ai-result-header">
            <div>
              <p>AI ANALYSIS RESULT</p>
              <h2>Health Insight</h2>
            </div>

            <div className="ai-result-icon">🤖</div>
          </div>

          {!analysis && !isAnalyzing && (
            <div className="empty-ai-result">
              <div className="empty-ai-icon">🩺</div>
              <h3>No Analysis Yet</h3>
              <p>
                Enter patient details and click "Analyze with AI"
                to generate health insights.
              </p>
            </div>
          )}

          {isAnalyzing && (
            <div className="ai-loading">
              <div className="ai-spinner"></div>
              <h3>Analyzing Health Information...</h3>
              <p>
                AI is reviewing the symptoms and available patient data.
              </p>
            </div>
          )}

          {analysis && (
            <div className="ai-analysis-result">
              <div className={`risk-box ${analysis.riskClass}`}>
                <span>Risk Level</span>
                <strong>{analysis.riskLevel}</strong>
              </div>

              <div className="analysis-section">
                <h3>AI Summary</h3>
                <p>{analysis.summary}</p>
              </div>

              <div className="analysis-section">
                <h3>Recommendation</h3>
                <p>{analysis.recommendation}</p>
              </div>

              <div className="analysis-disclaimer">
                ⚠️ This AI analysis is for preliminary informational
                purposes only and is not a medical diagnosis.
              </div>

              <p className="analysis-time">
                Analyzed: {analysis.analyzedAt}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AIHealthInsights;