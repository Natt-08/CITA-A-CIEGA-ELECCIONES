import { useState, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
// Asumimos que intentará jalar tu archivo, si falla, usará el fallbackData.
import { candidatosData as importedCandidatos } from './data/candidatos';
import './App.css';

const departamentosPeru = [
  "Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca", "Callao", 
  "Cusco", "Huancavelica", "Huánuco", "Ica", "Junín", "La Libertad", "Lambayeque", 
  "Lima", "Loreto", "Madre de Dios", "Moquegua", "Pasco", "Piura", "Puno", 
  "San Martín", "Tacna", "Tumbes", "Ucayali"
];

const preguntas = [
  { id: 'p1', t: "¿Postura sobre el aborto?", o: ["Provida total", "Casos excepcionales", "Pro-elección"], v: [1, 0.5, 0] },
  { id: 'p2', t: "¿Derechos de la comunidad LGTBQ+?", o: ["Ninguno", "Unión Civil", "Matrimonio Igualitario"], v: [0, 0.5, 1] },
  { id: 'p3', t: "¿Enfoque de género en educación?", o: ["Eliminarlo", "Revisarlo", "Mantenerlo/Ampliarlo"], v: [0, 0.5, 1] },
  { id: 'p4', t: "¿Pena de muerte para delitos graves?", o: ["A favor", "No estoy seguro", "En contra (DDHH)"], v: [1, 0.5, 0] },
  { id: 'p5', t: "¿Legalización de la marihuana?", o: ["Prohibición total", "Solo medicinal", "Legalización total"], v: [0, 0.5, 1] },
  { id: 'p6', t: "¿Qué hacer con Petroperú?", o: ["Privatizarla", "Reestructurarla", "Mayor inversión estatal"], v: [1, 0.5, 0] },
  { id: 'p7', t: "¿Reforma del sistema de pensiones?", o: ["Solo AFP (Privado)", "Sistema Mixto", "Solo ONP (Estatal)"], v: [1, 0.5, 0] },
  { id: 'p8', t: "¿Proyectos mineros paralizados?", o: ["Imponerlos", "Previo diálogo social", "Cancelarlos"], v: [1, 0.5, 0] },
  { id: 'p9', t: "¿Cambio de Constitución Política?", o: ["No, defender la del 93", "Reformas puntuales", "Asamblea Constituyente"], v: [1, 0.5, 0] },
  { id: 'p10', t: "¿Rol de la SUNEDU?", o: ["Flexibilizar exigencias", "Mantener modelo actual", "Mayor poder sancionador"], v: [1, 0.5, 0] },
  { id: 'p11', t: "¿Impuesto a las grandes riquezas?", o: ["No, ahuyenta la inversión", "Se debe evaluar", "Sí, justicia social"], v: [1, 0.5, 0] },
  { id: 'p12', t: "¿Flexibilidad laboral vs. Sindicatos?", o: ["Leyes pro-empresa", "Equilibrio actual", "Leyes pro-trabajador"], v: [1, 0.5, 0] },
  { id: 'p13', t: "¿Reformas (Bicameralidad/Reelección)?", o: ["Totalmente a favor", "Indiferente", "Totalmente en contra"], v: [1, 0.5, 0] },
  { id: 'p14', t: "¿Migración extranjera?", o: ["Cierre de fronteras", "Control estricto", "Enfoque de DDHH"], v: [1, 0.5, 0] },
  { id: 'p15', t: "¿Solución a la inseguridad?", o: ["Militares a las calles", "Reforma de la Policía", "Prevención y educación"], v: [1, 0.5, 0] }
];

const fallbackData = [
  { 
    id: 1, 
    nombre: 'Candidato Demo A', 
    partido: 'Partido Innovación', 
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400', 
    tags: ['#Centro', '#ProInversión'],
    bioDatos: [{ label: 'Profesión', value: 'Ingeniero' }],
    propuestasEstructuradas: [{ icono: '📈', tema: 'Economía', texto: 'Incentivos MYPES.' }],
    respuestasMatch: { p1: 1, p2: 0.5, p3: 0.5, p4: 1, p5: 0.5, p6: 0.5, p7: 0.5, p8: 1, p9: 1, p10: 0.5, p11: 1, p12: 1, p13: 1, p14: 0.5, p15: 1 },
    afinidad: 0
  }
];

const candidatosData = (importedCandidatos && importedCandidatos.length > 0) ? importedCandidatos : fallbackData;

function App() {
  const [etapa, setEtapa] = useState('registro'); 
  const [nav, setNav] = useState('explore'); 
  const [userData, setUserData] = useState({ region: '', edad: '', genero: '' });
  const [respuestasUser, setRespuestasUser] = useState({});
  const [preguntaIdx, setPreguntaIdx] = useState(0);
  const [candidatoIdx, setCandidatoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('bio');
  const [showDetails, setShowDetails] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matches, setMatches] = useState([]);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const isFormValid = userData.region !== '' && userData.edad !== '' && userData.genero !== '';

  const candidatosFiltrados = useMemo(() => {
    return [...candidatosData].map(c => {
      let score = 0;
      let maxPossibleScore = 0;
      Object.keys(respuestasUser).forEach(p => {
        if (c.respuestasMatch && c.respuestasMatch[p] !== undefined) {
          maxPossibleScore += 1;
          if (respuestasUser[p] === c.respuestasMatch[p]) score += 1;
          else if (Math.abs(respuestasUser[p] - c.respuestasMatch[p]) === 0.5) score += 0.5;
        }
      });
      const afinidadCalculada = maxPossibleScore > 0 ? Math.round((score / maxPossibleScore) * 100) : 0;
      return { ...c, afinidad: afinidadCalculada };
    }).sort((a, b) => b.afinidad - a.afinidad);
  }, [respuestasUser]);

  const handleSwipe = (dir) => {
    const cand = candidatosFiltrados[candidatoIdx];
    if (dir === 'right') setMatches([...matches, cand]);
    
    setTimeout(() => {
      setCandidatoIdx(prev => prev + 1);
      setShowDetails(false);
      x.set(0); 
    }, 200);
  };

  const handleDragEnd = (event, info) => {
    const offset = info.offset.x;
    const swipeThreshold = 100;
    if (offset > swipeThreshold) handleSwipe('right');
    else if (offset < -swipeThreshold) handleSwipe('left');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Mi Match Político Perú 2026',
        text: `¡Hice match con ${matches[0]?.nombre} con un ${matches[0]?.afinidad}% de afinidad! Descubre tu candidato en Voto Informado.`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert("¡Resultados copiados al portapapeles listos para compartir!");
    }
  };

  const resetApp = () => {
    setRespuestasUser({});
    setPreguntaIdx(0);
    setCandidatoIdx(0);
    setMatches([]);
    setNav('explore');
    setEtapa('test');
  };

  const activeCandSheet = selectedMatch || candidatosFiltrados[candidatoIdx];
  const isEnd = candidatoIdx >= candidatosFiltrados.length;

  // --- PANTALLA 1: REGISTRO ---
  if (etapa === 'registro') return (
    <div className="iphone-frame">
      <div className="screen-onboarding">
        <h1 className="hero-title">Voto<br/>Informado</h1>
        <p className="hero-subtitle">Descubre tu candidato ideal para el 2026.</p>
        
        <div className="form-container">
          <label>Departamento</label>
          <select className="premium-input" value={userData.region} onChange={(e)=>setUserData({...userData, region: e.target.value})}>
            <option value="" disabled>Selecciona tu departamento</option>
            {departamentosPeru.map(dep => <option key={dep} value={dep}>{dep}</option>)}
          </select>
          <label>Edad</label>
          <input className="premium-input" type="number" min="18" max="100" placeholder="Ej: 25" value={userData.edad} onChange={(e)=>setUserData({...userData, edad: e.target.value})} />
          <label>Género</label>
          <select className="premium-input" value={userData.genero} onChange={(e)=>setUserData({...userData, genero: e.target.value})}>
            <option value="" disabled>Selecciona</option>
            <option value="F">Femenino</option><option value="M">Masculino</option><option value="O">Otro</option>
          </select>
          <button className="btn-start" disabled={!isFormValid} onClick={() => setEtapa('test')}>EMPEZAR TEST</button>
          <p className="disclaimer-text">🔒 Datos anónimos con fines estadísticos.</p>
        </div>
      </div>
    </div>
  );

  // --- PANTALLA 2: TEST ---
  if (etapa === 'test') return (
    <div className="iphone-frame">
      <div className="screen-quiz">
        <div className="quiz-header">
          <div className="progress-bar"><div className="progress-fill" style={{width: `${((preguntaIdx+1)/preguntas.length)*100}%`}}></div></div>
          <span>{preguntaIdx + 1} / {preguntas.length}</span>
        </div>
        <h2 className="quiz-question">{preguntas[preguntaIdx].t}</h2>
        <div className="quiz-options">
          {preguntas[preguntaIdx].o.map((opt, i) => (
            <button key={i} className="quiz-btn" onClick={() => {
              setRespuestasUser({...respuestasUser, [preguntas[preguntaIdx].id]: preguntas[preguntaIdx].v[i]});
              if (preguntaIdx < preguntas.length - 1) setPreguntaIdx(preguntaIdx + 1);
              else setEtapa('tinder');
            }}>{opt}</button>
          ))}
        </div>
      </div>
    </div>
  );

  // --- PANTALLA 3: TINDER Y MATCHES ---
  return (
    <div className="iphone-frame">
      <div className="screen-main">
        {nav === 'explore' ? (
          <div className="explore-view">
            {!isEnd && activeCandSheet ? (
              <>
                <motion.div 
                  className="tinder-card" 
                  style={{ x, rotate, opacity }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={handleDragEnd}
                  onClick={() => { setSelectedMatch(null); setShowDetails(true); }}
                  whileTap={{ scale: 0.98 }}
                >
                  <img src={activeCandSheet.foto} alt={activeCandSheet.nombre} className="cand-photo" />
                  <div className="card-overlay">
                    <span className="match-tag">{activeCandSheet.afinidad}% Match</span>
                    <h2 className="cand-name">{activeCandSheet.nombre}</h2>
                    <p className="cand-party">{activeCandSheet.partido}</p>
                    {/* TEXTO ANIMADO DE AYUDA VISUAL */}
                    <p className="tap-hint">👆 Toca para más detalles</p>
                  </div>
                </motion.div>
                <div className="action-row">
                  <button className="btn-action btn-nope" onClick={() => handleSwipe('left')}>✕</button>
                  <button className="btn-action btn-like" onClick={() => handleSwipe('right')}>✓</button>
                </div>
              </>
            ) : (
              <div className="end-state">
                <h3>¡Test Completado!</h3>
                <p>Has evaluado a todos los candidatos.</p>
                <button className="btn-start" onClick={() => setNav('matches')} style={{marginTop: '20px', background: 'var(--primary)', color: 'white', opacity: 1}}>Ver mis Resultados</button>
              </div>
            )}
          </div>
        ) : (
          <div className="matches-view">
            <h2 className="section-title">Tu Match Ideal 🎯</h2>
            {matches.length > 0 ? (
              <>
                <div className="matches-grid">
                  {matches.sort((a,b) => b.afinidad - a.afinidad).map(m => (
                    <div key={m.id} className="match-item" onClick={() => { setSelectedMatch(m); setShowDetails(true); }}>
                      <img src={m.foto} alt={m.nombre} />
                      <p title={m.nombre}>{m.nombre.split(' ')[0]}</p>
                      <span style={{fontSize: '13px', color: 'var(--primary)', fontWeight: 'bold'}}>{m.afinidad}%</span>
                    </div>
                  ))}
                </div>
                
                <div style={{marginTop: '30px'}}>
                  <button className="btn-share" onClick={handleShare}>🚀 Compartir resultados</button>
                  <button className="btn-restart" onClick={resetApp}>🔄 Volver a hacer el test</button>
                  <a href="https://votoinformado.jne.gob.pe/presidente-vicepresidentes" target="_blank" rel="noreferrer" className="btn-jne">
                    ⚖️ Verificar en el portal del JNE
                  </a>
                </div>
              </>
            ) : (
              <div style={{textAlign: 'center', marginTop: '40px'}}>
                <p style={{color: '#888', marginBottom: '30px'}}>Eres muy exigente. No hiciste match con ningún candidato.</p>
                <button className="btn-restart" onClick={resetApp}>🔄 Volver a intentarlo</button>
              </div>
            )}
          </div>
        )}

        {/* --- BOTTOM SHEET HÍBRIDO --- */}
        <AnimatePresence>
          {showDetails && activeCandSheet && (
            <motion.div initial={{y: '100%'}} animate={{y: 0}} exit={{y: '100%'}} transition={{type: 'spring', damping: 25, stiffness: 200}} className="details-sheet">
              <div className="sheet-handle" onClick={() => { setShowDetails(false); setSelectedMatch(null); }}></div>
              
              <div className="sheet-header-info">
                <h2 className="sheet-cand-name">{activeCandSheet.nombre}</h2>
                {activeCandSheet.tags && (
                  <div className="sheet-tags">
                    {activeCandSheet.tags.map((tag, i) => <span key={i} className="tag-pill">{tag}</span>)}
                  </div>
                )}
              </div>

              <div className="tabs-header">
                {['bio', 'propuestas', 'redflags'].map(t => (
                  <button key={t} className={`tab-link ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
              
              <div className="sheet-content">
                {activeTab === 'bio' && (
                  <div className="tab-pane">
                    {activeCandSheet.bioDatos ? (
                      <div className="fact-grid">
                        {activeCandSheet.bioDatos.map((dato, i) => (
                          <div key={i} className="fact-item"><span className="fact-label">{dato.label}</span><p className="fact-value">{dato.value}</p></div>
                        ))}
                      </div>
                    ) : (
                      <p style={{lineHeight: '1.7', fontSize: '15px'}}>{activeCandSheet.biografia}</p>
                    )}
                    <a href="https://votoinformado.jne.gob.pe/presidente-vicepresidentes" target="_blank" rel="noreferrer" className="btn-outline">
                      Ver Plan de Gobierno Oficial (JNE)
                    </a>
                  </div>
                )}
                
                {activeTab === 'propuestas' && (
                  <div className="tab-pane">
                    {activeCandSheet.propuestasEstructuradas ? (
                      <div className="propuestas-list">
                        {activeCandSheet.propuestasEstructuradas.map((p, i) => (
                          <div className="propuesta-card" key={i}><h4 className="propuesta-tema">{p.icono} {p.tema}</h4><p className="propuesta-texto">{p.texto}</p></div>
                        ))}
                      </div>
                    ) : (
                      <ul style={{paddingLeft: '20px', marginTop: 0}}>
                        {activeCandSheet.propuestas?.map((p, i) => <li key={i} style={{lineHeight: '1.6', fontSize: '15px', marginBottom: '12px', listStyleType: 'disc'}}>{p}</li>)}
                      </ul>
                    )}
                  </div>
                )}
                
                {activeTab === 'redflags' && (
                  <div className="tab-pane">
                    <ul className="red-list">
                      {activeCandSheet.flagsEstructuradas?.map((f, i) => (
                        <li key={i} className="red-card"><h4 className="red-title">⚠️ {f.titulo}</h4><p className="red-text">{f.texto}</p><span className="red-source">Fuente: {f.fuente}</span></li>
                      ))}
                      {!activeCandSheet.flagsEstructuradas && activeCandSheet.flags?.map((f, i) => <li key={i} className="red-card">⚠️ {f}</li>)}
                    </ul>
                    {(!activeCandSheet.flagsEstructuradas?.length && !activeCandSheet.flags?.length) && (
                       <div className="fact-item" style={{textAlign: 'center', marginTop: '20px'}}><span className="fact-value">No registra cuestionamientos mayores.</span></div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bottom-nav">
          <div className={`nav-icon ${nav === 'explore' ? 'active' : ''}`} onClick={() => { setNav('explore'); setSelectedMatch(null); }}>🔥</div>
          <div className={`nav-icon ${nav === 'matches' ? 'active' : ''}`} onClick={() => { setNav('matches'); setSelectedMatch(null); }}>❤️</div>
        </div>
      </div>
    </div>
  );
}

export default App;