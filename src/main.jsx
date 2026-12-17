import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Code2, Copy, Heart, Layers3, Menu, Moon, MousePointer2, Search, SlidersHorizontal, Sparkles, Sun, X, Zap, RotateCcw } from 'lucide-react';
import './styles.css';

const items = [
  { id:'heart',n:'01',title:'Cœur liquide',group:'Retour visuel',desc:'Un retour émotionnel, instantané et organique.' },
  { id:'toggle',n:'02',title:'Écrasement et rebond',group:'Physique',desc:'Une sensation de matière dans un simple interrupteur.' },
  { id:'segments',n:'03',title:'Sélecteur à onglets',group:'Navigation',desc:'Changer de contexte sans perdre le fil.' },
  { id:'search',n:'04',title:'Recherche extensible',group:'Saisie',desc:'Un champ qui respire quand on en a besoin.' },
  { id:'menu',n:'05',title:'Menu animé',group:'Navigation',desc:'Un menu qui naît depuis son point d’ancrage.' },
  { id:'skeleton',n:'06',title:'Chargement fantôme',group:'Chargement',desc:'Rendre l’attente plus lisible et plus douce.' },
  { id:'morph',n:'07',title:'Bouton métamorphe',group:'Retour visuel',desc:'Le bouton devient lui-même la confirmation.' },
  { id:'hold',n:'08',title:'Maintenir pour valider',group:'Saisie',desc:'Un geste volontaire pour confirmer une action importante.' },
  { id:'magnetic',n:'09',title:'Bouton magnétique',group:'Pointeur',desc:'Une attraction subtile vers le curseur.' },
  { id:'tilt',n:'10',title:'Inclinaison 3D',group:'3D',desc:'Une carte qui suit tes mouvements en relief.' },
];
const spring = { type:'spring',stiffness:420,damping:26 };

function Studio(){
  const [preset,setPreset]=useState('nebula'),[power,setPower]=useState(70),[burst,setBurst]=useState(0);
  const looks={
    nebula:{name:'NÉBULEUSE',a:'#8b7cff',b:'#38d9d0',c:'#f28bd8',desc:'Une nébuleuse vivante, douce et électrique.'},
    plasma:{name:'PLASMA',a:'#ff7b65',b:'#ffca70',c:'#ff4fa3',desc:'Une énergie chaude qui pulse et se contracte.'},
    ocean:{name:'ABYSSE',a:'#42b8ff',b:'#45f0cf',c:'#557bff',desc:'Des courants lumineux dans une matière liquide.'}
  };
  const p=looks[preset];
  return <section className="studio studio-v4">
    <div className="studio-heading"><div><div className="section-kicker"><Sparkles size={12}/> ATELIER DU MOUVEMENT / 01</div><h2>Entre dans le <span>laboratoire du mouvement</span></h2><p>Choisis une matière. Touche la scène. Regarde-la prendre vie.</p></div><span className="studio-live"><i/> EN DIRECT</span></div>
    <div className="lab-layout">
      <div className={`lab-scene look-${preset}`} style={{'--orb-a':p.a,'--orb-b':p.b,'--orb-c':p.c,'--power':power/100}}>
        <div className="lab-stars">{Array.from({length:18},(_,i)=><i key={i} style={{'--i':i}}/>)}</div>
        <motion.div className="lab-orbit orbit-one" animate={{rotate:360}} transition={{duration:18-power/12,repeat:Infinity,ease:'linear'}}/>
        <motion.div className="lab-orbit orbit-two" animate={{rotate:-360}} transition={{duration:24-power/10,repeat:Infinity,ease:'linear'}}/>
        <motion.button key={burst} className="lab-core" onClick={()=>setBurst(v=>v+1)} animate={{scale:[1,1.08+power/500,.92,1],rotate:[0,14,-10,0],borderRadius:['42%','34%','48%','42%']}} transition={{duration:1.1,ease:'easeInOut'}} whileTap={{scale:.82}} aria-label="Déclencher une impulsion">
          <motion.span className="lab-core-glow" animate={{scale:[.85,1.2,.9],opacity:[.55,.95,.6]}} transition={{duration:2.4-power/100,repeat:Infinity,ease:'easeInOut'}}/>
          <Sparkles size={30}/>
        </motion.button>
        <motion.div className="lab-ripple" key={`r${burst}`} initial={{scale:.25,opacity:.8}} animate={{scale:2.8,opacity:0}} transition={{duration:1.1}}/>
        <div className="lab-scene-caption"><span>OBJET VIVANT / {p.name}</span><b>Toucher pour déclencher</b></div>
      </div>
      <div className="lab-console">
        <div className="console-label">01 / CHOISIS TA MATIÈRE</div>
        <div className="preset-list">
          {Object.entries(looks).map(([id,v])=><button key={id} className={preset===id?'active':''} onClick={()=>setPreset(id)}><i style={{'--swatch-a':v.a,'--swatch-b':v.b}}/><span><b>{v.name}</b><small>{v.desc}</small></span><ArrowUpRight size={14}/></button>)}
        </div>
        <div className="console-power"><label>ÉNERGIE <b>{power}%</b></label><input type="range" min="15" max="100" value={power} onChange={e=>setPower(+e.target.value)}/><div className="power-scale"><span>CALME</span><span>INTENSITÉ</span></div></div>
        <button className="lab-reset" onClick={()=>{setPreset('nebula');setPower(70);setBurst(v=>v+1)}}><RotateCcw size={13}/> Réinitialiser la scène</button>
      </div>
    </div>
  </section>;
}

function Figurine3D(){
  const [finish,setFinish]=useState('chrome');
  const [spinning,setSpinning]=useState(true);
  const [turn,setTurn]=useState(0);
  const finishes={chrome:{label:'CHROME',a:'#d8e5f5',b:'#7187a8',c:'#8df3e7'},neon:{label:'NÉON',a:'#a58aff',b:'#5034a8',c:'#5ef0dc'},gold:{label:'OR',a:'#ffe2a0',b:'#a66a2c',c:'#fff0c4'}};
  const f=finishes[finish];
  return <section className="figurine-section">
    <div className="figurine-heading"><div><div className="section-kicker">OBJET 3D / PIÈCE DE COLLECTION</div><h2>Une figurine.<br/><span>Un autre angle.</span></h2><p>Un personnage stylisé en volume, à observer sous tous les angles.</p></div><span className="figurine-index">FIG. 001 — 360°</span></div>
    <div className="figurine-layout">
      <div className="figurine-stage" style={{'--fig-a':f.a,'--fig-b':f.b,'--fig-c':f.c}}>
        <div className="fig-backdrop"/><div className="fig-halo"/>
        <motion.div className="fig-turntable" animate={{rotateY:spinning?360:turn}} transition={spinning?{duration:12,repeat:Infinity,ease:'linear'}:{type:'spring',stiffness:90,damping:18}}>
          <div className="fig-shadow"/>
          <div className="fig-character">
            <div className="fig-head"><i className="fig-hair"/><i className="fig-face"/><i className="fig-eye eye-left"/><i className="fig-eye eye-right"/></div>
            <div className="fig-neck"/>
            <div className="fig-body"><i className="fig-chest"/><i className="fig-emblem">✦</i><i className="fig-belt"/></div>
            <div className="fig-arm arm-left"><i/></div><div className="fig-arm arm-right"><i/></div>
            <div className="fig-leg leg-left"><i className="fig-boot"/></div><div className="fig-leg leg-right"><i className="fig-boot"/></div>
          </div>
          <div className="fig-base"><span>MOTION LAB</span></div>
        </motion.div>
        <div className="fig-stage-label"><span>VUE 360°</span><span>MODÈLE CONCEPTUEL</span></div>
      </div>
      <div className="figurine-controls">
        <div className="console-label">01 / FINITION</div>
        <div className="fig-finishes">{Object.entries(finishes).map(([id,v])=><button key={id} className={finish===id?'active':''} onClick={()=>setFinish(id)}><i style={{'--finish-a':v.a,'--finish-b':v.b}}/><span>{v.label}</span></button>)}</div>
        <div className="fig-control-rule"/>
        <div className="console-label">02 / OBSERVATION</div>
        <button className="fig-spin-toggle" onClick={()=>setSpinning(v=>!v)}><span className={spinning?'fig-pause':'fig-play'}>{spinning?'Ⅱ':'▶'}</span>{spinning?'Mettre en pause':'Relancer la rotation'}</button>
        <div className="fig-turn-buttons"><button onClick={()=>{setSpinning(false);setTurn(v=>v-90)}}>− 90°</button><button onClick={()=>{setSpinning(false);setTurn(v=>v+90)}}>+ 90°</button></div>
        <p className="fig-note">La figurine tourne sur elle-même. Change sa finition ou arrête-la pour explorer chaque angle.</p>
      </div>
    </div>
  </section>;
}

function Demo({ item }) {
  const [liked,setLiked]=useState(false),[enabled,setEnabled]=useState(false),[segment,setSegment]=useState('Création'),[query,setQuery]=useState(''),[menu,setMenu]=useState(false),[done,setDone]=useState(false),[holding,setHolding]=useState(false),[confirmed,setConfirmed]=useState(false),[progress,setProgress]=useState(0);
  const timer=useRef(null);
  const x=useMotionValue(0),y=useMotionValue(0);
  const sx=useSpring(x,{stiffness:180,damping:14}),sy=useSpring(y,{stiffness:180,damping:14});
  const rotateX=useTransform(sy,[-.5,.5],[10,-10]),rotateY=useTransform(sx,[-.5,.5],[-12,12]);
  const magneticX=useTransform(sx,v=>v*24),magneticY=useTransform(sy,v=>v*18);
  useEffect(()=>()=>clearInterval(timer.current),[]);
  const startHold=e=>{e.preventDefault();if(confirmed)return;setHolding(true);setProgress(0);const start=Date.now();timer.current=setInterval(()=>{const value=Math.min(100,(Date.now()-start)/1200*100);setProgress(value);if(value>=100){clearInterval(timer.current);setHolding(false);setConfirmed(true)}},16)};
  const stopHold=()=>{if(!confirmed){clearInterval(timer.current);setHolding(false);setProgress(0)}};
  const pointerMove=e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)};
  const pointerLeave=()=>{x.set(0);y.set(0)};
  return <div className="demo-stage">
    {item.id==='heart'&&<motion.button className="heart-button" aria-label="Aimer" onClick={()=>setLiked(!liked)} whileTap={{scale:.72}} animate={liked?{scale:[1,1.38,.92,1.08,1],rotate:[0,-9,8,0]}:{scale:1}} transition={{duration:.55}}><Heart size={54} fill={liked?'currentColor':'none'} strokeWidth={1.5}/></motion.button>}
    {item.id==='toggle'&&<div className="inline-demo"><motion.button className={'switch '+(enabled?'on':'')} role="switch" aria-checked={enabled} onClick={()=>setEnabled(!enabled)} whileTap={{scaleX:1.12,scaleY:.88}} transition={spring}><motion.span layout transition={spring}/></motion.button><span className="demo-state">{enabled?'Activé':'Désactivé'}</span></div>}
    {item.id==='segments'&&<div className="segment-demo"><div className="segments">{['Création','Code','Aperçu'].map(s=><button key={s} onClick={()=>setSegment(s)} className={segment===s?'selected':''}>{segment===s&&<motion.i layoutId="segment-pill"/>}{s}</button>)}</div><span className="demo-state">Mode {segment} sélectionné</span></div>}
    {item.id==='search'&&<motion.label className="search-demo" animate={{width:query?'100%':'88%'}}><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher quelque chose…"/>{query&&<button onClick={()=>setQuery('')} aria-label="Effacer"><X size={15}/></button>}</motion.label>}
    {item.id==='menu'&&<div className="menu-demo"><motion.button className="menu-trigger" onClick={()=>setMenu(!menu)} animate={{rotate:menu?90:0}} aria-label="Ouvrir le menu">{menu?<X/>:<Menu/>}</motion.button><AnimatePresence>{menu&&<motion.div className="menu-sheet" initial={{opacity:0,scale:.82,y:-8}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.9,y:-5}} transition={spring}><button>✦ Découvrir</button><button>◈ Favoris</button><button>⚙ Paramètres</button></motion.div>}</AnimatePresence></div>}
    {item.id==='skeleton'&&<div className="skeleton-demo"><div className="sk-row"><div className="sk-avatar"/><div className="sk-copy"><i/><i/></div></div><i/><i className="short"/><i className="medium"/></div>}
    {item.id==='morph'&&<motion.button className={'morph-button '+(done?'success':'')} onClick={()=>setDone(!done)} layout transition={spring}>{done?<Check size={23}/>:<>Valider la demande <ArrowUpRight size={15}/></>}</motion.button>}
    {item.id==='hold'&&<button className={'hold-button '+(confirmed?'confirmed':'')} onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={e=>e.preventDefault()}><motion.i animate={{width:progress+'%'}}/><span>{confirmed?<><Check size={15}/> Confirmation réussie</>:holding?'Encore un instant…':'Garder le doigt appuyé pour valider'}</span></button>}
    {item.id==='magnetic'&&<motion.button className="magnetic-button" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)}} onPointerLeave={pointerLeave} style={{x:magneticX,y:magneticY}}>Attire-moi <ArrowUpRight size={16}/></motion.button>}
    {item.id==='tilt'&&<motion.div className="tilt-card" onPointerMove={pointerMove} onPointerLeave={pointerLeave} style={{rotateX,rotateY,transformPerspective:650}}><div className="tilt-orb"/><div className="tilt-content"><span>OBJET INTERACTIF</span><b>Bouge pour explorer.</b><small>INCLINAISON 3D · EN DIRECT</small></div></motion.div>}
  </div>;
}

function App(){
  const [dark,setDark]=useState(true),[page,setPage]=useState('playground'),[filter,setFilter]=useState('Tout'),[search,setSearch]=useState('');
  const reduced=useReducedMotion(),groups=['Tout',...new Set(items.map(i=>i.group))];
  const visible=items.filter(i=>(filter==='Tout'||i.group===filter)&&(i.title+i.desc+i.group).toLowerCase().includes(search.toLowerCase()));
  return <div className={dark?'app dark':'app light'}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();setPage('playground')}}><span className="brand-mark"><Sparkles size={17}/></span><span>MOUVEMENT<span className="brand-light">LAB</span></span></a><nav className="main-nav"><button className={page==='playground'?'active':''} onClick={()=>setPage('playground')}>Laboratoire</button><button className={page==='principles'?'active':''} onClick={()=>setPage('principles')}>Principes</button></nav><div className="top-actions"><span className="version">V 3.0</span><button className="theme-button" onClick={()=>setDark(!dark)} aria-label="Changer le thème">{dark?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
    <main><AnimatePresence mode="wait" initial={false}>{page==='playground'?<motion.div key="playground" initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-8}} transition={{duration:.28}}>
      <section className="hero"><div className="eyebrow"><span className="pulse-dot"/> EXPÉRIENCES INTERACTIVES</div><h1>Les petits détails.<br/><span className="gradient-text">Grandes émotions.</span></h1><p>Explore les matières, les mouvements, les lumières et les interfaces : ici, chaque détail prend vie.</p><div className="hero-meta"><span><Zap size={14}/> 10 expériences</span><span><Code2 size={14}/> DESIGN INTERACTIF</span><span><MousePointer2 size={14}/> À toi de jouer</span></div></section>
      <Studio/><Figurine3D/>
      <section className="capability-showcase">
        <div className="capability-heading"><div><div className="section-kicker">NOTRE UNIVERS CRÉATIF / 06 DOMAINES</div><h2>Imagine.<br/><span>Nous lui donnons vie.</span></h2></div><p>Découvre jusqu’où une interface peut aller : matière, lumière, profondeur, rythme et interactions qui répondent à chacun de tes gestes.</p></div>
        <div className="capability-grid">
          <article className="capability-card cap-fluid"><div className="cap-visual"><i/><b/><span/></div><small>01 / MATIÈRE EN MOUVEMENT</small><h3>Fluidité et formes organiques</h3><p>Des formes qui respirent, se déforment et réagissent.</p></article>
          <article className="capability-card cap-depth"><div className="cap-visual"><i/><b>3D</b><span/></div><small>02 / DESIGN SPATIAL</small><h3>Profondeur et dimension</h3><p>Perspective, volume, parallaxe et objets vivants.</p></article>
          <article className="capability-card cap-light"><div className="cap-visual"><i/><b/><span/></div><small>03 / LUMIÈRE ET ATMOSPHÈRE</small><h3>Jeux de lumière</h3><p>Reflets, halos, transparence et matières lumineuses.</p></article>
          <article className="capability-card cap-physics"><div className="cap-visual"><i/><b/><span/></div><small>04 / MOTEUR PHYSIQUE</small><h3>Mouvement et physique</h3><p>Inertie, ressorts, rebonds et gestes naturels.</p></article>
          <article className="capability-card cap-type"><div className="cap-visual"><b>MOTS</b><i/></div><small>05 / TYPOGRAPHIE CINÉTIQUE</small><h3>Typographie vivante</h3><p>Des mots qui deviennent une expérience visuelle.</p></article>
          <article className="capability-card cap-interface"><div className="cap-visual"><i/><b/><span/></div><small>06 / DESIGN D’INTERACTION</small><h3>Des interfaces vivantes</h3><p>Des composants précis, tactiles et mémorables.</p></article>
        </div>
      </section>
      <section className="library"><div className="library-head"><div><div className="section-kicker">LES EXPÉRIENCES</div><h2>Explorer les interactions <span>({visible.length.toString().padStart(2,'0')})</span></h2></div><label className="filter-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une expérience…"/>{search&&<button onClick={()=>setSearch('')}><X size={13}/></button>}</label></div>
      <div className="filters">{groups.map(g=><button key={g} className={filter===g?'chosen':''} onClick={()=>setFilter(g)}>{g}</button>)}</div>
      <motion.div layout className="demo-grid">{visible.map(item=><motion.article layout key={item.id} className="demo-card" initial={reduced?false:{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.96}} transition={{duration:.25}}><div className="card-top"><span className="card-number">{item.n} / {item.group.toUpperCase()}</span><ArrowDownRight size={16} className="card-arrow"/></div><div className="card-title"><h3>{item.title}</h3><p>{item.desc}</p></div><Demo item={item}/></motion.article>)}</motion.div>
      {visible.length===0&&<div className="empty">Aucune expérience trouvée. Essaie un autre mot.</div>}</section>
    </motion.div>:<motion.section key="principles" className="principles-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.28}}><div className="eyebrow"><span className="pulse-dot"/> NOTES DE DESIGN</div><h1>Le mouvement<br/><span className="gradient-text">a du sens.</span></h1><p className="principles-intro">Une bonne animation n’est pas là pour décorer. Elle explique, rassure et donne du rythme.</p><div className="principle-grid">{[{n:'01',t:'Retour visuel',d:'Chaque action mérite une réponse visible. L’interface confirme que le geste a été compris.'},{n:'02',t:'Continuité',d:'Les transitions préservent le contexte et aident à comprendre où l’on va.'},{n:'03',t:'Personnalité',d:'Un peu de rebond, une courbe bien choisie : la marque prend vie sans ralentir.'},{n:'04',t:'Accessibilité',d:'Respecter prefers-reduced-motion et ne jamais faire dépendre une action de l’animation.'}].map(p=><article className="principle-card" key={p.n}><span>{p.n}</span><h3>{p.t}</h3><p>{p.d}</p></article>)}</div><button className="back-button" onClick={()=>setPage('playground')}>Retour au laboratoire <ArrowUpRight size={16}/></button></motion.section>}</AnimatePresence></main>
    <footer className="footer"><span><Layers3 size={14}/> CRÉÉ PAR CURIOSITÉ</span><span>IMAGINÉ AVEC <Heart size={12} fill="currentColor"/></span><span>JOKA521 / TESTA</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
