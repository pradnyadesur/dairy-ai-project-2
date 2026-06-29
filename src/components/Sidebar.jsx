import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Camera, Database, Users, Droplets,
  Syringe, BookOpen, FileBarChart2, X, Leaf, ChevronRight
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/breed-recognition', icon: Camera, label: 'AI Breed Scanner' },
  { to: '/animals', icon: Database, label: 'Animal Registry' },
  { to: '/farmers', icon: Users, label: 'Farmers' },
  { to: '/milk', icon: Droplets, label: 'Milk Collection' },
  { to: '/vaccination', icon: Syringe, label: 'Vaccination' },
  { to: '/breeds', icon: BookOpen, label: 'Breed Encyclopedia' },
  { to: '/reports', icon: FileBarChart2, label: 'AI Reports' },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:relative z-30 h-full flex flex-col transition-all duration-300 ${
          isOpen ? 'w-64 translate-x-0' : 'w-0 lg:w-16 -translate-x-full lg:translate-x-0'
        }`}
        style={{
          background: 'rgba(10, 15, 13, 0.95)',
          borderRight: '1px solid rgba(34, 197, 94, 0.12)',
          backdropFilter: 'blur(20px)',
          overflow: 'hidden',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid rgba(34,197,94,0.1)' }}>
          <div className="relative flex-shrink-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)', boxShadow: '0 0 20px rgba(34,197,94,0.4)' }}
            >
              🐄
            </div>
            <div
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
              style={{ background: '#22c55e', boxShadow: '0 0 6px #22c55e' }}
            />
          </div>
          {isOpen && (
            <div>
              <div className="font-bold text-white" style={{ fontFamily: 'Outfit', fontSize: 18 }}>
                Dairy<span className="gradient-text">AI</span>
              </div>
              <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.6)', letterSpacing: '0.1em' }}>
                SMART DAIRY SYSTEM
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto">
          {isOpen && (
            <div style={{ fontSize: 10, fontWeight: 700, color: 'rgba(74,222,128,0.5)', letterSpacing: '0.15em', marginBottom: 8, paddingLeft: 8 }}>
              MAIN MENU
            </div>
          )}
          <div className="flex flex-col gap-1">
            {navItems.map(({ to, icon: Icon, label, exact }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className={({ isActive }) =>
                  `sidebar-item flex items-center gap-3 px-3 py-2.5 cursor-pointer ${isActive ? 'active' : ''}`
                }
                style={({ isActive }) => ({
                  color: isActive ? '#22c55e' : 'rgba(209,250,229,0.7)',
                  textDecoration: 'none',
                })}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} style={{ flexShrink: 0, color: isActive ? '#22c55e' : 'rgba(134,239,172,0.6)' }} />
                    {isOpen && (
                      <>
                        <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400 }}>{label}</span>
                        {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Bottom badge */}
        {isOpen && (
          <div className="px-4 py-4" style={{ borderTop: '1px solid rgba(34,197,94,0.1)' }}>
            <div
              className="rounded-xl p-3"
              style={{ background: 'linear-gradient(135deg, rgba(22,163,74,0.15), rgba(34,197,94,0.08))', border: '1px solid rgba(34,197,94,0.2)' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Leaf size={14} style={{ color: '#22c55e' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4ade80' }}>AI System Active</span>
              </div>
              <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.6)', lineHeight: 1.5 }}>
                YOLOv12 + EfficientNetB3<br />Model loaded & ready
              </div>
              <div className="mt-2 flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e', boxShadow: '0 0 4px #22c55e', animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: 10, color: '#4ade80' }}>Online</span>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
