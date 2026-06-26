import React, { useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Award, Clock, Calendar, CheckSquare, Lightbulb } from 'lucide-react';

const StudyPlanDisplay = ({ plan, inputs, onBack }) => {
  const [activeWeek, setActiveWeek] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch('http://localhost:5000/api/study-plans/download-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputs),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF document');
      }

      // Convert response binary stream to file blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const safeTopic = plan.topic
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      link.setAttribute('download', `${safeTopic}-study-plan.pdf`);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Unable to download PDF. Please check that the server is online.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '900px', margin: '2rem auto' }}>
      {/* Header and Download controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <button 
          onClick={onBack} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            background: 'transparent', 
            border: 'none', 
            color: 'var(--text-light)', 
            cursor: 'pointer', 
            fontSize: '1rem',
            padding: 0
          }}
        >
          <ArrowLeft size={20} /> Back to Architect
        </button>

        <button 
          className="btn-submit" 
          onClick={handleDownloadPDF} 
          disabled={isDownloading} 
          style={{ 
            width: 'auto', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            padding: '0.6rem 1.2rem', 
            marginTop: 0 
          }}
        >
          <Download size={18} /> {isDownloading ? 'Downloading PDF...' : 'Download PDF Plan'}
        </button>
      </div>

      {/* Main Core Overview Card */}
      <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>{plan.topic}</h1>
        
        <div style={{ display: 'flex', gap: '1rem', margin: '1rem 0', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-card)', padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem' }}>
            <Award size={16} className="text-accent" /> Level: {plan.currentLevel} ➔ {plan.targetLevel}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-card)', padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem' }}>
            <Calendar size={16} className="text-secondary" /> Duration: {plan.duration}
          </div>
        </div>

        <p style={{ fontSize: '1.05rem', lineHeight: '1.6', color: 'var(--text-dark)', marginTop: '1.2rem' }}>
          {plan.overview}
        </p>
      </div>

      {/* Weekly Accordion Breakdown */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.3rem', marginBottom: '1.2rem', color: 'var(--primary)' }}>
          <Clock size={20} className="text-secondary" /> Weekly Learning Modules
        </h3>

        {/* Weekly Tabs Navigation */}
        <div className="week-tabs" style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid var(--border)', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
          {plan.weeks.map(week => (
            <button
              key={week.weekNumber}
              onClick={() => setActiveWeek(week.weekNumber)}
              style={{
                background: 'transparent',
                border: 'none',
                borderBottom: activeWeek === week.weekNumber ? '3px solid var(--primary)' : '3px solid transparent',
                padding: '0.8rem 1.2rem',
                fontSize: '1rem',
                fontWeight: 'bold',
                color: activeWeek === week.weekNumber ? 'var(--primary)' : 'var(--text-light)',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Week {week.weekNumber}
            </button>
          ))}
        </div>

        {/* Active Week Display Area */}
        {plan.weeks.map(week => {
          if (week.weekNumber !== activeWeek) return null;
          return (
            <div key={week.weekNumber}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--text-dark)', borderLeft: '3.5px solid var(--secondary)', paddingLeft: '0.8rem', lineHeight: '1.4' }}>
                <span style={{ fontWeight: 'normal', color: 'var(--text-light)' }}>Focus: </span>{week.focus}
              </h4>

              {/* Daily breakdown Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {week.days.map(day => (
                  <div key={day.dayNumber} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', borderBottom: '1px dashed var(--border)', paddingBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--secondary)' }}>Day {day.dayNumber} - {day.title}</span>
                      <span style={{ background: 'var(--border)', fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: 'bold' }}>{day.estimatedHours} hrs</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {day.tasks.map((task, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.95rem', color: 'var(--text-dark)' }}>
                          <CheckSquare size={15} className="text-light" style={{ marginTop: '3.5px', flexShrink: 0, color: 'var(--primary)' }} />
                          <span>{task}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid of Resources and Success Tips */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
        
        {/* Resources Column */}
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.2rem', color: 'var(--primary)' }}>
            Recommended Resources
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {plan.resources.map((res, idx) => (
              <div key={idx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 'bold', letterSpacing: '0.5px' }}>{res.category}</span>
                <h5 style={{ margin: '0.2rem 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--text-dark)' }}>{res.name}</h5>
                {res.url && res.url !== '#' && (
                  <a 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.3rem', 
                      fontSize: '0.85rem', 
                      color: 'var(--secondary)', 
                      textDecoration: 'none', 
                      fontWeight: 'bold' 
                    }}
                  >
                    Access Resource <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Success Tips Column */}
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.2rem', color: 'var(--primary)' }}>
            <Lightbulb size={20} className="text-accent" /> Keys to Success
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {plan.tips.map((tip, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.6rem', background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '8px', fontSize: '0.95rem', color: 'var(--text-dark)' }}>
                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>✔</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudyPlanDisplay;
