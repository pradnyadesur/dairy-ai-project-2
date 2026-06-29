import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { TrendingUp, Users, Droplets, AlertTriangle, Syringe, Brain, Activity, Star, RefreshCw } from 'lucide-react';
import { dashboard as dashApi } from '../api/client';
import { useApi } from '../api/useApi';
import { useNavigate } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(34,197,94,0.06)' }, ticks: { color: 'rgba(134,239,172,0.5)', fontSize: 11 } },
    y: { grid: { color: 'rgba(34,197,94,0.06)' }, ticks: { color: 'rgba(134,239,172,0.5)', fontSize: 11 } },
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useApi(() => dashApi.getSummary(), []);

  const a   = data?.animals   || {};
  const f   = data?.farmers   || {};
  const milk = data?.milkTrend || [];
  const topP = data?.topProducers || [];
  const alerts = data?.vaccinationAlerts || [];
  const sick   = data?.sickAnimals || [];

  const kpis = [
    { label:'Total Animals',  value: a.total_animals || '—',  icon:'🐄', change:'Registered herd',    color:'#22c55e' },
    { label:"Today's Milk",   value: a.total_milk_today ? `${a.total_milk_today}L` : '—', icon:'🥛', change:'+3.5L vs yesterday', color:'#3b82f6' },
    { label:'Total Farmers',  value: f.total_farmers || '—',  icon:'👨‍🌾', change:'Active accounts',   color:'#a855f7' },
    { label:'Sick Animals',   value: a.sick_animals || 0,     icon:'🩺', change:'Needs attention',    color:'#ef4444' },
    { label:'Vaccines Due',   value: alerts.length,           icon:'💉', change:`${alerts.filter(v=>v.status==='Overdue').length} overdue`, color:'#f59e0b' },
    { label:'Pregnant',       value: a.pregnant_animals || 0, icon:'🤰', change:'In gestation',       color:'#ec4899' },
  ];

  const milkLineData = {
    labels: milk.map(r => r.date?.slice(5)),
    datasets: [{ label:'Total Milk (L)', data: milk.map(r => r.total), borderColor:'#22c55e', backgroundColor:'rgba(34,197,94,0.08)', fill:true, tension:0.4, pointBackgroundColor:'#22c55e', pointRadius:4, borderWidth:2 }],
  };

  const monthlyData = {
    labels: ['Jan','Feb','Mar','Apr','May','Jun'],
    datasets: [{ label:'Income (₹)', data:[62000,71000,68000,79000,85000,91000], backgroundColor:'rgba(34,197,94,0.6)', borderColor:'#22c55e', borderWidth:1, borderRadius:8 }],
  };

  const doughnutData = {
    labels: topP.map(p => p.name),
    datasets: [{ data: topP.map(p => p.milk_today), backgroundColor:['#22c55e','#3b82f6','#f59e0b','#a855f7','#ec4899'], borderColor:'#0a0f0d', borderWidth:2 }],
  };

  const aiInsights = [
    { icon:'🌡️', text:'Heat stress risk HIGH today (32°C). Provide extra water to all animals.', type:'warning' },
    { icon:'💡', text:'Murrah buffaloes producing 8% above average this week.', type:'success' },
    ...(alerts.filter(v=>v.status==='Overdue').map(v => ({ icon:'📅', text:`${v.animal_name} (${v.animal_id}) — ${v.vaccine} OVERDUE!`, type:'error' }))),
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily:'Outfit', color:'#d1fae5' }}>Smart Dashboard</h1>
          <p style={{ fontSize:13, color:'rgba(134,239,172,0.6)', marginTop:2 }}>
            {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })} • Anand Dairy Cooperative
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={refetch} className="btn-outline flex items-center gap-2" style={{ fontSize:13 }}><RefreshCw size={13} /> Refresh</button>
          <button onClick={() => navigate('/breed-recognition')} className="btn-primary flex items-center gap-2" style={{ fontSize:13 }}><Brain size={16} /> AI Breed Scan</button>
        </div>
      </div>

      {error && <div className="p-4 rounded-xl mb-4" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', fontSize:13, color:'#f87171' }}>⚠️ {error} — Start the backend: <code style={{ fontSize:12 }}>cd backend && npm start</code></div>}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {kpis.map(k => (
          <div key={k.label} className="glass rounded-2xl p-4 card-hover cursor-pointer">
            <div className="text-2xl mb-2">{loading ? '…' : k.icon}</div>
            <div className="stat-number text-2xl mb-0.5" style={{ color:k.color }}>{loading ? '…' : k.value}</div>
            <div style={{ fontSize:11, fontWeight:600, color:'#d1fae5' }}>{k.label}</div>
            <div style={{ fontSize:10, color:'rgba(134,239,172,0.5)', marginTop:2 }}>{k.change}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="glass rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Milk Collection Trend</h3>
              <p style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>Last 10 days (Litres)</p>
            </div>
            <div className="flex items-center gap-1 badge badge-green"><TrendingUp size={11} /> Live</div>
          </div>
          <div style={{ height:180 }}>
            {loading ? <div style={{ color:'rgba(134,239,172,0.4)', textAlign:'center', paddingTop:70 }}>Loading…</div>
              : <Line data={milkLineData} options={{ ...chartDefaults, plugins:{ legend:{ display:false } } }} />}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="mb-4">
            <h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Top Producers</h3>
            <p style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>By milk today</p>
          </div>
          <div style={{ height:150 }}>
            {loading || topP.length === 0 ? <div style={{ color:'rgba(134,239,172,0.4)', textAlign:'center', paddingTop:55 }}>No data</div>
              : <Doughnut data={doughnutData} options={{ ...chartDefaults, scales:undefined, plugins:{ legend:{ display:true, position:'bottom', labels:{ color:'rgba(134,239,172,0.7)', font:{ size:10 }, boxWidth:12, padding:8 } } }, cutout:'65%' }} />}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="glass rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Monthly Income</h3>
              <p style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>2025 (₹ Rupees)</p>
            </div>
            <span className="badge badge-green">₹{(data?.income?.total_income||91000).toLocaleString()}</span>
          </div>
          <div style={{ height:160 }}><Bar data={monthlyData} options={chartDefaults} /></div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4"><Brain size={16} style={{ color:'#22c55e' }} /><h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>AI Insights</h3></div>
          <div className="flex flex-col gap-2">
            {aiInsights.map((ins, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl" style={{ background: ins.type==='error'?'rgba(239,68,68,0.07)':ins.type==='warning'?'rgba(245,158,11,0.07)':ins.type==='success'?'rgba(34,197,94,0.07)':'rgba(59,130,246,0.07)', border:`1px solid ${ins.type==='error'?'rgba(239,68,68,0.15)':ins.type==='warning'?'rgba(245,158,11,0.15)':ins.type==='success'?'rgba(34,197,94,0.15)':'rgba(59,130,246,0.15)'}` }}>
                <span style={{ fontSize:14, flexShrink:0 }}>{ins.icon}</span>
                <span style={{ fontSize:11, color:'#d1fae5', lineHeight:1.4 }}>{ins.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4"><AlertTriangle size={16} style={{ color:'#f59e0b' }} /><h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Vaccination Alerts</h3></div>
          {loading ? <div style={{ color:'rgba(134,239,172,0.4)', textAlign:'center', padding:16 }}>Loading…</div>
            : alerts.length === 0 ? <div style={{ color:'rgba(134,239,172,0.4)', fontSize:13 }}>✅ All vaccinations on schedule</div>
            : alerts.map(v => (
            <div key={v.id} className="flex items-center gap-3 mb-2 p-2 rounded-xl" style={{ background: v.status==='Overdue'?'rgba(239,68,68,0.06)':'rgba(245,158,11,0.06)', border:`1px solid ${v.status==='Overdue'?'rgba(239,68,68,0.2)':'rgba(245,158,11,0.2)'}` }}>
              <span style={{ fontSize:18 }}>💉</span>
              <div className="flex-1">
                <div style={{ fontSize:12, fontWeight:600, color:'#d1fae5' }}>{v.animal_name}</div>
                <div style={{ fontSize:11, color:'rgba(134,239,172,0.5)' }}>{v.vaccine} • Due: {v.next_due}</div>
              </div>
              <span className={`badge ${v.status==='Overdue'?'badge-red':'badge-amber'}`}>{v.status}</span>
            </div>
          ))}
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4"><Star size={16} style={{ color:'#f59e0b' }} /><h3 style={{ fontSize:14, fontWeight:600, color:'#d1fae5' }}>Top Milk Producers</h3></div>
          {loading ? <div style={{ color:'rgba(134,239,172,0.4)', textAlign:'center', padding:16 }}>Loading…</div>
            : topP.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 mb-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: i===0?'#f59e0b':i===1?'#94a3b8':i===2?'#b45309':'rgba(34,197,94,0.2)', color: i<3?'#000':'#4ade80' }}>{i+1}</div>
              <div className="flex-1">
                <div style={{ fontSize:12, fontWeight:500, color:'#d1fae5' }}>{p.name}</div>
                <div style={{ fontSize:10, color:'rgba(134,239,172,0.5)' }}>{p.breed} • {p.farmer_name}</div>
              </div>
              <div style={{ fontSize:13, fontWeight:700, color:'#22c55e' }}>{p.milk_today}L</div>
              <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(34,197,94,0.1)' }}>
                <div className="h-full rounded-full" style={{ width:`${(p.milk_today/30)*100}%`, background:'linear-gradient(90deg,#16a34a,#22c55e)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
