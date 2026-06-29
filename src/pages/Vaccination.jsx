import { useState } from 'react';
import { Plus, AlertTriangle, Clock, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { vaccinations as vacApi, animals as animalsApi } from '../api/client';
import { useApi, useMutation } from '../api/useApi';

const statusConfig = {
  'Overdue':  { bg:'rgba(239,68,68,0.08)',  border:'rgba(239,68,68,0.25)',  color:'#f87171', badge:'badge-red' },
  'Due Soon': { bg:'rgba(245,158,11,0.08)', border:'rgba(245,158,11,0.25)', color:'#fbbf24', badge:'badge-amber' },
  'Upcoming': { bg:'rgba(34,197,94,0.05)',  border:'rgba(34,197,94,0.15)',  color:'#4ade80', badge:'badge-green' },
  'Done':     { bg:'rgba(59,130,246,0.05)', border:'rgba(59,130,246,0.15)', color:'#93c5fd', badge:'badge-blue' },
};

const vaccines = [
  { name:'FMD Vaccine',  interval:'6 months',       target:'All cattle & buffalo', icon:'💉' },
  { name:'HS Vaccine',   interval:'Before monsoon',  target:'All animals',          icon:'💉' },
  { name:'BQ Vaccine',   interval:'Before monsoon',  target:'All animals',          icon:'💉' },
  { name:'Brucellosis',  interval:'Once (heifers)',   target:'Female calves 4-8m',   icon:'💉' },
  { name:'PPR',          interval:'Every 3 years',   target:'Goats & sheep',        icon:'💉' },
  { name:'Lumpy Skin',   interval:'Every 3 years',   target:'Cattle',               icon:'💉' },
  { name:'Anthrax',      interval:'Annually',        target:'Endemic areas',         icon:'💉' },
];

export default function Vaccination() {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab]           = useState('records');
  const [form, setForm] = useState({ animal_id:'', vaccine:'FMD Vaccine', date:'', next_due:'', vet:'' });

  const { data, loading, error, refetch } = useApi(() => vacApi.list(), []);
  const { mutate: createVac, loading: saving } = useMutation(vacApi.create);

  const list     = data?.data || [];
  const overdue  = list.filter(v => v.status === 'Overdue').length;
  const dueSoon  = list.filter(v => v.status === 'Due Soon').length;

  async function handleAdd(e) {
    e.preventDefault();
    try { await createVac(form); setShowForm(false); refetch(); }
    catch(err) { alert(err.message); }
  }

  async function markDone(id) {
    try { await vacApi.update(id, { status:'Done' }); refetch(); }
    catch(err) { alert(err.message); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this vaccination record?')) return;
    try { await vacApi.delete(id); refetch(); }
    catch(err) { alert(err.message); }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily:'Outfit', color:'#d1fae5' }}>💉 Vaccination & Health</h1>
          <p style={{ fontSize:13, color:'rgba(134,239,172,0.6)', marginTop:2 }}>Track vaccinations, health records, and disease history</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refetch} className="btn-outline flex items-center gap-2" style={{ fontSize:13 }}><RefreshCw size={13} /></button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2" style={{ fontSize:13 }}><Plus size={15} /> Add Vaccination</button>
        </div>
      </div>

      {overdue > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-2xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)' }}>
          <AlertTriangle size={18} style={{ color:'#ef4444', flexShrink:0 }} />
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'#f87171' }}>⚠️ {overdue} vaccination(s) OVERDUE!</div>
            <div style={{ fontSize:12, color:'#fca5a5' }}>Take action immediately.</div>
          </div>
        </div>
      )}
      {dueSoon > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-2xl mb-4" style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.25)' }}>
          <Clock size={18} style={{ color:'#f59e0b', flexShrink:0 }} />
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'#fbbf24' }}>🔔 {dueSoon} vaccination(s) due soon</div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={16} style={{ color:'#f87171' }} />
          <span style={{ fontSize:13, color:'#f87171' }}>{error} — is the backend running?</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-2xl p-5 mb-6">
          <h3 style={{ fontSize:14, fontWeight:700, color:'#d1fae5', marginBottom:16 }}>New Vaccination Record</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>ANIMAL ID</label>
              <input className="input-field" style={{ fontSize:13, height:38 }} placeholder="A001" value={form.animal_id} onChange={e => setForm({...form,animal_id:e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>VACCINE</label>
              <select className="input-field" style={{ fontSize:13, height:38 }} value={form.vaccine} onChange={e => setForm({...form,vaccine:e.target.value})}>
                {vaccines.map(v => <option key={v.name}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>DATE GIVEN</label>
              <input type="date" className="input-field" style={{ fontSize:13, height:38 }} value={form.date} onChange={e => setForm({...form,date:e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>NEXT DUE</label>
              <input type="date" className="input-field" style={{ fontSize:13, height:38 }} value={form.next_due} onChange={e => setForm({...form,next_due:e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>VET NAME</label>
              <input className="input-field" style={{ fontSize:13, height:38 }} placeholder="Dr. Ramesh Shah" value={form.vet} onChange={e => setForm({...form,vet:e.target.value})} />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn-primary" style={{ fontSize:13 }} disabled={saving}>{saving?'Saving...':'Save'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline" style={{ fontSize:13 }}>Cancel</button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['records','schedule'].map(t => (
          <button key={t} onClick={() => setTab(t)} className="px-4 py-2 rounded-xl capitalize transition-all" style={{ fontSize:13, fontWeight:600, background: tab===t?'rgba(34,197,94,0.2)':'rgba(22,32,24,0.6)', color: tab===t?'#22c55e':'rgba(134,239,172,0.6)', border:`1px solid ${tab===t?'rgba(34,197,94,0.4)':'rgba(34,197,94,0.1)'}` }}>{t}</button>
        ))}
      </div>

      {tab === 'records' && (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="data-table">
            <thead><tr><th>Animal</th><th>Vaccine</th><th>Date Given</th><th>Next Due</th><th>Vet</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{ textAlign:'center', color:'rgba(134,239,172,0.4)', padding:24 }}>Loading…</td></tr>
                : list.map(v => {
                const cfg = statusConfig[v.status] || statusConfig['Upcoming'];
                return (
                  <tr key={v.id}>
                    <td>
                      <div style={{ fontWeight:600, color:'#d1fae5' }}>{v.animal_name}</div>
                      <div style={{ fontSize:10, color:'rgba(134,239,172,0.4)' }}>{v.animal_id} • {v.tag_no}</div>
                    </td>
                    <td style={{ fontSize:13 }}>{v.vaccine}</td>
                    <td style={{ fontSize:12 }}>{v.date}</td>
                    <td style={{ fontSize:12, color: v.status==='Overdue'?'#f87171': v.status==='Due Soon'?'#fbbf24':'#d1fae5' }}>{v.next_due}</td>
                    <td style={{ fontSize:12 }}>{v.vet || '—'}</td>
                    <td><span className={`badge ${cfg.badge}`}>{v.status}</span></td>
                    <td>
                      <div className="flex gap-1">
                        {v.status !== 'Done' && <button onClick={() => markDone(v.id)} className="p-1.5 rounded-lg" style={{ background:'rgba(34,197,94,0.1)', color:'#22c55e', fontSize:11 }} title="Mark Done"><CheckCircle size={13} /></button>}
                        <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-lg" style={{ background:'rgba(239,68,68,0.1)', color:'#f87171', fontSize:11 }} title="Delete">✕</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && list.length === 0 && <div className="py-12 text-center" style={{ color:'rgba(134,239,172,0.4)' }}>No vaccination records found</div>}
        </div>
      )}

      {tab === 'schedule' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vaccines.map(v => (
            <div key={v.name} className="glass rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="text-2xl">{v.icon}</div>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:'#d1fae5' }}>{v.name}</div>
                  <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>{v.interval}</div>
                </div>
              </div>
              <div style={{ fontSize:12, color:'rgba(209,250,229,0.7)' }}>Target: {v.target}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
