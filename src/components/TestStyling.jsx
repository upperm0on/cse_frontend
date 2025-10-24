import React from 'react';

const TestStyling = () => {
  return (
    <div style={{ padding: '2rem', minHeight: '100vh' }}>
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          padding: '2rem',
          marginBottom: '2rem'
        }}
      >
        <h1
          style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '1rem'
          }}
        >
          🎉 Glassy Styling is Working! 🎉
        </h1>
        <p style={{ color: '#ffffff', fontSize: '1.125rem', margin: 0 }}>
          If you can see this with a glass effect, the styling is working perfectly!
        </p>
      </div>
      
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          padding: '1.5rem',
          marginBottom: '1rem'
        }}
      >
        <h2 style={{ color: '#ffffff', marginBottom: '1rem' }}>Glass Card Test</h2>
        <p style={{ color: '#ffffff', margin: 0 }}>
          This card should have a beautiful glass morphism effect with backdrop blur.
        </p>
      </div>
    </div>
  );
};

export default TestStyling;
