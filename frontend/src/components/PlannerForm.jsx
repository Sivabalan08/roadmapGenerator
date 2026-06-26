import React, { useState } from 'react';
import { BookOpen, Calendar, GraduationCap, Target, ArrowRight } from 'lucide-react';

const PlannerForm = ({ onStart, onSuccess, onFailure }) => {
  const [formData, setFormData] = useState({
    topicName: '',
    studyDuration: '',
    currentLevel: '',
    targetLevel: ''
  });

  const [errors, setErrors] = useState({});

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.topicName.trim()) {
      newErrors.topicName = "Target Topic is required";
    } else if (formData.topicName.trim().length < 3) {
      newErrors.topicName = "Topic must be at least 3 characters";
    }

    if (!formData.studyDuration.trim()) {
      newErrors.studyDuration = "Study Duration is required";
    } else if (formData.studyDuration.trim().length < 2) {
      newErrors.studyDuration = "Duration must be at least 2 characters";
    }

    if (!formData.currentLevel) {
      newErrors.currentLevel = "Please select your current level";
    }

    if (!formData.targetLevel) {
      newErrors.targetLevel = "Please select your target level";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    onStart();

    try {
      const response = await fetch('http://localhost:5000/api/study-plans/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to generate study plan');
      }

      onSuccess(result.data, formData);
    } catch (error) {
      console.error('Error generating study plan:', error);
      onFailure(error.message || 'Unable to connect to the backend server. Please verify it is running.');
    }
  };

  return (
    <div className="glass-panel">
      <h1>Study Architect</h1>
      <p className="subtitle">Design your optimal learning path powered by DeepSeek AI</p>

      <form onSubmit={handleSubmit}>
        {/* Topic Input */}
        <div className="form-group">
          <label htmlFor="topicName">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={18} /> Target Topic
            </span>
          </label>
          <input
            type="text"
            id="topicName"
            name="topicName"
            value={formData.topicName}
            onChange={handleTextChange}
            placeholder="e.g. Advanced Rust Systems"
          />
          {errors.topicName && <p className="error-text">{errors.topicName}</p>}
        </div>

        {/* Simplified Study Duration Input */}
        <div className="form-group">
          <label htmlFor="studyDuration">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} /> Study Duration
            </span>
          </label>
          <input
            type="text"
            id="studyDuration"
            name="studyDuration"
            value={formData.studyDuration}
            onChange={handleTextChange}
            placeholder="e.g. 4 weeks, 15 days, 2 months"
          />
          {errors.studyDuration && <p className="error-text">{errors.studyDuration}</p>}
        </div>

        {/* Current Knowledge Level */}
        <div className="form-group">
          <label>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GraduationCap size={18} /> Current Knowledge Level
            </span>
          </label>
          <div className="radio-group">
            {['Beginner', 'Intermediate', 'Advanced'].map(level => (
              <label key={`curr-${level}`} className={`radio-label ${formData.currentLevel === level ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="currentLevel"
                  value={level}
                  checked={formData.currentLevel === level}
                  onChange={handleTextChange}
                />
                <span>{level}</span>
              </label>
            ))}
          </div>
          {errors.currentLevel && <p className="error-text">{errors.currentLevel}</p>}
        </div>

        {/* Target Knowledge Level */}
        <div className="form-group">
          <label>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={18} /> Target Knowledge Level
            </span>
          </label>
          <div className="radio-group">
            {['Beginner', 'Intermediate', 'Advanced'].map(level => (
              <label key={`targ-${level}`} className={`radio-label ${formData.targetLevel === level ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="targetLevel"
                  value={level}
                  checked={formData.targetLevel === level}
                  onChange={handleTextChange}
                />
                <span>{level}</span>
              </label>
            ))}
          </div>
          {errors.targetLevel && <p className="error-text">{errors.targetLevel}</p>}
        </div>

        {/* Submit button */}
        <button type="submit" className="btn-submit">
          Generate Plan <ArrowRight size={20} style={{ marginLeft: '8px' }} />
        </button>
      </form>
    </div>
  );
};

export default PlannerForm;
