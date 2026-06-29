import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { breeds } from '../data/breeds';

export default function BreedEncyclopedia() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = breeds.filter(b => {
    const matchSearch = b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.origin.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (typeFilter === 'All') return true;
    return b.type === typeFilter;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Outfit', color: '#d1fae5' }}>📖 Breed Encyclopedia</h1>
          <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.6)', marginTop: 2 }}>
            Complete guide to 21 Indian cattle & buffalo breeds
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-green">12 Cow Breeds</span>
          <span className="badge badge-blue">9 Buffalo Breeds</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(134,239,172,0.4)' }} />
          <input
            className="input-field"
            style={{ paddingLeft: 32, fontSize: 13, height: 38 }}
            placeholder="Search breeds..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Cow', 'Buffalo'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className="px-4 py-2 rounded-xl transition-all"
              style={{
                fontSize: 12, fontWeight: 600,
                background: typeFilter === t ? 'rgba(34,197,94,0.2)' : 'rgba(22,32,24,0.6)',
                color: typeFilter === t ? '#22c55e' : 'rgba(134,239,172,0.5)',
                border: `1px solid ${typeFilter === t ? 'rgba(34,197,94,0.4)' : 'rgba(34,197,94,0.1)'}`,
              }}
            >
              {t === 'All' ? '🐾 All' : t === 'Cow' ? '🐄 Cows' : '🐃 Buffaloes'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Breed Grid */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map(b => (
              <div
                key={b.id}
                onClick={() => setSelected(b)}
                className="breed-card glass rounded-2xl p-4 cursor-pointer card-hover relative overflow-hidden"
                style={{ border: selected?.id === b.id ? `1px solid ${b.color_code}60` : undefined }}
              >
                {/* Color accent */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: `linear-gradient(90deg, ${b.color_code}, ${b.color_code}80)` }}
                />
                <div className="flex items-start justify-between mb-3">
                  <span style={{ fontSize: 32 }}>{b.emoji}</span>
                  <span className={`badge ${b.type === 'Cow' ? 'badge-green' : 'badge-blue'}`}>{b.type}</span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#d1fae5', marginBottom: 2, fontFamily: 'Outfit' }}>{b.name}</div>
                <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', marginBottom: 8 }}>📍 {b.origin}</div>
                <div className="flex justify-between text-xs">
                  <div>
                    <div style={{ color: 'rgba(134,239,172,0.4)' }}>Milk/day</div>
                    <div style={{ fontWeight: 700, color: '#22c55e' }}>{b.milkProduction}</div>
                  </div>
                  <div className="text-right">
                    <div style={{ color: 'rgba(134,239,172,0.4)' }}>Fat %</div>
                    <div style={{ fontWeight: 700, color: '#3b82f6' }}>{b.fatContent}</div>
                  </div>
                </div>
                <div className="flex gap-1 mt-3 flex-wrap">
                  {b.tags.slice(0, 2).map(t => (
                    <span key={t} style={{ fontSize: 9, padding: '2px 6px', borderRadius: 999, background: `${b.color_code}20`, color: b.color_code, border: `1px solid ${b.color_code}40` }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Breed Detail */}
        {selected ? (
          <div className="glass rounded-2xl p-5 sticky top-0 h-fit">
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">{selected.emoji}</span>
              <button onClick={() => setSelected(null)} style={{ color: 'rgba(134,239,172,0.5)' }}>✕</button>
            </div>
            <div
              className="text-3xl font-black mb-1 gradient-text"
              style={{ fontFamily: 'Outfit' }}
            >
              {selected.name}
            </div>
            <div className="flex gap-2 mb-4">
              <span className={`badge ${selected.type === 'Cow' ? 'badge-green' : 'badge-blue'}`}>{selected.type}</span>
              {selected.tags.map(t => (
                <span key={t} style={{ fontSize: 9, padding: '2px 8px', borderRadius: 999, background: `${selected.color_code}20`, color: selected.color_code, border: `1px solid ${selected.color_code}40` }}>
                  {t}
                </span>
              ))}
            </div>

            <p style={{ fontSize: 12, color: 'rgba(134,239,172,0.7)', lineHeight: 1.7, marginBottom: 16 }}>{selected.description}</p>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Origin', value: selected.origin, icon: '📍' },
                { label: 'Color', value: selected.color, icon: '🎨' },
                { label: 'Weight', value: selected.weight, icon: '⚖️' },
                { label: 'Milk/day', value: selected.milkProduction, icon: '🥛' },
                { label: 'Fat %', value: selected.fatContent, icon: '🔬' },
                { label: 'Lactation', value: selected.lactationPeriod, icon: '📅' },
                { label: 'Climate', value: selected.climate, icon: '🌡️' },
              ].map(f => (
                <div key={f.label} className="p-2 rounded-lg" style={{ background: 'rgba(22,32,24,0.8)', border: '1px solid rgba(34,197,94,0.08)' }}>
                  <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.4)', marginBottom: 1 }}>{f.icon} {f.label}</div>
                  <div style={{ fontSize: 12, color: '#d1fae5', fontWeight: 500 }}>{f.value}</div>
                </div>
              ))}
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4ade80', marginBottom: 8 }}>✅ ADVANTAGES</div>
              {selected.advantages.map(a => (
                <div key={a} className="flex items-center gap-2 mb-1.5">
                  <div className="w-1 h-1 rounded-full" style={{ background: '#22c55e', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'rgba(209,250,229,0.8)' }}>{a}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-5 flex items-center justify-center" style={{ minHeight: 300 }}>
            <div className="text-center">
              <div className="text-5xl mb-3">📖</div>
              <div style={{ fontSize: 13, color: 'rgba(134,239,172,0.5)' }}>Click any breed to view details</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
