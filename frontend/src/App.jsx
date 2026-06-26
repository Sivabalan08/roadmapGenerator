import React, { useState } from 'react';
import PlannerForm from './components/PlannerForm';
import StudyPlanDisplay from './components/StudyPlanDisplay';
import { Loader2, AlertCircle } from 'lucide-react';

function App() {
  const [studyPlan, setStudyPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [inputs, setInputs] = useState(null);

  const handleStartGeneration = () => {
    setIsGenerating(true);
    setError(null);
    setStudyPlan(null);
  };

  const handleGenerationSuccess = (plan, submittedInputs) => {
    setStudyPlan(plan);
    setInputs(submittedInputs);
    setIsGenerating(false);
  };

  const handleGenerationFailure = (errMessage) => {
    setError(errMessage);
    setIsGenerating(false);
  };

  const handleReset = () => {
    setStudyPlan(null);
    setInputs(null);
    setError(null);
  };

  return (
    <div className="container">
      {isGenerating && (
        <div className="glass-panel text-center py-5">
          <Loader2 className="spinner text-primary" size={50} style={{ margin: '0 auto 1.5rem auto', animation: 'spin 1.5s linear infinite' }} />
          <h2>Designing Your Study Plan</h2>
          <p className="subtitle">Consulting DeepSeek AI to synthesize your custom syllabus...</p>
        </div>
      )}

      {error && !isGenerating && (
        <div className="glass-panel text-center py-5">
          <AlertCircle className="text-accent" size={50} style={{ margin: '0 auto 1.5rem auto' }} />
          <h2 className="text-accent">API Generation Failed</h2>
          <p className="subtitle">{error}</p>
          <button className="btn-submit" style={{ maxWidth: '200px', margin: '2rem auto 0 auto' }} onClick={handleReset}>
            Go Back
          </button>
        </div>
      )}

      {!isGenerating && !studyPlan && !error && (
        <PlannerForm 
          onStart={handleStartGeneration}
          onSuccess={handleGenerationSuccess}
          onFailure={handleGenerationFailure}
        />
      )}

      {studyPlan && !isGenerating && !error && (
        <StudyPlanDisplay 
          plan={studyPlan} 
          inputs={inputs}
          onBack={handleReset} 
        />
      )}
    </div>
  );
}

export default App;
