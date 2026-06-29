import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Mic, Loader } from 'lucide-react';

const botResponses = {
  feed: "For a Gir cow (4-5 years, 400kg), I recommend:\n🌿 **Green Fodder**: 15-20 kg/day (Napier grass, maize)\n🌾 **Dry Fodder**: 3-4 kg/day (wheat straw, paddy straw)\n💊 **Concentrate**: 3-4 kg/day during peak lactation\n🧂 **Minerals**: 50g/day mineral mixture\n💧 **Water**: 50-60 liters/day",
  vaccine: "Recommended vaccination schedule:\n💉 **FMD** - Every 6 months\n💉 **HS + BQ** - Before monsoon (May-June)\n💉 **Brucellosis** - Heifers 4-8 months (once)\n💉 **PPR** - Once every 3 years\n💉 **Lumpy Skin** - Once every 3 years\n\n⚠️ Always consult your local veterinarian!",
  disease: "Common cattle diseases:\n🔴 **FMD** - Blisters on mouth/feet → Isolate immediately\n🔴 **Lumpy Skin** - Skin nodules → Antiviral + supportive care\n🔴 **Mastitis** - Hard/swollen udder → Antibiotic treatment\n🔴 **HS** - High fever, swelling → Penicillin injection\n\n📞 Call your vet: 1962 (Animal Helpline)",
  milk: "Milk yield optimization tips:\n🐄 Regular milking times (5 AM & 5 PM)\n🌿 Balanced nutrition with green fodder\n💧 Ensure 50-60L water per day\n🌡️ Prevent heat stress (fans, shade)\n🤝 Gentle handling reduces stress\n⏱️ Complete milking in 5-7 minutes",
  breed: "Top dairy breeds in India:\n🥇 **Murrah Buffalo** - 18-30 L/day\n🥈 **Gir Cow** - 15-20 L/day\n🥉 **Sahiwal Cow** - 12-18 L/day\n4️⃣ **Jaffarabadi Buffalo** - 15-25 L/day\n5️⃣ **Mehsana Buffalo** - 15-20 L/day",
  pregnancy: "Pregnancy care guide:\n📅 Gestation period: 280-285 days (cattle), 305-315 days (buffalo)\n🥗 Increase feed by 30% in last 2 months\n💊 Give mineral supplements\n🏥 Deworming at 6th month\n🔍 Signs of calving: swollen vulva, restlessness, milk let-down\n📞 Keep vet contact ready from 270th day",
};

function getBotResponse(input) {
  const lower = input.toLowerCase();
  if (lower.includes('feed') || lower.includes('fodder') || lower.includes('nutrition')) return botResponses.feed;
  if (lower.includes('vaccin') || lower.includes('injection') || lower.includes('dose')) return botResponses.vaccine;
  if (lower.includes('disease') || lower.includes('sick') || lower.includes('ill') || lower.includes('fmd') || lower.includes('lumpy')) return botResponses.disease;
  if (lower.includes('milk') || lower.includes('yield') || lower.includes('production')) return botResponses.milk;
  if (lower.includes('breed') || lower.includes('best cow') || lower.includes('best buffalo')) return botResponses.breed;
  if (lower.includes('pregnant') || lower.includes('pregnancy') || lower.includes('calving')) return botResponses.pregnancy;
  return "I'm DairyAI Assistant 🐄\n\nI can help you with:\n• **Feed recommendations**\n• **Vaccination schedules**\n• **Disease information**\n• **Milk yield tips**\n• **Breed selection**\n• **Pregnancy care**\n\nPlease ask me any of these questions!";
}

function formatText(text) {
  return text.split('\n').map((line, i) => {
    const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return <div key={i} dangerouslySetInnerHTML={{ __html: formatted || '&nbsp;' }} style={{ lineHeight: 1.6 }} />;
  });
}

const quickQueries = ['Best feed for Gir cow?', 'Vaccination schedule?', 'Mastitis treatment?', 'How to increase milk yield?'];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, from: 'bot', text: 'Namaste! 🙏 I\'m DairyAI Assistant. How can I help you today?\n\nAsk me about **feed**, **vaccines**, **diseases**, or **milk production**!' }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = (text) => {
    const q = text || input.trim();
    if (!q) return;
    setMessages(m => [...m, { id: Date.now(), from: 'user', text: q }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(m => [...m, { id: Date.now() + 1, from: 'bot', text: getBotResponse(q) }]);
    }, 1200);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center transition-all"
        style={{
          background: 'linear-gradient(135deg, #16a34a, #22c55e)',
          boxShadow: '0 0 30px rgba(34,197,94,0.5), 0 4px 20px rgba(0,0,0,0.3)',
          transform: open ? 'rotate(180deg)' : 'none',
        }}
      >
        {open ? <X size={22} color="white" style={{ transform: 'rotate(180deg)' }} /> : <MessageCircle size={22} color="white" />}
      </button>

      {/* Chat window */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-80 rounded-2xl overflow-hidden flex flex-col"
          style={{
            height: 480,
            background: '#0d1710',
            border: '1px solid rgba(34,197,94,0.25)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(34,197,94,0.1)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-3 px-4 py-3"
            style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg" style={{ background: 'rgba(255,255,255,0.2)' }}>🐄</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'white' }}>DairyAI Assistant</div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#d1fae5', animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }}>Online</span>
              </div>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: 999 }}>EN | हि | ಕ</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3" style={{ gap: 12, display: 'flex', flexDirection: 'column' }}>
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.from === 'bot' && (
                  <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center mr-2" style={{ background: 'rgba(34,197,94,0.15)', fontSize: 12, alignSelf: 'flex-end' }}>🐄</div>
                )}
                <div className={m.from === 'bot' ? 'chat-bubble-bot' : 'chat-bubble-user'}>
                  {formatText(m.text)}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-end gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.15)', fontSize: 12 }}>🐄</div>
                <div className="chat-bubble-bot flex items-center gap-1 py-3">
                  <div className="typing-dot w-1.5 h-1.5 rounded-full" style={{ background: '#4ade80' }} />
                  <div className="typing-dot w-1.5 h-1.5 rounded-full" style={{ background: '#4ade80' }} />
                  <div className="typing-dot w-1.5 h-1.5 rounded-full" style={{ background: '#4ade80' }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick queries */}
          <div className="px-3 py-2 flex gap-1.5 overflow-x-auto" style={{ borderTop: '1px solid rgba(34,197,94,0.1)' }}>
            {quickQueries.map(q => (
              <button
                key={q}
                onClick={() => send(q)}
                className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs transition-colors"
                style={{ background: 'rgba(34,197,94,0.1)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)', whiteSpace: 'nowrap' }}
              >
                {q.slice(0, 20)}...
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 py-3 flex items-center gap-2" style={{ borderTop: '1px solid rgba(34,197,94,0.1)' }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask about feed, vaccines..."
              className="flex-1"
              style={{
                background: 'rgba(22,32,24,0.8)',
                border: '1px solid rgba(34,197,94,0.2)',
                borderRadius: 10,
                padding: '8px 12px',
                color: '#d1fae5',
                fontSize: 12,
                outline: 'none',
              }}
            />
            <button
              onClick={() => send()}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
              style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}
            >
              <Send size={13} color="white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
