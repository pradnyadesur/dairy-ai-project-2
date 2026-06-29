import { useState } from 'react';
import { Plus, Search, Phone, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import { farmers as farmersApi } from '../api/client';
import { useApi, useMutation } from '../api/useApi';

export default function Farmers() {
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name:'', village:'', district:'', state:'', phone:'' });

  const { data, loading, error, refetch } = useApi(
    () => farmersApi.list(search ? { search } : {}),
    [search]
  );
  const { data: detailData, loading: detailLoading, refetch: refetchDetail } = useApi(
    () => selected ? farmersApi.get(selected.id) : Promise.resolve(null),
    [selected?.id]
  );
  const { mutate: createFarmer, loading: creating } = useMutation(farmersApi.create);

  const farmerList = data?.data || [];

  async function handleAdd(e) {
    e.preventDefault();
    try {
      await createFarmer(form);
      setShowAddForm(false);
      setForm({ name:'', village:'', district:'', state:'', phone:'' });
      refetch();
    } catch(err) { alert(err.message); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this farmer? All linked animals must be removed first.')) return;
    try { await farmersApi.delete(id); setSelected(null); refetch(); }
    catch(err) { alert(err.message); }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily:'Outfit', color:'#d1fae5' }}>👨‍🌾 Farmer Management</h1>
          <p style={{ fontSize:13, color:'rgba(134,239,172,0.6)', marginTop:2 }}>
            {loading ? 'Loading...' : `${data?.total || 0} registered farmers`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={refetch} className="btn-outline flex items-center gap-2" style={{ fontSize:13 }}>
            <RefreshCw size={13} />
          </button>
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary flex items-center gap-2" style={{ fontSize:13 }}>
            <Plus size={15} /> Add Farmer
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAdd} className="glass rounded-2xl p-5 mb-6">
          <h3 style={{ fontSize:14, fontWeight:700, color:'#d1fae5', marginBottom:16 }}>New Farmer</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label:'Full Name', key:'name', placeholder:'Ramesh Patel', required:true },
              { label:'Village', key:'village', placeholder:'Anand', required:true },
              { label:'District', key:'district', placeholder:'Anand', required:true },
              { label:'State', key:'state', placeholder:'Gujarat', required:true },
              { label:'Phone', key:'phone', placeholder:'+91 98765 43210', required:true },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>{f.label.toUpperCase()}</label>
                <input
                  className="input-field" style={{ fontSize:13, height:38 }}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  required={f.required}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn-primary" style={{ fontSize:13 }} disabled={creating}>
              {creating ? 'Saving...' : 'Save Farmer'}
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="btn-outline" style={{ fontSize:13 }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm mb-4">
        <Search size={13} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'rgba(134,239,172,0.4)' }} />
        <input className="input-field" style={{ paddingLeft:32, fontSize:13, height:38 }} placeholder="Search farmers..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={16} style={{ color:'#f87171' }} />
          <span style={{ fontSize:13, color:'#f87171' }}>{error} — is the backend running?</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading
            ? <div className="py-12 text-center col-span-2" style={{ color:'rgba(134,239,172,0.4)' }}>Loading farmers…</div>
            : farmerList.map(f => (
            <div
              key={f.id}
              className="glass rounded-2xl p-5 card-hover cursor-pointer glow-green-hover"
              style={{ border: selected?.id === f.id ? '1px solid rgba(34,197,94,0.4)' : undefined }}
              onClick={() => setSelected(f)}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold"
                  style={{ background:'linear-gradient(135deg,rgba(22,163,74,0.2),rgba(34,197,94,0.1))', border:'1px solid rgba(34,197,94,0.2)', color:'#22c55e' }}>
                  {f.name[0]}
                </div>
                <div className="flex-1">
                  <div style={{ fontSize:15, fontWeight:700, color:'#d1fae5' }}>{f.name}</div>
                  <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>{f.id}</div>
                </div>
                <span className="badge badge-green">{f.total_animals} animals</span>
              </div>
              <div className="flex flex-col gap-1.5 mb-3">
                <div className="flex items-center gap-2">
                  <MapPin size={11} style={{ color:'#4ade80' }} />
                  <span style={{ fontSize:12, color:'rgba(209,250,229,0.7)' }}>{f.village}, {f.district}, {f.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={11} style={{ color:'#4ade80' }} />
                  <span style={{ fontSize:12, color:'rgba(209,250,229,0.7)' }}>{f.phone}</span>
                </div>
              </div>
              <div className="pt-3" style={{ borderTop:'1px solid rgba(34,197,94,0.1)' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>Today's Milk</div>
                    <div style={{ fontSize:18, fontWeight:800, color:'#22c55e', fontFamily:'Outfit' }}>{Number(f.milk_today || 0).toFixed(1)}L</div>
                  </div>
                  <div className="text-right">
                    <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>Member Since</div>
                    <div style={{ fontSize:12, color:'#d1fae5' }}>{f.joined}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selected ? (
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ fontSize:15, fontWeight:700, color:'#d1fae5' }}>Farmer Profile</h3>
              <button onClick={() => setSelected(null)} style={{ color:'rgba(134,239,172,0.5)' }}>✕</button>
            </div>
            <div className="text-center mb-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto mb-2"
                style={{ background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'white' }}>
                {selected.name[0]}
              </div>
              <div style={{ fontSize:16, fontWeight:700, color:'#d1fae5' }}>{selected.name}</div>
              <div style={{ fontSize:12, color:'#4ade80' }}>{selected.id}</div>
            </div>
            {detailLoading ? (
              <div style={{ fontSize:13, color:'rgba(134,239,172,0.4)', textAlign:'center', padding:'16px 0' }}>Loading…</div>
            ) : detailData ? (
              <>
                <div className="flex flex-col gap-2 mb-4">
                  {[
                    { label:'Village', value: detailData.village },
                    { label:'District', value: detailData.district },
                    { label:'State', value: detailData.state },
                    { label:'Phone', value: detailData.phone },
                    { label:'Member Since', value: detailData.joined },
                    { label:'Total Animals', value: detailData.total_animals },
                    { label:"Today's Milk", value: `${Number(detailData.milk_today||0).toFixed(1)}L` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between">
                      <span style={{ fontSize:12, color:'rgba(134,239,172,0.5)' }}>{label}</span>
                      <span style={{ fontSize:12, color:'#d1fae5', fontWeight:500 }}>{value}</span>
                    </div>
                  ))}
                </div>
                {detailData.animals?.length > 0 && (
                  <div style={{ borderTop:'1px solid rgba(34,197,94,0.1)', paddingTop:12, marginBottom:12 }}>
                    <div style={{ fontSize:12, fontWeight:600, color:'#4ade80', marginBottom:8 }}>Animals</div>
                    {detailData.animals.map(a => (
                      <div key={a.id} className="flex items-center gap-2 mb-2 p-2 rounded-lg" style={{ background:'rgba(22,32,24,0.6)' }}>
                        <span style={{ fontSize:20 }}>{a.type === 'Cow' ? '🐄' : '🐃'}</span>
                        <div className="flex-1">
                          <div style={{ fontSize:12, fontWeight:600, color:'#d1fae5' }}>{a.name}</div>
                          <div style={{ fontSize:10, color:'rgba(134,239,172,0.5)' }}>{a.breed} • {a.milk_today}L/day</div>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: a.status === 'Sick' ? '#ef4444' : '#22c55e' }} />
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : null}
            <div className="flex gap-2">
              <button className="btn-primary flex-1" style={{ fontSize:13 }}>Generate Report</button>
              <button onClick={() => handleDelete(selected.id)} className="px-3 py-2 rounded-xl" style={{ fontSize:13, background:'rgba(239,68,68,0.1)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)' }}>Delete</button>
            </div>
          </div>
        ) : (
          <div className="glass rounded-2xl p-5 flex items-center justify-center" style={{ minHeight:300 }}>
            <div className="text-center">
              <div className="text-5xl mb-3">👨‍🌾</div>
              <div style={{ fontSize:13, color:'rgba(134,239,172,0.5)' }}>Select a farmer to view profile</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
