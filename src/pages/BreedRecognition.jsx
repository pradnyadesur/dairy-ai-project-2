import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Camera, X, Brain, CheckCircle, AlertTriangle, ChevronRight, Info, Zap, RotateCcw } from 'lucide-react';
import { breeds } from '../data/breeds';

// Simulated AI results for different uploaded images
const mockResults = [
  {
    breed: 'Gir',
    confidence: 98.2,
    type: 'Cow',
    bcs: 'Healthy',
    bcsScore: 3.5,
    estimatedWeight: 418,
    estimatedAge: 4.8,
    disease: null,
    milkPrediction: 18.5,
    feedRecommendation: {
      greenFodder: '20 kg/day (Napier grass)',
      dryFodder: '3 kg/day (Wheat straw)',
      concentrate: '4 kg/day (Rice bran + Oil cake)',
      minerals: '50g/day mineral mixture',
      water: '55 liters/day',
    },
    alternativeBreeds: [
      { name: 'Kankrej', confidence: 1.2 },
      { name: 'Rathi', confidence: 0.6 },
    ]
  },
  {
    breed: 'Murrah',
    confidence: 96.7,
    type: 'Buffalo',
    bcs: 'Normal',
    bcsScore: 3.0,
    estimatedWeight: 510,
    estimatedAge: 5.5,
    disease: { name: 'Mastitis (Early Stage)', severity: 'Moderate', treatment: 'Antibiotic therapy (Penicillin) + Oxytocin for milk let-down', advice: 'Consult veterinarian immediately. Separate from other animals.' },
    milkPrediction: 22.0,
    feedRecommendation: {
      greenFodder: '25 kg/day (Berseem + Napier)',
      dryFodder: '4 kg/day (Wheat straw)',
      concentrate: '5 kg/day (Maize + Soya)',
      minerals: '60g/day mineral mixture',
      water: '70 liters/day',
    },
    alternativeBreeds: [
      { name: 'Nili Ravi', confidence: 2.8 },
      { name: 'Mehsana', confidence: 0.5 },
    ]
  },
  {
    breed: 'Sahiwal',
    confidence: 94.5,
    type: 'Cow',
    bcs: 'Normal',
    bcsScore: 3.2,
    estimatedWeight: 385,
    estimatedAge: 5.2,
    disease: null,
    milkPrediction: 14.2,
    feedRecommendation: {
      greenFodder: '18 kg/day (Berseem + Maize)',
      dryFodder: '3 kg/day (Paddy straw)',
      concentrate: '3.5 kg/day (Cotton seed cake)',
      minerals: '45g/day mineral mixture',
      water: '50 liters/day',
    },
    alternativeBreeds: [
      { name: 'Red Sindhi', confidence: 4.2 },
      { name: 'Tharparkar', confidence: 1.3 },
    ]
  },
];

const bcsColors = { 'Very Thin': '#ef4444', 'Thin': '#f97316', 'Normal': '#f59e0b', 'Healthy': '#22c55e', 'Overweight': '#a855f7' };

export default function BreedRecognition() {
  const [phase, setPhase] = useState('upload'); // upload | scanning | results
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStep, setScanStep] = useState('');
  const resultRef = useRef(null);

  const runScan = (file) => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPhase('scanning');
    setScanProgress(0);

    const steps = [
      [0, 'Loading image...'],
      [15, 'Animal detection (YOLOv12)...'],
      [35, 'Feature extraction (EfficientNetB3)...'],
      [55, 'Breed classification...'],
      [70, 'Body condition scoring...'],
      [80, 'Disease screening...'],
      [90, 'Weight & age estimation...'],
      [100, 'Generating recommendations...'],
    ];

    steps.forEach(([progress, step], i) => {
      setTimeout(() => {
        setScanProgress(progress);
        setScanStep(step);
        if (i === steps.length - 1) {
          setTimeout(() => {
            const r = mockResults[Math.floor(Math.random() * mockResults.length)];
            setResult(r);
            setPhase('results');
            setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
          }, 600);
        }
      }, i * 400);
    });
  };

  const onDrop = useCallback((files) => {
    if (files[0]) runScan(files[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, multiple: false
  });

  const reset = () => {
    setPhase('upload');
    setPreviewUrl(null);
    setResult(null);
    setScanProgress(0);
  };

  const breedInfo = result ? breeds.find(b => b.name === result.breed) : null;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Outfit', color: '#d1fae5' }}>
            🔬 AI Breed Scanner
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.6)', marginTop: 2 }}>
            Upload a photo to identify breed, detect disease, and get AI recommendations
          </p>
        </div>
        {phase !== 'upload' && (
          <button onClick={reset} className="btn-outline flex items-center gap-2" style={{ fontSize: 13 }}>
            <RotateCcw size={14} /> New Scan
          </button>
        )}
      </div>

      {/* AI Model Info */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { label: 'YOLOv12', desc: 'Animal Detection', color: '#22c55e' },
          { label: 'EfficientNetB3', desc: 'Breed Classification', color: '#3b82f6' },
          { label: 'ViT', desc: 'Feature Analysis', color: '#a855f7' },
          { label: '21 Breeds', desc: 'Indian Dataset', color: '#f59e0b' },
        ].map(m => (
          <div
            key={m.label}
            className="flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: 'rgba(22,32,24,0.6)', border: `1px solid ${m.color}30`, fontSize: 12 }}
          >
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
            <span style={{ fontWeight: 700, color: m.color }}>{m.label}</span>
            <span style={{ color: 'rgba(134,239,172,0.5)' }}>{m.desc}</span>
          </div>
        ))}
      </div>

      {/* Upload Zone */}
      {phase === 'upload' && (
        <div
          {...getRootProps()}
          className="glass rounded-3xl p-12 text-center cursor-pointer transition-all mb-6"
          style={{
            border: isDragActive ? '2px dashed #22c55e' : '2px dashed rgba(34,197,94,0.25)',
            background: isDragActive ? 'rgba(34,197,94,0.05)' : undefined,
          }}
        >
          <input {...getInputProps()} />
          <div className="float-anim">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-5xl"
              style={{ background: 'linear-gradient(135deg, rgba(22,163,74,0.2), rgba(34,197,94,0.1))', border: '2px solid rgba(34,197,94,0.3)' }}
            >
              🐄
            </div>
          </div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#d1fae5', fontFamily: 'Outfit' }}>
            Drop your cattle/buffalo photo here
          </h2>
          <p style={{ fontSize: 13, color: 'rgba(134,239,172,0.5)', marginBottom: 20 }}>
            Supports JPG, PNG, HEIC • Mobile camera capture supported
          </p>
          <div className="flex gap-3 justify-center">
            <button className="btn-primary flex items-center gap-2" style={{ fontSize: 13 }}>
              <Upload size={15} /> Upload Photo
            </button>
            <button className="btn-outline flex items-center gap-2" style={{ fontSize: 13 }}>
              <Camera size={15} /> Use Camera
            </button>
          </div>
          <p style={{ fontSize: 11, color: 'rgba(134,239,172,0.3)', marginTop: 16 }}>
            Best results: clear photo in natural light, animal clearly visible
          </p>
        </div>
      )}

      {/* Scanning Phase */}
      {(phase === 'scanning' || phase === 'results') && previewUrl && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Image with scan overlay */}
          <div className="glass rounded-2xl overflow-hidden relative" style={{ aspectRatio: '4/3' }}>
            <img src={previewUrl} alt="Uploaded" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {phase === 'scanning' && (
              <>
                <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.4)' }} />
                {/* Scan line */}
                <div
                  className="scan-line absolute left-0 right-0 h-0.5"
                  style={{ background: 'linear-gradient(90deg, transparent, #22c55e, transparent)', boxShadow: '0 0 10px #22c55e' }}
                />
                {/* Corner brackets */}
                {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((pos, i) => (
                  <div key={i} className={`absolute ${pos} w-8 h-8`} style={{
                    borderTop: i < 2 ? '2px solid #22c55e' : 'none',
                    borderBottom: i >= 2 ? '2px solid #22c55e' : 'none',
                    borderLeft: i % 2 === 0 ? '2px solid #22c55e' : 'none',
                    borderRight: i % 2 === 1 ? '2px solid #22c55e' : 'none',
                  }} />
                ))}
                {/* Center target */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <div className="pulse-ring absolute inset-0 w-16 h-16 rounded-full" style={{ border: '2px solid #22c55e' }} />
                    <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ border: '2px solid #22c55e', background: 'rgba(34,197,94,0.1)' }}>
                      <Brain size={24} style={{ color: '#22c55e' }} />
                    </div>
                  </div>
                </div>
              </>
            )}
            {phase === 'results' && result && (
              <>
                {/* Result overlay tag */}
                <div
                  className="absolute top-4 left-4 px-3 py-1.5 rounded-xl"
                  style={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,197,94,0.4)', backdropFilter: 'blur(10px)' }}
                >
                  <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>🔬 Detected</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>{result.breed} {result.type}</div>
                </div>
                <div
                  className="absolute top-4 right-4 px-3 py-1.5 rounded-xl"
                  style={{ background: 'rgba(34,197,94,0.9)', backdropFilter: 'blur(10px)' }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'white' }}>{result.confidence}%</div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.8)' }}>CONFIDENCE</div>
                </div>
              </>
            )}
          </div>

          {/* Scan progress / quick results */}
          <div className="glass rounded-2xl p-5">
            {phase === 'scanning' ? (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="spin-slow w-10 h-10 rounded-full flex items-center justify-center" style={{ border: '2px solid #22c55e', borderTopColor: 'transparent' }}>
                    <Brain size={18} style={{ color: '#22c55e' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#d1fae5' }}>AI Analysis Running</div>
                    <div style={{ fontSize: 12, color: '#4ade80' }}>{scanStep}</div>
                  </div>
                </div>
                {/* Progress bar */}
                <div style={{ background: 'rgba(34,197,94,0.1)', borderRadius: 8, height: 8, marginBottom: 16, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      borderRadius: 8,
                      background: 'linear-gradient(90deg, #16a34a, #22c55e)',
                      width: `${scanProgress}%`,
                      transition: 'width 0.4s ease',
                      boxShadow: '0 0 10px rgba(34,197,94,0.5)',
                    }}
                  />
                </div>
                <div style={{ fontSize: 13, color: 'rgba(134,239,172,0.6)', textAlign: 'center' }}>{scanProgress}% Complete</div>
                <div className="mt-6 flex flex-col gap-2">
                  {['Animal Detection', 'Breed Classification', 'Health Assessment', 'Disease Screening', 'Feed Planning'].map((s, i) => (
                    <div key={s} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ background: scanProgress > i * 20 ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${scanProgress > i * 20 ? '#22c55e' : 'rgba(255,255,255,0.1)'}` }}
                      >
                        {scanProgress > i * 20 && <CheckCircle size={10} style={{ color: '#22c55e' }} />}
                      </div>
                      <span style={{ fontSize: 12, color: scanProgress > i * 20 ? '#4ade80' : 'rgba(134,239,172,0.3)' }}>{s}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : result ? (
              <div ref={resultRef}>
                <div className="mb-4" style={{ fontSize: 13, fontWeight: 700, color: '#22c55e', letterSpacing: '0.1em' }}>✅ SCAN COMPLETE</div>
                {/* Main result */}
                <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <div className="text-3xl font-black mb-1 gradient-text" style={{ fontFamily: 'Outfit' }}>{result.breed}</div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="badge badge-green">{result.type}</span>
                    <span className="badge badge-blue">{result.confidence}% Confidence</span>
                  </div>
                  {/* Confidence bar */}
                  <div style={{ background: 'rgba(34,197,94,0.1)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                    <div
                      className="confidence-bar"
                      style={{ height: '100%', width: `${result.confidence}%`, background: 'linear-gradient(90deg, #16a34a, #22c55e)', borderRadius: 4 }}
                    />
                  </div>
                </div>
                {/* Quick stats */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'BCS', value: result.bcs, icon: '❤️' },
                    { label: 'Weight', value: `~${result.estimatedWeight} kg`, icon: '⚖️' },
                    { label: 'Age', value: `~${result.estimatedAge} yrs`, icon: '📅' },
                    { label: 'Milk/Day', value: `${result.milkPrediction}L`, icon: '🥛' },
                  ].map(s => (
                    <div key={s.label} className="p-2.5 rounded-xl" style={{ background: 'rgba(22,32,24,0.8)', border: '1px solid rgba(34,197,94,0.1)' }}>
                      <div style={{ fontSize: 16 }}>{s.icon}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#d1fae5' }}>{s.value}</div>
                      <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.5)' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Detailed Results */}
      {phase === 'results' && result && breedInfo && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Breed Info */}
          <div className="glass rounded-2xl p-5">
            <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: '#d1fae5' }}>
              <span className="text-xl">{breedInfo.emoji}</span>
              Breed Information
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Origin', value: breedInfo.origin },
                { label: 'Milk Yield', value: breedInfo.milkProduction },
                { label: 'Fat Content', value: breedInfo.fatContent },
                { label: 'Climate', value: breedInfo.climate },
                { label: 'Color', value: breedInfo.color },
                { label: 'Avg Weight', value: breedInfo.weight },
              ].map(f => (
                <div key={f.label}>
                  <div style={{ fontSize: 10, color: 'rgba(134,239,172,0.5)', fontWeight: 600, letterSpacing: '0.05em' }}>{f.label.toUpperCase()}</div>
                  <div style={{ fontSize: 12, color: '#d1fae5', marginTop: 2 }}>{f.value}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(134,239,172,0.7)', lineHeight: 1.6 }}>{breedInfo.description}</div>
            {/* Tags */}
            <div className="flex gap-2 mt-3 flex-wrap">
              {breedInfo.tags.map(t => <span key={t} className="badge badge-green">{t}</span>)}
            </div>
            {/* Alternatives */}
            {result.alternativeBreeds.length > 0 && (
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(34,197,94,0.1)' }}>
                <div style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)', marginBottom: 8 }}>Alternative matches:</div>
                {result.alternativeBreeds.map(b => (
                  <div key={b.name} className="flex items-center justify-between mb-1">
                    <span style={{ fontSize: 12, color: 'rgba(209,250,229,0.6)' }}>{b.name}</span>
                    <span style={{ fontSize: 11, color: 'rgba(134,239,172,0.4)' }}>{b.confidence}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Disease Detection */}
          <div className="glass rounded-2xl p-5">
            <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: '#d1fae5' }}>
              🩺 Disease Detection
            </h3>
            {result.disease ? (
              <div>
                <div className="p-3 rounded-xl mb-4" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} style={{ color: '#ef4444' }} />
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#f87171' }}>{result.disease.name}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div><span style={{ fontSize: 10, color: 'rgba(239,68,68,0.6)' }}>SEVERITY</span><br /><span style={{ fontSize: 12, color: '#fca5a5' }}>{result.disease.severity}</span></div>
                    <div><span style={{ fontSize: 10, color: 'rgba(239,68,68,0.6)' }}>TREATMENT</span><br /><span style={{ fontSize: 12, color: '#fca5a5' }}>{result.disease.treatment}</span></div>
                    <div><span style={{ fontSize: 10, color: 'rgba(239,68,68,0.6)' }}>VET ADVICE</span><br /><span style={{ fontSize: 12, color: '#fca5a5' }}>{result.disease.advice}</span></div>
                  </div>
                </div>
                <div className="p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <span style={{ fontSize: 12, color: '#fbbf24' }}>📞 Animal Helpline: <strong>1962</strong></span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={18} style={{ color: '#22c55e' }} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#4ade80' }}>No Disease Detected</span>
                </div>
                <p style={{ fontSize: 12, color: 'rgba(134,239,172,0.7)' }}>Animal appears healthy. Continue regular vaccination schedule and health monitoring.</p>
              </div>
            )}

            {/* BCS */}
            <div className="mt-4">
              <div style={{ fontSize: 12, fontWeight: 600, color: '#d1fae5', marginBottom: 8 }}>Body Condition Score (BCS)</div>
              <div className="flex gap-1 mb-2">
                {[1,2,3,4,5].map(n => (
                  <div
                    key={n}
                    className="flex-1 h-2 rounded"
                    style={{ background: n <= result.bcsScore ? bcsColors[result.bcs] : 'rgba(255,255,255,0.1)' }}
                  />
                ))}
              </div>
              <div className="flex justify-between items-center">
                <span style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)' }}>Very Thin</span>
                <span className="badge" style={{ background: `${bcsColors[result.bcs]}20`, color: bcsColors[result.bcs], border: `1px solid ${bcsColors[result.bcs]}50`, fontSize: 11 }}>{result.bcs}</span>
                <span style={{ fontSize: 11, color: 'rgba(134,239,172,0.5)' }}>Overweight</span>
              </div>
            </div>

            {/* Feed Recommendation */}
            <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(22,32,24,0.8)', border: '1px solid rgba(34,197,94,0.15)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', marginBottom: 8 }}>🌿 Feed Recommendation</div>
              {Object.entries(result.feedRecommendation).map(([k, v]) => (
                <div key={k} className="flex items-start gap-2 mb-1.5">
                  <span style={{ fontSize: 14, flexShrink: 0 }}>
                    {k === 'greenFodder' ? '🌾' : k === 'dryFodder' ? '🌿' : k === 'concentrate' ? '🫘' : k === 'minerals' ? '💊' : '💧'}
                  </span>
                  <span style={{ fontSize: 11, color: 'rgba(209,250,229,0.7)' }}>
                    <strong style={{ color: '#86efac' }}>{k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}:</strong> {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
