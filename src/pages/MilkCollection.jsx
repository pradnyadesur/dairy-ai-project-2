import { useState } from 'react';
import { Plus, TrendingUp, Droplets, IndianRupee, AlertCircle, RefreshCw } from 'lucide-react';
import { milk as milkApi } from '../api/client';
import { useApi, useMutation } from '../api/useApi';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function MilkCollection() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), farmer_id:'', animal_id:'', session:'morning', quantity:'', fat:'', snf:'', rate:52 });

  const { data: dailyData, loading: dailyLoading, error, refetch: refetchDaily } = useApi(() => milkApi.getDaily({ limit: 10 }), []);
  const { data: statsData, refetch: refetchStats } = useApi(() => milkApi.getStats(10), []);
  const { mutate: addEntry, loading: saving } = useMutation(milkApi.upsertDaily);

  const records = dailyData?.data || [];
  const stats   = statsData?.stats || {};

  const chartData = {
    labels: records.map(r => r.date?.slice(5)),
    datasets: [
      { label:'Morning', data: records.map(r => r.morning), borderColor:'#22c55e', backgroundColor:'rgba(34,197,94,0.06)', fill:true, tension:0.4, borderWidth:2, pointRadius:3 },
      { label:'Evening', data: records.map(r => r.evening), borderColor:'#3b82f6', backgroundColor:'rgba(59,130,246,0.06)', fill:true, tension:0.4, borderWidth:2, pointRadius:3 },
    ],
  };

  async function handleSave(e) {
    e.preventDefault();
    try {
      await milkApi.upsertDaily({ date: form.date, morning: form.session==='morning'?form.quantity:0, evening: form.session==='evening'?form.quantity:0, fat: form.fat, snf: form.snf, rate: form.rate });
      setShowForm(false);
      refetchDaily(); refetchStats();
    } catch(err) { alert(err.message); }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily:'Outfit', color:'#d1fae5' }}>🥛 Milk Collection</h1>
          <p style={{ fontSize:13, color:'rgba(134,239,172,0.6)', marginTop:2 }}>Record, track and analyze dairy milk production</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { refetchDaily(); refetchStats(); }} className="btn-outline flex items-center gap-2" style={{ fontSize:13 }}><RefreshCw size={13} /></button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2" style={{ fontSize:13 }}><Plus size={15} /> Add Entry</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Total Milk (10d)', value: stats.total_milk ? `${stats.total_milk}L` : '—', icon:'🥛', color:'#22c55e' },
          { label:'Total Income', value: stats.total_income ? `₹${Number(stats.total_income).toLocaleString()}` : '—', icon:'💰', color:'#f59e0b' },
          { label:'Avg Fat %', value: stats.avg_fat ? `${stats.avg_fat}%` : '—', icon:'🔬', color:'#3b82f6' },
          { label:'Avg Daily', value: stats.avg_daily ? `${stats.avg_daily}L` : '—', icon:'📊', color:'#a855f7' },
        ].map(k => (
          <div key={k.label} className="glass rounded-2xl p-4">
            <div className="text-2xl mb-1">{k.icon}</div>
            <div className="stat-number text-xl" style={{ color:k.color }}>{k.value}</div>
            <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>{k.label}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={16} style={{ color:'#f87171' }} />
          <span style={{ fontSize:13, color:'#f87171' }}>{error} — is the backend running?</span>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="glass rounded-2xl p-5 mb-6">
          <h3 style={{ fontSize:14, fontWeight:700, color:'#d1fae5', marginBottom:16 }}>New Milk Entry</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label:'Date', key:'date', type:'date' },
              { label:'Quantity (L)', key:'quantity', placeholder:'0.0' },
              { label:'Fat %', key:'fat', placeholder:'6.2' },
              { label:'SNF %', key:'snf', placeholder:'8.8' },
              { label:'Rate (₹/L)', key:'rate', placeholder:'52' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>{f.label.toUpperCase()}</label>
                <input className="input-field" style={{ fontSize:13, height:38 }} type={f.type||'text'} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} required={['date','quantity'].includes(f.key)} />
              </div>
            ))}
            <div>
              <label style={{ fontSize:11, color:'rgba(134,239,172,0.5)', fontWeight:600, display:'block', marginBottom:4 }}>SESSION</label>
              <select className="input-field" style={{ fontSize:13, height:38 }} value={form.session} onChange={e => setForm({...form,session:e.target.value})}>
                <option value="morning">Morning</option><option value="evening">Evening</option>
              </select>
            </div>
          </div>
          <div className="mt-4 p-3 rounded-xl" style={{ background:'rgba(34,197,94,0.06)', border:'1px solid rgba(34,197,94,0.15)' }}>
            <span style={{ fontSize:13, color:'#4ade80' }}>💰 Amount = {form.quantity && form.rate ? `₹${(parseFloat(form.quantity||0)*parseFloat(form.rate||0)).toFixed(2)}` : '₹0.00'}</span>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn-primary" style={{ fontSize:13 }} disabled={saving}>{saving?'Saving...':'Save Entry'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline" style={{ fontSize:13 }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="glass rounded-2xl p-5 mb-6">
        <h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5', marginBottom:16 }}>Morning vs Evening Collection</h3>
        <div style={{ height:200 }}>
          {dailyLoading ? <div style={{ color:'rgba(134,239,172,0.4)', textAlign:'center', paddingTop:80 }}>Loading chart…</div> :
            <Line data={chartData} options={{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{grid:{color:'rgba(34,197,94,0.06)'},ticks:{color:'rgba(134,239,172,0.5)',font:{size:10}}},y:{grid:{color:'rgba(34,197,94,0.06)'},ticks:{color:'rgba(134,239,172,0.5)',font:{size:10}}}} }} />
          }
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="px-5 py-4" style={{ borderBottom:'1px solid rgba(34,197,94,0.1)' }}>
          <h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Collection Records</h3>
        </div>
        <table className="data-table">
          <thead><tr><th>Date</th><th>Morning (L)</th><th>Evening (L)</th><th>Total (L)</th><th>Fat %</th><th>SNF %</th><th>Rate (₹)</th><th>Amount (₹)</th></tr></thead>
          <tbody>
            {dailyLoading ? <tr><td colSpan={8} style={{ textAlign:'center', color:'rgba(134,239,172,0.4)', padding:24 }}>Loading…</td></tr>
              : [...records].reverse().map(r => (
              <tr key={r.date}>
                <td style={{ fontWeight:500 }}>{r.date}</td>
                <td>{r.morning}</td><td>{r.evening}</td>
                <td style={{ fontWeight:700, color:'#22c55e' }}>{r.total}</td>
                <td>{r.fat ? `${Number(r.fat).toFixed(1)}%` : '—'}</td>
                <td>{r.snf ? `${Number(r.snf).toFixed(1)}%` : '—'}</td>
                <td>₹{r.rate}</td>
                <td style={{ fontWeight:700, color:'#fbbf24' }}>₹{Number(r.amount||0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
