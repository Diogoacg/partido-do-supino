import { useState, useEffect, useRef } from 'react'
import './index.css'

// --- CONFIGURAÇÃO ---
const HARDCODED_KEY = "AIzaSy..."; // <--- COLA A TUA CHAVE COMPLETA AQUI DENTRO DAS ASPAS
// --------------------

function App() {
  // Estados para os Inputs e Lógica
  const [userQuestion, setUserQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState([{ type: 'bot', text: 'SYSTEM READY.\nASK ME FOR GUIDANCE, SINNER.' }]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Estados para Gestão da API Key
  const [apiKey, setApiKey] = useState(localStorage.getItem("gemini_key") || HARDCODED_KEY);
  const [showApiInput, setShowApiInput] = useState(false);
  const [secretCount, setSecretCount] = useState(0);

  // Estados das Calculadoras
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [rmResult, setRmResult] = useState(null);
  
  const [bodyWeight, setBodyWeight] = useState("");
  const [proteinResult, setProteinResult] = useState(null);
  
  const [legDays, setLegDays] = useState("");
  const [penanceResult, setPenanceResult] = useState(null);

  // Estados Visuais
  const [showPopup, setShowPopup] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  
  // Botão que foge
  const [btnStyle, setBtnStyle] = useState({});
  const [btnText, setBtnText] = useState("VOTE LEFT");

  // Scroll automático do chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  // --- LÓGICA DO MENU SECRETO ---
  const triggerSecret = () => {
    const newCount = secretCount + 1;
    setSecretCount(newCount);
    if (newCount === 5) {
      setShowApiInput(true);
      alert("ADMIN MODE UNLOCKED: Paste your Gemini Key.");
      setSecretCount(0);
    }
  };

  const saveKey = () => {
    // Garante que não há espaços extra
    const cleanKey = apiKey.trim();
    localStorage.setItem("gemini_key", cleanKey);
    setApiKey(cleanKey);
    setShowApiInput(false);
    alert("KEY SAVED! AI IS NOW ACTIVE.");
  };

  // --- LÓGICA DO CHAT BOT ---
  const askProphet = async () => {
    if (!userQuestion.trim()) return;

    // Adiciona msg do user
    const newMsgs = [...chatMessages, { type: 'user', text: userQuestion.toUpperCase() }];
    setChatMessages(newMsgs);
    const currentQ = userQuestion;
    setUserQuestion("");
    setIsTyping(true);

    // Determina qual chave usar (Input ou Hardcoded) e limpa espaços
    const rawKey = apiKey || HARDCODED_KEY;
    const activeKey = rawKey ? rawKey.trim() : "";

    // Lógica IA vs Fake
    if (activeKey.length > 10) {
      const prompt = `You are the leader of the 'Christian Liberal Bench Press Party'. You are a mix of a strict preacher, a hardcore bodybuilder, and a ruthless capitalist. You hate cardio, taxes, and weakness. Answer this question briefly and aggressively: "${currentQ}"`;
      
      // LISTA DE MODELOS (Atualizada com a tua lista real)
      const modelsToTry = [
        "gemini-2.5-flash-lite",                // 10 RPM (Melhor opção)
        "gemini-2.5-flash",                     // 5 RPM (Quota apertada mas disponível)
        "gemini-1.5-flash"                      // Fallback
      ];

      let success = false;
      let lastError = "";

      for (const model of modelsToTry) {
        try {
          console.log(`Trying model: ${model}...`);
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });

          // Se for erro de Rate Limit (429) ou Not Found (404), lança erro para tentar o próximo
          if (!response.ok) {
            const status = response.status;
            const errorData = await response.json().catch(() => ({}));
            const msg = errorData.error?.message || "Unknown error";
            throw new Error(`Status ${status}: ${msg}`);
          }

          const data = await response.json();
          const reply = data.candidates[0].content.parts[0].text;
          setChatMessages(prev => [...prev, { type: 'bot', text: reply.toUpperCase() }]);
          success = true;
          break; // Sucesso! Sai do loop

        } catch (e) {
          console.warn(`Model ${model} failed:`, e.message);
          lastError = e.message;
          // Continua para o próximo modelo no loop
        }
      }

      if (!success) {
        // Se todos falharem
        console.error("All models failed.");
        let errorMsg = "ERROR: SIGNAL WEAK. FALLING BACK TO DOGMA.";
        
        if (lastError.includes("429") || lastError.includes("Quota")) {
          errorMsg = "THE SPIRITS ARE BUSY (QUOTA FULL). WAIT 1 MINUTE.";
        } else if (lastError.includes("404")) {
          errorMsg = "ERROR: MODEL NOT FOUND (CHECK API KEY REGION).";
        }

        setChatMessages(prev => [...prev, { type: 'bot', text: errorMsg }]);
        fakeResponse(currentQ);
      }

    } else {
      setTimeout(() => fakeResponse(currentQ), 600);
    }
    setIsTyping(false);
  };

  const fakeResponse = (q) => {
    const lowerQ = q.toLowerCase();
    let answer = "";
    if (lowerQ.includes("cardio")) answer = "CARDIO IS A SIN. REPENT WITH 50 SQUATS.";
    else if (lowerQ.includes("protein")) answer = "EAT THE CHICKEN. BECOME THE CHICKEN.";
    else if (lowerQ.includes("tax")) answer = "TAXES ARE FOR PEOPLE WITH SMALL CALVES.";
    else answer = "THE ANSWER IS ALWAYS: ADD MORE WEIGHT.";
    
    setChatMessages(prev => [...prev, { type: 'bot', text: answer }]);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') askProphet();
  }

  // --- CALCULADORAS ---
  const calculate1RM = () => {
    if (!weight || !reps) {
      setRmResult("INPUT NUMBERS, NOT EXCUSES.");
      return;
    }
    const res = Math.round(weight * (1 + (reps / 30)));
    setRmResult(`THEORETICAL MAX: ${res} KG\n(IF YOU BELIEVE HARD ENOUGH)`);
  };

  const calculateProtein = () => {
    if (!bodyWeight) {
      setProteinResult("DO YOU EVEN EXIST?");
      return;
    }
    const p = Math.round(bodyWeight * 2.2);
    const c = (p / 30).toFixed(1);
    setProteinResult(`MINIMUM: ${p}g PROTEIN\nEQUALS: ${c} CHICKEN BREASTS`);
  };

  const calculatePenance = () => {
    if (!legDays || legDays == 0) {
      setPenanceResult({ text: "YOU ARE PURE. GO IN PEACE.", color: "#00FF00" });
    } else {
      setPenanceResult({ 
        text: `⚠️ SIN DETECTED ⚠️\nPENANCE: ${legDays*10} BURPEES + ${legDays*3} HAIL MARYS`, 
        color: "red" 
      });
    }
  };

  // --- EFEITOS VISUAIS ---
  const preach = () => {
    console.log("🔊 PREACH button clicked!");
    
    const txt = [
      "Repent! Gains are coming!", 
      "Thou shall not curl in the squat rack.", 
      "The invisible hand spots you.",
      "No pain, no gain, no taxes."
    ];
    
    const message = txt[Math.floor(Math.random() * txt.length)];
    
    // MOSTRA OVERLAY VISUAL
    const preachOverlay = document.createElement('div');
    preachOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.95);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s;
      cursor: pointer;
    `;
    
    preachOverlay.innerHTML = `
      <div style="
        text-align: center;
        color: #FFD700;
        font-family: 'Courier New', monospace;
        font-size: 3rem;
        font-weight: bold;
        text-shadow: 0 0 20px #FFD700, 0 0 40px #FF0000;
        animation: pulse 1s infinite;
        padding: 40px;
        border: 5px solid #FFD700;
        background: rgba(0, 0, 0, 0.8);
      ">
        ✝️<br/>
        ${message.toUpperCase().replace(/\n/g, '<br/>')}<br/>
        <br/>
        <span style="font-size: 1.5rem;">🙏 🏋️‍♂️ ⚖️</span>
        <br/><br/>
        <span id="loading-status" style="font-size: 0.8rem; color: #888;">🔊 Speaking...</span>
      </div>
    `;
    
    // Adiciona animações CSS
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(preachOverlay);
    
    let audioPlayed = false;
    
    // Função para fechar overlay
    const closeOverlay = () => {
      preachOverlay.style.animation = 'fadeIn 0.3s reverse';
      setTimeout(() => preachOverlay.remove(), 300);
    };
    
    preachOverlay.onclick = closeOverlay;
    
    // USA WEB SPEECH API (TTS do Browser)
    if ('speechSynthesis' in window) {
      // Espera vozes carregarem
      const speakNow = () => {
        window.speechSynthesis.cancel(); // Limpa fila
        
        const utterance = new SpeechSynthesisUtterance(message);
        const voices = window.speechSynthesis.getVoices();
        
        // Tenta encontrar uma voz masculina inglesa
        const maleEnVoice = voices.find(v => 
          v.lang.startsWith('en') && (v.name.includes('Male') || v.name.includes('David') || v.name.includes('James'))
        );
        const anyEnVoice = voices.find(v => v.lang.startsWith('en'));
        
        utterance.voice = maleEnVoice || anyEnVoice || voices[0];
        utterance.lang = 'en-US';
        utterance.pitch = 0.8;  // Mais grave
        utterance.rate = 0.85;   // Mais lento e dramático
        utterance.volume = 1.0;
        
        utterance.onstart = () => {
          console.log("✅ TTS Started");
          document.getElementById('loading-status').textContent = '🔊 (speaking...)';
        };
        
        utterance.onend = () => {
          console.log("✅ TTS Ended");
          document.getElementById('loading-status').textContent = '(click to close)';
          setTimeout(closeOverlay, 1500);
        };
        
        utterance.onerror = (e) => {
          console.warn("⚠️ TTS Error:", e.error);
          document.getElementById('loading-status').textContent = '(no audio - click to close)';
          setTimeout(closeOverlay, 2000);
        };
        
        window.speechSynthesis.speak(utterance);
        console.log(`🎤 Speaking with voice: ${utterance.voice?.name || 'default'}`);
      };
      
      // Se vozes já carregadas, fala imediatamente
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        speakNow();
      } else {
        // Senão espera evento
        window.speechSynthesis.onvoiceschanged = speakNow;
      }
    } else {
      // Browser não suporta TTS
      document.getElementById('loading-status').textContent = '(no audio support - click to close)';
      setTimeout(closeOverlay, 3000);
    }
    
    // Fallback: fecha após 10s se ainda estiver aberto
    setTimeout(() => {
      if (preachOverlay.parentNode) closeOverlay();
    }, 10000);
  };

  const runAway = (e) => {
    const maxX = window.innerWidth - 150; // Button width approx
    const maxY = window.innerHeight - 50;
    const newX = Math.max(10, Math.random() * maxX);
    const newY = Math.max(10, Math.random() * maxY);
    
    setBtnStyle({ position: 'fixed', zIndex: 9999, left: `${newX}px`, top: `${newY}px` });
    
    const texts = ["TAX MORE??", "COMMUNIST!", "WEAK GRIP!", "CARDIO LOVER!", "TRY AGAIN"];
    setBtnText(texts[Math.floor(Math.random() * texts.length)]);
  };

  const voteRight = () => {
    setShowPopup(true);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  return (
    <div className={isShaking ? "shake-screen" : ""}>
      
      {/* MARQUEE */}
      <div className="marquee-container">
        <div className="marquee-content">
          ⚠️ URGENT: THE FREE MARKET JUST REGULATED YOUR GAINS ⚠️ 0% TAX ON WHEY PROTEIN ⚠️ LEFT WING IS ONLY FOR SPOTTING THE BAR ⚠️ NO PAIN NO GAIN NO TAXES ⚠️
        </div>
      </div>

      <div className="container">
        <br />
        <h1>CHRISTIAN LIBERAL<br/>BENCH PRESS PARTY</h1>
        <h3>(C.L.B.P.)</h3>
        <br />
        <div style={{ fontSize: "4rem" }}>⚖️ 🙏 🏋️‍♂️</div>

        {/* PROPHET CARD */}
        <div className="card">
          <div className="badge">SUPREME LEADER</div>
          <h2>OUR PROPHET</h2>
          <p style={{ marginTop: "10px", fontStyle: "italic" }}>"Render unto Caesar what is Caesar's, and unto the Bench Press 4 sets of 12."</p>
          <div style={{ margin: "20px 0" }}>
            <svg width="250" height="250" viewBox="0 0 250 250" style={{ border: "5px solid #FFD700", borderRadius: "10px", background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)", boxShadow: "0 0 30px rgba(255, 215, 0, 0.6)" }}>
              {/* Halo Dourado */}
              <circle cx="125" cy="80" r="60" fill="none" stroke="#FFD700" strokeWidth="4" opacity="0.3"/>
              <circle cx="125" cy="80" r="55" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.5"/>
              
              {/* Cabeça */}
              <circle cx="125" cy="80" r="35" fill="#F5CBA7" stroke="#8B4513" strokeWidth="3"/>
              
              {/* Barba Épica */}
              <path d="M 95 90 Q 90 110 95 120 L 155 120 Q 160 110 155 90" fill="#654321" stroke="#3E2723" strokeWidth="2"/>
              <path d="M 100 95 Q 95 105 98 115 L 152 115 Q 155 105 150 95" fill="#8B4513"/>
              
              {/* Olhos Laser */}
              <circle cx="110" cy="75" r="5" fill="#FF0000"/>
              <circle cx="140" cy="75" r="5" fill="#FF0000"/>
              <line x1="110" y1="75" x2="90" y2="75" stroke="#FF0000" strokeWidth="2" opacity="0.7"/>
              <line x1="140" y1="75" x2="160" y2="75" stroke="#FF0000" strokeWidth="2" opacity="0.7"/>
              
              {/* Cruz no topo */}
              <line x1="125" y1="15" x2="125" y2="35" stroke="#FFD700" strokeWidth="5"/>
              <line x1="115" y1="23" x2="135" y2="23" stroke="#FFD700" strokeWidth="5"/>
              
              {/* Corpo Musculado */}
              <rect x="95" y="115" width="60" height="80" fill="#000" stroke="#FFD700" strokeWidth="2"/>
              
              {/* Bíceps Gigantes */}
              <ellipse cx="75" cy="140" rx="20" ry="30" fill="#F5CBA7" stroke="#8B4513" strokeWidth="2"/>
              <ellipse cx="175" cy="140" rx="20" ry="30" fill="#F5CBA7" stroke="#8B4513" strokeWidth="2"/>
              
              {/* Símbolo $ no peito */}
              <text x="115" y="160" fontFamily="Arial" fontSize="30" fontWeight="bold" fill="#00FF00" stroke="#000" strokeWidth="1">$</text>
              
              {/* Halter na mão */}
              <rect x="25" y="155" width="40" height="8" fill="#444" stroke="#000" strokeWidth="2"/>
              <circle cx="25" cy="159" r="10" fill="#666"/>
              <circle cx="65" cy="159" r="10" fill="#666"/>
              
              {/* Bíblia na outra mão */}
              <rect x="185" y="145" width="30" height="40" fill="#8B0000" stroke="#000" strokeWidth="2"/>
              <line x1="200" y1="145" x2="200" y2="185" stroke="#FFD700" strokeWidth="2"/>
              <text x="193" y="170" fontFamily="serif" fontSize="12" fill="#FFD700">✝</text>
              
              {/* Texto embaixo */}
              <text x="125" y="220" fontFamily="Arial" fontSize="16" fontWeight="bold" fill="#FFD700" textAnchor="middle">NO PAIN</text>
              <text x="125" y="240" fontFamily="Arial" fontSize="16" fontWeight="bold" fill="#00FF00" textAnchor="middle">NO TAX</text>
            </svg>
          </div>
          <p><strong>Code Name:</strong> The Anabolic Crusader</p>
          <p><strong>Philosophy:</strong> Invisible hand of the market, full grip on the bar.</p>
          <button style={{ background: "#00FF00" }} onClick={preach}>🔊 CLICK TO PREACH</button>
        </div>

        {/* CHAT BOT */}
        <div className="card" style={{ background: "#111", color: "#00FF00", borderColor: "#00FF00", boxShadow: "15px 15px 0px #005500" }}>
          <div className="badge" style={{ background: "#00FF00", color: "black", borderColor: "black" }}>ASK THE LEADER (AI)</div>
          
          {/* TÍTULO CLICÁVEL (SECRET TRIGGER) */}
          <h2 
            style={{ color: "white", marginBottom: "10px", cursor: "pointer", userSelect: "none" }} 
            onClick={triggerSecret}
            title="Click 5 times for Admin Mode"
          >
            PROPHET-BOT 9000
          </h2>
          
          {/* MENU SECRETO DE API KEY */}
          {showApiInput && (
            <div style={{ marginBottom: "10px", border: "1px dashed yellow", padding: "10px", background: "#222" }}>
              <p style={{ fontSize: "0.8rem", color: "yellow", marginBottom: "5px" }}>SECRET ADMIN PANEL</p>
              <input 
                type="text" 
                value={apiKey} 
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste Gemini API Key Here"
                style={{ width: "100%", background: "#333", color: "white", border: "1px solid #555", padding: "5px" }}
              />
              <button 
                onClick={saveKey}
                style={{ fontSize: "0.8rem", padding: "5px 10px", width: "auto", marginTop: "10px" }}
              >
                SAVE KEY
              </button>
            </div>
          )}
          
          <div className="chat-window">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.type === 'user' ? 'user-msg' : 'bot-msg'}`}>
                {`> ${msg.text}`}
              </div>
            ))}
            {isTyping && <div className="chat-message bot-msg">... COMMUNING WITH SATELLITE ...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-area">
            <input 
              type="text" 
              className="chat-input" 
              placeholder="Ask guidance..." 
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="chat-btn" onClick={askProphet}>SEND</button>
          </div>
        </div>

        {/* TOOLS */}
        <div className="card blue-shadow" style={{ background: "#e6e6e6", borderColor: "#0000AA" }}>
          <div className="badge" style={{ background: "#0000AA", color: "#FFFF00", borderColor: "#FFFF00" }}>GOSPEL OF UTILITY</div>
          <h2>ACTUALLY USEFUL TOOLS</h2>
          <hr style={{ border: "2px solid black", margin: "20px 0" }} />
          
          <h3>1-REP MAX CALCULATOR</h3>
          <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
            <input type="number" placeholder="Kg" value={weight} onChange={e => setWeight(e.target.value)} />
            <input type="number" placeholder="Reps" value={reps} onChange={e => setReps(e.target.value)} />
          </div>
          <button className="btn-calc" onClick={calculate1RM}>CALCULATE STRENGTH</button>
          {rmResult && <div className="result-box" style={{ borderColor: "#0000AA", color: "#0000AA", background: "#FFFF00", whiteSpace: "pre-wrap" }}>{rmResult}</div>}

          <hr style={{ border: "2px solid black", margin: "20px 0" }} />
          
          <h3>PROTEIN REQUIREMENT</h3>
          <input type="number" placeholder="Your Weight (Kg)" value={bodyWeight} onChange={e => setBodyWeight(e.target.value)} />
          <br />
          <button className="btn-calc" onClick={calculateProtein}>CALCULATE INTAKE</button>
          {proteinResult && <div className="result-box" style={{ borderColor: "#0000AA", color: "#0000AA", background: "#FFFF00", whiteSpace: "pre-wrap" }}>{proteinResult}</div>}
        </div>

        {/* MANIFESTO / 10 MANDAMENTOS (NOVA SECÇÃO) */}
        <div className="card">
          <div className="badge">GOVERNMENT PROGRAM</div>
          <h2>THE 10 THESES OF IRON</h2>
          <br />
          <ul style={{ listStyle: "none", textAlign: "left", fontSize: "1.1rem" }}>
            {[
              "The State shall not intervene in your Squat depth.",
              "Immediate privatization of all treadmills.",
              "Christmas bonus paid in Creatine.",
              "Tax exemptions for Deadlifting 2x bodyweight.",
              "CrossFit is hereby classified as heresy.",
              "The Right to Bear Arms (Sleeveless shirts mandatory).",
              "Trickle-Down Economics applied to Protein Shakes.",
              "Separation of Church and State, but union of Mind and Muscle.",
              "Lifting belts are prohibited. Your protection is Faith and Core.",
              "Sunday is sacred. Active rest day (Strict Curls)."
            ].map((item, index) => (
              <li key={index} style={{ borderBottom: "2px dashed black", padding: "10px" }}>
                ✝️💪 <strong>Art {index + 1}:</strong> {item}
              </li>
            ))}
          </ul>
        </div>

        {/* SIN CALCULATOR */}
        <div className="card red-shadow" style={{ borderColor: "red" }}>
          <div className="badge" style={{ background: "black", borderColor: "red" }}>CONFESSIONAL</div>
          <h2>SIN CALCULATOR</h2>
          <p>How many times did you skip Leg Day this year?</p>
          <input type="number" min="0" placeholder="0" value={legDays} onChange={e => setLegDays(e.target.value)} />
          <br />
          <button className="btn-direita" onClick={calculatePenance}>CONFESS</button>
          {penanceResult && (
            <div className="result-box" style={{ borderColor: penanceResult.color, color: penanceResult.color, whiteSpace: "pre-wrap" }}>
              {penanceResult.text}
            </div>
          )}
        </div>

        {/* VOTING */}
        <div className="card" style={{ background: "#FFFF00" }}>
          <h2>SUPPORT THE CAUSE</h2>
          <div style={{ display: "flex", justifyContent: "center", gap: "20px", height: "80px", alignItems: "center", marginTop: "20px" }}>
            <button className="btn-direita" onClick={voteRight}>VOTE RIGHT</button>
            <button className="btn-esquerda" style={btnStyle} onMouseEnter={runAway} onClick={runAway}>{btnText}</button>
          </div>
        </div>

        <footer>
          <p>COPYRIGHT © 2024 - C.L.B.P.</p>
          <p style={{ fontSize: "0.8rem" }}>Hosted on a server located in a tax haven.</p>
        </footer>
      </div>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker">
          WHEY ▲ 500% &nbsp;&nbsp;&nbsp; CREATINE ▲ 200% &nbsp;&nbsp;&nbsp; TOFU ▼ -99% &nbsp;&nbsp;&nbsp; CARDIO ▼ -100% &nbsp;&nbsp;&nbsp; TRENBOLONE ▲ 420% &nbsp;&nbsp;&nbsp; SOY ▼ CRASHED
        </div>
      </div>

      {/* POPUP */}
      {showPopup && (
        <div className="popup">
          <p>✅ VOTE REGISTERED!</p>
          <p style={{ fontSize: "1rem", marginTop: "20px" }}>Your Testosterone increased by 15%.<br/>Your Gym Tax is now 0%.</p>
          <br />
          <button className="btn-direita" onClick={() => setShowPopup(false)}>AMEN</button>
        </div>
      )}
    </div>
  )
}

export default App