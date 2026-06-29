import { useNavigate } from 'react-router-dom';
import { ArrowRight, Brain, Zap, Shield, BarChart3, Mic, Globe, CheckCircle } from 'lucide-react';

const features = [
  { icon: '🔬', title: 'AI Breed Recognition', desc: 'Instant breed ID from photos using YOLOv12 + EfficientNetB3', color: '#22c55e' },
  { icon: '🩺', title: 'Disease Detection', desc: 'Detect FMD, Lumpy Skin, Mastitis from images', color: '#f59e0b' },
  { icon: '📊', title: 'Smart Dashboard', desc: 'Real-time insights: milk trends, health scores, income', color: '#3b82f6' },
  { icon: '💊', title: 'Vaccination Tracker', desc: 'Automated reminders and complete health history', color: '#a855f7' },
  { icon: '🐄', title: '21 Indian Breeds', desc: 'Complete encyclopedia: 12 cow + 9 buffalo breeds', color: '#ec4899' },
  { icon: '🤖', title: 'AI Chatbot', desc: 'Answers in English, Hindi, Kannada, Marathi', color: '#06b6d4' },
];

const stats = [
  { label: 'Indian Breeds', value: '21', sub: 'Covered' },
  { label: 'AI Accuracy', value: '98.2%', sub: 'Recognition' },
  { label: 'Features', value: '25+', sub: 'Modules' },
  { label: 'Languages', value: '4', sub: 'Supported' },
];

export default function Landing({ onEnter }) {
  return (
    <div className="min-h-screen hero-gradient relative overflow-hidden">
      {/* Background animated orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full"
          style={{
            width: 600, height: 600,
            background: 'radial-gradient(circle, rgba(22,163,74,0.12) 0%, transparent 70%)',
            top: -100, left: -100,
            animation: 'float 8s ease-in-out infinite',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 400, height: 400,
            background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)',
            top: 200, right: -50,
            animation: 'float 10s ease-in-out infinite 2s',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 300, height: 300,
            background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
            bottom: 100, left: '40%',
            animation: 'float 6s ease-in-out infinite 1s',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        {/* Nav */}
        <nav className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
              style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', boxShadow: '0 0 30px rgba(34,197,94,0.4)' }}
            >
              🐄
            </div>
            <div>
              <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit' }}>
                Dairy<span className="gradient-text">AI</span>
              </div>
              <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.6)', letterSpacing: '0.15em' }}>SMART DAIRY SYSTEM</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge badge-green">Final Year Project</span>
            <span className="badge badge-amber">AI-Powered</span>
          </div>
        </nav>

        {/* Hero */}
        <div className="text-center mb-16">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', fontSize: 13, color: '#4ade80' }}
          >
            <Brain size={14} />
            <span>YOLOv12 + EfficientNetB3 + Vision Transformer</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6" style={{ fontFamily: 'Outfit', lineHeight: 1.1 }}>
            <span className="gradient-text">AI-Powered</span>
            <br />
            <span className="text-white">Smart Dairy</span>
            <br />
            <span style={{ color: '#fbbf24' }}>Management</span>
          </h1>

          <p className="text-xl mb-8 max-w-2xl mx-auto" style={{ color: 'rgba(209,250,229,0.7)', lineHeight: 1.7 }}>
            Identify Indian cattle and buffalo breeds from images, detect diseases,
            predict milk yield, and manage your entire dairy operation with AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onEnter}
              className="btn-primary flex items-center gap-2 justify-center text-base px-8 py-4"
              style={{ borderRadius: 16, fontSize: 16 }}
            >
              <Zap size={18} />
              Launch Dashboard
              <ArrowRight size={16} />
            </button>
            <button className="btn-outline flex items-center gap-2 justify-center text-base px-8 py-4" style={{ borderRadius: 16, fontSize: 16 }}>
              <Brain size={18} />
              Try Breed Scanner
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {stats.map(s => (
            <div
              key={s.label}
              className="glass rounded-2xl p-5 text-center card-hover"
            >
              <div className="stat-number text-4xl gradient-text mb-1">{s.value}</div>
              <div style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>{s.sub}</div>
              <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8" style={{ fontFamily: 'Outfit' }}>
            <span className="text-white">25+ AI Features for </span>
            <span className="gradient-text">Indian Dairy Farms</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {features.map(f => (
              <div
                key={f.title}
                className="glass rounded-2xl p-6 card-hover cursor-pointer glow-green-hover"
              >
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#d1fae5' }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.7)', lineHeight: 1.5 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div
          className="glass-strong rounded-3xl p-8 mb-8"
          style={{ textAlign: 'center' }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#4ade80', letterSpacing: '0.15em', marginBottom: 16 }}>TECHNOLOGY STACK</div>
          <div className="flex flex-wrap gap-3 justify-center">
            {['React.js', 'FastAPI', 'YOLOv12', 'EfficientNetB3', 'PyTorch', 'OpenCV', 'MySQL', 'Firebase', 'Chart.js', 'Docker'].map(t => (
              <span
                key={t}
                className="px-4 py-2 rounded-full"
                style={{ background: 'rgba(34,197,94,0.08)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)', fontSize: 12, fontWeight: 500 }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center">
          <button
            onClick={onEnter}
            className="btn-primary text-lg px-10 py-4"
            style={{ borderRadius: 16 }}
          >
            Enter Full System →
          </button>
          <p style={{ fontSize: 12, color: 'rgba(134,239,172,0.4)', marginTop: 16 }}>
            Final Year Project • Computer Science & Engineering • 2025
          </p>
        </div>
      </div>
    </div>
  );
}
