import { Menu, Bell, Search, Globe, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const languages = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
];

export default function Navbar({ onMenuToggle, language, setLanguage }) {
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifications = [
    { id: 1, type: 'warning', text: 'Durga (A006) vaccination overdue!', time: '2h ago', icon: '🔴' },
    { id: 2, type: 'info', text: 'Kamdhenu (A002) heat cycle detected', time: '4h ago', icon: '🟡' },
    { id: 3, type: 'success', text: 'Milk collection record: 172.5L today', time: '6h ago', icon: '🟢' },
    { id: 4, type: 'info', text: 'Lakshmi vaccination due in 3 days', time: '1d ago', icon: '🔵' },
  ];

  const currentLang = languages.find(l => l.code === language);

  return (
    <header
      className="flex items-center gap-4 px-6 py-3 relative z-10"
      style={{
        background: 'rgba(10, 15, 13, 0.9)',
        borderBottom: '1px solid rgba(34, 197, 94, 0.1)',
        backdropFilter: 'blur(20px)',
        minHeight: 64,
      }}
    >
      <button
        onClick={onMenuToggle}
        className="p-2 rounded-lg transition-colors"
        style={{ color: '#4ade80' }}
        onMouseEnter={e => e.target.style.background = 'rgba(34,197,94,0.1)'}
        onMouseLeave={e => e.target.style.background = 'transparent'}
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="relative flex-1 max-w-sm">
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(134,239,172,0.4)' }} />
        <input
          type="text"
          placeholder="Search animals, farmers, breeds..."
          className="input-field"
          style={{ paddingLeft: 36, fontSize: 13, height: 36 }}
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        {/* Weather Widget */}
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(22,32,24,0.6)', border: '1px solid rgba(34,197,94,0.15)', fontSize: 12, color: '#86efac' }}
        >
          <span>☀️</span>
          <span>32°C, Anand</span>
          <span style={{ color: '#fbbf24' }}>• Heat Alert</span>
        </div>

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => { setLangOpen(!langOpen); setNotifOpen(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all"
            style={{ background: 'rgba(22,32,24,0.6)', border: '1px solid rgba(34,197,94,0.15)', color: '#86efac', fontSize: 12 }}
          >
            <Globe size={13} />
            <span>{currentLang?.native}</span>
            <ChevronDown size={11} />
          </button>
          {langOpen && (
            <div
              className="absolute right-0 top-10 w-36 rounded-xl overflow-hidden z-50"
              style={{ background: '#111915', border: '1px solid rgba(34,197,94,0.2)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
            >
              {languages.map(l => (
                <button
                  key={l.code}
                  onClick={() => { setLanguage(l.code); setLangOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors"
                  style={{
                    fontSize: 13,
                    color: language === l.code ? '#22c55e' : '#86efac',
                    background: language === l.code ? 'rgba(34,197,94,0.1)' : 'transparent',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,197,94,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = language === l.code ? 'rgba(34,197,94,0.1)' : 'transparent'}
                >
                  <span>{l.native}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setLangOpen(false); }}
            className="relative p-2 rounded-lg transition-all"
            style={{ background: 'rgba(22,32,24,0.6)', border: '1px solid rgba(34,197,94,0.15)', color: '#86efac' }}
          >
            <Bell size={16} />
            <span
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: '#ef4444', fontSize: 9, fontWeight: 700, color: 'white' }}
            >
              4
            </span>
          </button>
          {notifOpen && (
            <div
              className="absolute right-0 top-12 w-80 rounded-xl overflow-hidden z-50"
              style={{ background: '#111915', border: '1px solid rgba(34,197,94,0.2)', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}
            >
              <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(34,197,94,0.1)' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#d1fae5' }}>Notifications</span>
              </div>
              {notifications.map(n => (
                <div
                  key={n.id}
                  className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors"
                  style={{ borderBottom: '1px solid rgba(34,197,94,0.05)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,197,94,0.05)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: 16 }}>{n.icon}</span>
                  <div className="flex-1">
                    <div style={{ fontSize: 12, color: '#d1fae5', lineHeight: 1.4 }}>{n.text}</div>
                    <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.5)', marginTop: 2 }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer"
          style={{ background: 'linear-gradient(135deg, rgba(22,163,74,0.2), rgba(34,197,94,0.1))', border: '1px solid rgba(34,197,94,0.2)' }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', color: 'white' }}
          >
            A
          </div>
          <div className="hidden md:block">
            <div style={{ fontSize: 12, fontWeight: 600, color: '#d1fae5' }}>Admin</div>
            <div style={{ fontSize: 10, color: '#4ade80' }}>Super Admin</div>
          </div>
        </div>
      </div>
    </header>
  );
}
