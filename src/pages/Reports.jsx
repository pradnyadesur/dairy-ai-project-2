import { useState } from 'react';
import { FileText, Download, BarChart3, PieChart, TrendingUp, Printer } from 'lucide-react';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { animals, milkRecords } from '../data/mockData';
import { breeds } from '../data/breeds';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(34,197,94,0.05)' }, ticks: { color: 'rgba(134,239,172,0.4)', font: { size: 10 } } },
    y: { grid: { color: 'rgba(34,197,94,0.05)' }, ticks: { color: 'rgba(134,239,172,0.4)', font: { size: 10 } } },
  },
};

export default function Reports() {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2000);
  };

  const totalMilk = milkRecords.reduce((s, r) => s + r.total, 0);
  const totalIncome = milkRecords.reduce((s, r) => s + r.amount, 0);

  const breedTypeCount = breeds.reduce((acc, b) => {
    acc[b.type] = (acc[b.type] || 0) + 1;
    return acc;
  }, {});

  const doughnutData = {
    labels: Object.keys(breedTypeCount),
    datasets: [{
      data: Object.values(breedTypeCount),
      backgroundColor: ['#22c55e', '#3b82f6'],
      borderColor: '#0a0f0d',
      borderWidth: 2,
    }],
  };

  const barData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Income ₹',
      data: [62000, 71000, 68000, 79000, 85000, 91000],
      backgroundColor: 'rgba(34,197,94,0.6)',
      borderColor: '#22c55e',
      borderRadius: 6,
    }],
  };

  const lineData = {
    labels: milkRecords.map(r => r.date.slice(5)),
    datasets: [{
      label: 'Milk L',
      data: milkRecords.map(r => r.total),
      borderColor: '#22c55e',
      backgroundColor: 'rgba(34,197,94,0.08)',
      fill: true, tension: 0.4, borderWidth: 2, pointRadius: 3,
    }],
  };

  const reportTypes = [
    { id: 'milk', title: 'Milk Production Report', desc: 'Daily/Monthly milk collection, fat %, SNF, total income', icon: '🥛', color: '#22c55e' },
    { id: 'breed', title: 'Breed Analysis Report', desc: 'Breed distribution, top performers, AI scan history', icon: '🐄', color: '#3b82f6' },
    { id: 'health', title: 'Animal Health Report', desc: 'Disease history, vaccination status, health scores', icon: '🩺', color: '#a855f7' },
    { id: 'income', title: 'Financial Report', desc: 'Income, expenses, profit, feed cost breakdown', icon: '💰', color: '#f59e0b' },
    { id: 'farmer', title: 'Farmer Report', desc: 'Individual farmer milk contribution and earnings', icon: '👨‍🌾', color: '#ec4899' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Outfit', color: '#d1fae5' }}>📊 AI Reports</h1>
          <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.6)', marginTop: 2 }}>
            Generate comprehensive PDF reports with AI analysis
          </p>
        </div>
      </div>

      {/* Report Generator */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#d1fae5', marginBottom: 4 }}>🤖 AI Report Generator</h3>
        <p style={{ fontSize: 12, color: 'rgba(134,239,172,0.5)', marginBottom: 16 }}>Select report type and period, then generate PDF using ReportLab AI</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', fontWeight: 600, display: 'block', marginBottom: 4 }}>REPORT TYPE</label>
            <select className="input-field" style={{ fontSize: 13, height: 38 }}>
              {reportTypes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', fontWeight: 600, display: 'block', marginBottom: 4 }}>DATE RANGE</label>
            <select className="input-field" style={{ fontSize: 13, height: 38 }}>
              {['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'This Year'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleGenerate}
            className="btn-primary flex items-center gap-2"
            style={{ fontSize: 13 }}
            disabled={generating}
          >
            {generating ? (
              <>
                <div className="spin-slow w-4 h-4 rounded-full" style={{ border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white' }} />
                Generating...
              </>
            ) : (
              <>
                <FileText size={15} />
                Generate PDF Report
              </>
            )}
          </button>
          {generated && (
            <button className="btn-outline flex items-center gap-2" style={{ fontSize: 13, color: '#22c55e' }}>
              <Download size={15} />
              Download PDF
            </button>
          )}
        </div>

        {generated && (
          <div className="mt-4 p-3 rounded-xl flex items-center gap-3" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <div className="text-2xl">✅</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#4ade80' }}>Report Generated Successfully!</div>
              <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)' }}>milk_production_report_june2025.pdf • 2.4 MB • AI Analysis Included</div>
            </div>
          </div>
        )}
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {reportTypes.map(r => (
          <div key={r.id} className="glass rounded-2xl p-4 card-hover cursor-pointer glow-green-hover">
            <div className="flex items-start gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: `${r.color}15`, border: `1px solid ${r.color}30` }}
              >
                {r.icon}
              </div>
              <div className="flex-1">
                <div style={{ fontSize: 13, fontWeight: 700, color: '#d1fae5' }}>{r.title}</div>
                <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', lineHeight: 1.4 }}>{r.desc}</div>
              </div>
            </div>
            <button className="btn-outline w-full flex items-center justify-center gap-2" style={{ fontSize: 12, padding: '8px 12px' }}>
              <Download size={12} /> Generate
            </button>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Milk (10d)', value: `${totalMilk.toFixed(0)}L`, icon: '🥛', color: '#22c55e' },
          { label: 'Total Income', value: `₹${totalIncome.toLocaleString()}`, icon: '💰', color: '#f59e0b' },
          { label: 'Active Animals', value: animals.filter(a => a.status === 'Active').length, icon: '🐄', color: '#3b82f6' },
          { label: 'AI Scans Done', value: 127, icon: '🔬', color: '#a855f7' },
        ].map(s => (
          <div key={s.label} className="glass rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="stat-number text-xl" style={{ color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Visual Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5">
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#d1fae5', marginBottom: 12 }}>Breed Distribution</h3>
          <div style={{ height: 160 }}>
            <Doughnut data={doughnutData} options={{ ...chartOpts, scales: undefined, plugins: { legend: { display: true, position: 'bottom', labels: { color: 'rgba(134,239,172,0.6)', font: { size: 10 }, boxWidth: 10 } } }, cutout: '65%' }} />
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#d1fae5', marginBottom: 12 }}>Monthly Income</h3>
          <div style={{ height: 160 }}>
            <Bar data={barData} options={chartOpts} />
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 style={{ fontSize: 13, fontWeight: 600, color: '#d1fae5', marginBottom: 12 }}>Milk Trend</h3>
          <div style={{ height: 160 }}>
            <Line data={lineData} options={chartOpts} />
          </div>
        </div>
      </div>
    </div>
  );
}
