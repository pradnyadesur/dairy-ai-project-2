import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import BreedRecognition from './pages/BreedRecognition';
import Animals from './pages/Animals';
import Farmers from './pages/Farmers';
import MilkCollection from './pages/MilkCollection';
import Vaccination from './pages/Vaccination';
import BreedEncyclopedia from './pages/BreedEncyclopedia';
import Reports from './pages/Reports';
import Landing from './pages/Landing';
import Chatbot from './components/Chatbot';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  const [language, setLanguage] = useState('en');

  if (showLanding) {
    return <Landing onEnter={() => setShowLanding(false)} />;
  }

  return (
    <Router>
      <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-dark)' }}>
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar
            onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
            language={language}
            setLanguage={setLanguage}
          />
          <main className="flex-1 overflow-y-auto grid-pattern" style={{ padding: '24px' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/breed-recognition" element={<BreedRecognition />} />
              <Route path="/animals" element={<Animals />} />
              <Route path="/farmers" element={<Farmers />} />
              <Route path="/milk" element={<MilkCollection />} />
              <Route path="/vaccination" element={<Vaccination />} />
              <Route path="/breeds" element={<BreedEncyclopedia />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
