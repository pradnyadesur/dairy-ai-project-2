import { useState } from 'react';
import { Search, Plus, Eye, QrCode, Stethoscope, RefreshCw, AlertCircle } from 'lucide-react';
import { animals as animalsApi } from '../api/client';
import { useApi, useMutation } from '../api/useApi';
import { QRCodeSVG as QRCode } from 'qrcode.react';

const statusColors = { Active: '#22c55e', Sick: '#ef4444', Pregnant: '#a855f7' };

export default function Animals() {
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('All');
  const [selected, setSelected] = useState(null);
  const [showQR, setShowQR]     = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name:'', breed:'', type:'Cow', age:'', weight:'', bcs:'Normal', tag_no:'', farmer_id:'', health_score:100 });

  const filters = ['All', 'Cow', 'Buffalo', 'Sick', 'Pregnant'];

  // Build query params from current filter
  const apiParams = {};
  if (filter === 'Cow')      apiParams.type = 'Cow';
  if (filter === 'Buffalo')  apiParams.type = 'Buffalo';
  if (filter === 'Sick')     apiParams.status = 'Sick';
  if (filter === 'Pregnant') apiParams.pregnant = 'true';
  if (search)                apiParams.search = search;

  const { data, loading, error, refetch } = useApi(
    () => animalsApi.list(apiParams),
    [filter, search]
  );

  const { mutate: createAnimal, loading: creating } = useMutation(animalsApi.create);

  const animalList = data?.data || [];

  async function handleAdd(e) {
    e.preventDefault();
    try {
      await createAnimal(form);
      setShowAddForm(false);
      setForm({ name:'', breed:'', type:'Cow', age:'', weight:'', bcs:'Normal', tag_no:'', farmer_id:'', health_score:100 });
      refetch();
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Delete this animal?')) return;
    try { await animalsApi.delete(id); refetch(); } catch(err) { alert(err.message); }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Outfit', color: '#d1fae5' }}>🐄 Animal Registry</h1>
          <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.6)', marginTop: 2 }}>
            {loading ? 'Loading...' : `${data?.total || 0} animals registered`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={refetch} className="btn-outline flex items-center gap-2" style={{ fontSize: 13 }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary flex items-center gap-2" style={{ fontSize: 13 }}>
            <Plus size={15} /> Add Animal
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="glass rounded-2xl p-5 mb-6">
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#d1fae5', marginBottom: 16 }}>New Animal</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label:'Name', key:'name', placeholder:'Lakshmi' },
              { label:'Breed', key:'breed', placeholder:'Gir' },
              { label:'Tag No', key:'tag_no', placeholder:'GJ-001' },
              { label:'Farmer ID', key:'farmer_id', placeholder:'F001' },
              { label:'Age (yrs)', key:'age', placeholder:'4.5' },
              { label:'Weight (kg)', key:'weight', placeholder:'420' },
              { label:'Health Score', key:'health_score', placeholder:'100' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', fontWeight: 600, display:'block', marginBottom:4 }}>{f.label.toUpperCase()}</label>
                <input
                  className="input-field"
                  style={{ fontSize: 13, height: 38 }}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  required={['name','breed','tag_no','farmer_id'].includes(f.key)}
                />
              </div>
            ))}
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>TYPE</label>
              <select className="input-field" style={{ fontSize:13, height:38 }} value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option>Cow</option><option>Buffalo</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>BCS</label>
              <select className="input-field" style={{ fontSize:13, height:38 }} value={form.bcs} onChange={e => setForm({...form, bcs: e.target.value})}>
                <option>Thin</option><option>Normal</option><option>Healthy</option><option>Overweight</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn-primary" style={{ fontSize:13 }} disabled={creating}>
              {creating ? 'Saving...' : 'Save Animal'}
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="btn-outline" style={{ fontSize:13 }}>Cancel</button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={13} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'rgba(134,239,172,0.4)' }} />
          <input
            className="input-field"
            style={{ paddingLeft:32, fontSize:13, height:38 }}
            placeholder="Search animals..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg transition-all"
              style={{
                fontSize:12, fontWeight:600,
                background: filter === f ? 'rgba(34,197,94,0.2)' : 'rgba(22,32,24,0.6)',
                color: filter === f ? '#22c55e' : 'rgba(134,239,172,0.6)',
                border: `1px solid ${filter === f ? 'rgba(34,197,94,0.4)' : 'rgba(34,197,94,0.1)'}`,
              }}
            >{f}</button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={16} style={{ color:'#f87171' }} />
          <span style={{ fontSize:13, color:'#f87171' }}>{error} — is the backend running?</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* List */}
        <div className="lg:col-span-2 glass rounded-2xl overflow-hidden">
          {loading ? (
            <div className="py-16 text-center" style={{ color:'rgba(134,239,172,0.4)' }}>Loading animals…</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tag / Name</th>
                  <th>Breed & Type</th>
                  <th>Age / Weight</th>
                  <th>Milk Today</th>
                  <th>Health</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {animalList.map(a => (
                  <tr key={a.id} onClick={() => setSelected(a)} className="cursor-pointer" style={{ background: selected?.id === a.id ? 'rgba(34,197,94,0.05)' : undefined }}>
                    <td>
                      <div style={{ fontWeight:600, color:'#d1fae5' }}>{a.name}</div>
                      <div style={{ fontSize:10, color:'rgba(134,239,172,0.4)' }}>{a.tag_no}</div>
                    </td>
                    <td>
                      <div style={{ fontSize:12 }}>{a.breed}</div>
                      <span className={`badge ${a.type === 'Cow' ? 'badge-green' : 'badge-blue'}`}>{a.type}</span>
                    </td>
                    <td>
                      <div style={{ fontSize:12 }}>{a.age} yrs</div>
                      <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>{a.weight} kg</div>
                    </td>
                    <td><div style={{ fontWeight:700, color:'#22c55e' }}>{a.milk_today}L</div></td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: statusColors[a.status] || '#22c55e' }} />
                        <span style={{ fontSize:11, color: statusColors[a.status] || '#22c55e' }}>
                          {a.pregnant ? 'Pregnant' : a.status}
                        </span>
                      </div>
                      <div style={{ fontSize:10, color:'rgba(134,239,172,0.4)' }}>{a.health_score}% health</div>
                    </td>
                    <td>
                      <div className="flex gap-1.5">
                        <button onClick={e => { e.stopPropagation(); setSelected(a); }} className="p-1.5 rounded-lg" style={{ background:'rgba(34,197,94,0.1)', color:'#22c55e' }} title="View"><Eye size={13} /></button>
                        <button onClick={e => { e.stopPropagation(); setShowQR(a); }} className="p-1.5 rounded-lg" style={{ background:'rgba(59,130,246,0.1)', color:'#93c5fd' }} title="QR Code"><QrCode size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && animalList.length === 0 && (
            <div className="py-12 text-center" style={{ color:'rgba(134,239,172,0.4)' }}>No animals found</div>
          )}
        </div>

        {/* Detail Panel */}
        {selected ? (
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ fontSize:15, fontWeight:700, color:'#d1fae5' }}>{selected.name}</h3>
              <button onClick={() => setSelected(null)} style={{ color:'rgba(134,239,172,0.5)' }}>✕</button>
            </div>
            <div className="w-full aspect-video rounded-xl flex items-center justify-center text-6xl mb-4"
              style={{ background:'rgba(22,32,24,0.8)', border:'1px solid rgba(34,197,94,0.15)' }}>
              {selected.type === 'Cow' ? '🐄' : '🐃'}
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { k:'Tag No', v: selected.tag_no },
                { k:'Breed', v: selected.breed },
                { k:'Type', v: selected.type },
                { k:'Age', v: `${selected.age} years` },
                { k:'Weight', v: `${selected.weight} kg` },
                { k:'BCS', v: selected.bcs },
                { k:'Milk Today', v: `${selected.milk_today}L` },
                { k:'Health Score', v: `${selected.health_score}%` },
                { k:'Farmer', v: selected.farmer_name || selected.farmer_id },
              ].map(({ k, v }) => (
                <div key={k}>
                  <div style={{ fontSize:9, color:'rgba(134,239,172,0.4)', fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase' }}>{k}</div>
                  <div style={{ fontSize:12, color:'#d1fae5', marginTop:1 }}>{v}</div>
                </div>
              ))}
            </div>
            {/* Health bar */}
            <div style={{ marginBottom:12 }}>
              <div className="flex justify-between mb-1">
                <span style={{ fontSize:11, color:'rgba(134,239,172,0.6)' }}>Health Score</span>
                <span style={{ fontSize:11, color:'#22c55e', fontWeight:700 }}>{selected.health_score}%</span>
              </div>
              <div style={{ background:'rgba(34,197,94,0.1)', borderRadius:4, height:6 }}>
                <div style={{ width:`${selected.health_score}%`, height:'100%', borderRadius:4, background: selected.health_score > 80 ? '#22c55e' : selected.health_score > 60 ? '#f59e0b' : '#ef4444' }} />
              </div>
            </div>
            {selected.diseases?.length > 0 && (
              <div className="mb-3 p-2 rounded-lg" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
                <div style={{ fontSize:11, color:'#f87171' }}>⚠️ {selected.diseases.join(', ')}</div>
              </div>
            )}
            {selected.pregnant && (
              <div className="mb-3 p-2 rounded-lg" style={{ background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.2)' }}>
                <div style={{ fontSize:11, color:'#c4b5fd' }}>🤰 Pregnant</div>
              </div>
            )}
            <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)', marginBottom:4 }}>Next Vaccine: {selected.next_vaccine}</div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => setShowQR(selected)} className="btn-outline flex items-center gap-1" style={{ fontSize:11, flex:1 }}>
                <QrCode size={12} /> QR Code
              </button>
              <button onClick={() => handleDelete(selected.id)} className="flex items-center gap-1 px-3 py-2 rounded-xl" style={{ fontSize:11, background:'rgba(239,68,68,0.1)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)' }}>
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-5 flex items-center justify-center" style={{ minHeight:300 }}>
            <div className="text-center">
              <div className="text-5xl mb-3">🐄</div>
              <div style={{ fontSize:13, color:'rgba(134,239,172,0.5)' }}>Select an animal to view details</div>
            </div>
          </div>
        )}
      </div>

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background:'rgba(0,0,0,0.7)' }} onClick={() => setShowQR(null)}>
          <div className="glass-strong rounded-3xl p-8 max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-4">
              <h3 style={{ fontSize:18, fontWeight:700, color:'#d1fae5', fontFamily:'Outfit' }}>Animal QR Code</h3>
              <p style={{ fontSize:13, color:'rgba(134,239,172,0.6)' }}>{showQR.name} • {showQR.tag_no}</p>
            </div>
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-2xl" style={{ background:'white' }}>
                <QRCode
                  value={JSON.stringify({ id:showQR.id, name:showQR.name, breed:showQR.breed, tag:showQR.tag_no, type:showQR.type })}
                  size={180} bgColor="#ffffff" fgColor="#0a0f0d"
                />
              </div>
            </div>
            <button className="btn-primary w-full" onClick={() => setShowQR(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
