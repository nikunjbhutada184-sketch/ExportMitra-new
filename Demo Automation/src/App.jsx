import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InputForm from './components/InputForm';
import DocumentDashboard from './components/DocumentDashboard';
import { DEMO_DATA } from './utils/constants';

function App() {
  const [currentScreen, setCurrentScreen] = useState('form'); // 'form' | 'dashboard'
  const [formData, setFormData] = useState({ ...DEMO_DATA });

  const handleGenerate = () => {
    setCurrentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setCurrentScreen('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bg">
      <Navbar currentScreen={currentScreen} onBack={handleBack} />

      {currentScreen === 'form' && (
        <InputForm
          formData={formData}
          setFormData={setFormData}
          onGenerate={handleGenerate}
        />
      )}

      {currentScreen === 'dashboard' && (
        <DocumentDashboard data={formData} />
      )}
    </div>
  );
}

export default App;
