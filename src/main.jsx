import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Code2, Copy, Heart, Layers3, Menu, Moon, MousePointer2, Search, SlidersHorizontal, Sparkles, Sun, X, Zap, RotateCcw } from 'lucide-react';
import './styles.css';

const items = [
  { id:'heart',n:'01',title:'Liquid heart',group:'Feedback',desc:'Un retour émotionnel, instantané et organique.' },
  { id:'toggle',n:'02',title:'Squash & stretch',group:'Physics',desc:'Une sensation de matière dans un simple switch.' },
  { id:'segments',n:'03',title:'Segmented control',group:'Navigation',desc:'Changer de contexte sans perdre le fil.' },
  { id:'search',n:'04',title:'Expanding search',group:'Input',desc:'Un champ qui respire quand on en a besoin.' },
  { id:'menu',n:'05',title:'Transform-origin menu',group:'Navigation',desc:'Un menu qui naît depuis son point d’ancrage.' },
  { id:'skeleton',n:'06',title:'Skeleton loader',group:'Loading',desc:'Rendre l’attente plus lisible et plus douce.' },
  { id:'morph',n:'07',title:'Morphing button',group:'Feedback',desc:'Le bouton devient lui-même la confirmation.' },
  { id:'hold',n:'08',title:'Hold to confirm',group:'Input',desc:'Un geste volontaire pour une action sensible.' },
  { id:'magnetic',n:'09',title:'Magnetic button',group:'Pointer',desc:'Une attraction subtile vers le curseur.' },
  { id:'tilt',n:'10',title:'Velocity tilt',group:'3D',desc:'Une carte qui réagit à la direction du mouvement.' },
];
const spring = { type:'spring',stiffness:420,damping:26 };

function Studio(){
  const [stiffness,setStiffness]=useState(320),[damping,setDamping]=useState(18),[scale,setScale]=useState(1.18),[rotation,setRotation]=useState(12),[color,setColor]=useState('blue'),[playing,setPlaying]=useState(false),[copied,setCopied]=useState(false);
  const colors={blue:['#83a7ff','#526fe0'],mint:['#83e5dc','#168f8b'],pink:['#ff9abd','#d64f8b'],amber:['#ffd18a','#dc8b37']};
  const code=`const spring = { type: 'spring', stiffness: ${stiffness}, damping: ${damping} };

<motion.div
  whileHover={{ scale: ${scale}, rotate: ${rotation} }}
  whileTap={{ scale: 0.94 }}
  transition={spring}
/>`;
  const replay=()=>{setPlaying(false);requestAnimationFrame(()=>setPlaying(true))};
  const copy=async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1600)}catch{setCopied(false)}};
  return <section className="studio">
    <div className="studio-heading"><div><div className="section-kicker"><SlidersHorizontal size={12}/> INTERACTIVE EDITOR</div><h2>Motion <span>Studio</span></h2><p>Façonne ton animation. Le résultat et le code évoluent en direct.</p></div><span className="studio-live"><i/> LIVE PREVIEW</span></div>
    <div className="studio-layout">
      <div className="studio-preview" style={{'--studio-a':colors[color][0],'--studio-b':colors[color][1]}}>
        <div className="preview-grid"/>
        <motion.button key={playing?'replay':'idle'} className="studio-object" onClick={replay} animate={playing?{scale:[1,scale,.94,1],rotate:[0,rotation,-rotation/2,0],borderRadius:['24px','42%','24px']}:{scale:1,rotate:0,borderRadius:24}} transition={{type:'spring',stiffness,damping,duration:1.15}} whileHover={{scale:scale*.96}} whileTap={{scale:.9}} aria-label="Rejouer l’animation"><Sparkles size={31}/></motion.button>
        <span className="preview-hint">CLIQUE POUR REJOUER</span>
      </div>
      <div className="studio-controls">
        <div className="control-row"><label>Stiffness <b>{stiffness}</b></label><input type="range" min="80" max="700" step="10" value={stiffness} onChange={e=>setStiffness(+e.target.value)}/></div>
        <div className="control-row"><label>Damping <b>{damping}</b></label><input type="range" min="5" max="50" value={damping} onChange={e=>setDamping(+e.target.value)}/></div>
        <div className="control-row"><label>Scale <b>{scale.toFixed(2)}×</b></label><input type="range" min="1.02" max="1.5" step=".01" value={scale} onChange={e=>setScale(+e.target.value)}/></div>
        <div className="control-row"><label>Rotation <b>{rotation}°</b></label><input type="range" min="0" max="35" value={rotation} onChange={e=>setRotation(+e.target.value)}/></div>
        <div className="control-row color-control"><label>Accent</label><div className="swatches">{Object.keys(colors).map(c=><button key={c} className={color===c?'active':''} style={{'--swatch':colors[c][0]}} onClick={()=>setColor(c)} aria-label={c}/>)}</div></div>
        <button className="reset-control" onClick={()=>{setStiffness(320);setDamping(18);setScale(1.18);setRotation(12);setColor('blue')}}><RotateCcw size={13}/> Réinitialiser</button>
      </div>
    </div>
    <div className="code-panel"><div className="code-head"><span><Code2 size={14}/> FRAMER MOTION / JSX</span><button onClick={copy}><Copy size={13}/>{copied?'Copié !':'Copier le code'}</button></div><pre><code>{code}</code></pre></div>
  </section>;
}

function Demo({ item }) {
  const [liked,setLiked]=useState(false),[enabled,setEnabled]=useState(false),[segment,setSegment]=useState('Design'),[query,setQuery]=useState(''),[menu,setMenu]=useState(false),[done,setDone]=useState(false),[holding,setHolding]=useState(false),[confirmed,setConfirmed]=useState(false),[progress,setProgress]=useState(0);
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
    {item.id==='segments'&&<div className="segment-demo"><div className="segments">{['Design','Code','Preview'].map(s=><button key={s} onClick={()=>setSegment(s)} className={segment===s?'selected':''}>{segment===s&&<motion.i layoutId="segment-pill"/>}{s}</button>)}</div><span className="demo-state">Mode {segment} sélectionné</span></div>}
    {item.id==='search'&&<motion.label className="search-demo" animate={{width:query?'100%':'88%'}}><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher quelque chose…"/>{query&&<button onClick={()=>setQuery('')} aria-label="Effacer"><X size={15}/></button>}</motion.label>}
    {item.id==='menu'&&<div className="menu-demo"><motion.button className="menu-trigger" onClick={()=>setMenu(!menu)} animate={{rotate:menu?90:0}} aria-label="Ouvrir le menu">{menu?<X/>:<Menu/>}</motion.button><AnimatePresence>{menu&&<motion.div className="menu-sheet" initial={{opacity:0,scale:.82,y:-8}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.9,y:-5}} transition={spring}><button>✦ Découvrir</button><button>◈ Favoris</button><button>⚙ Paramètres</button></motion.div>}</AnimatePresence></div>}
    {item.id==='skeleton'&&<div className="skeleton-demo"><div className="sk-row"><div className="sk-avatar"/><div className="sk-copy"><i/><i/></div></div><i/><i className="short"/><i className="medium"/></div>}
    {item.id==='morph'&&<motion.button className={'morph-button '+(done?'success':'')} onClick={()=>setDone(!done)} layout transition={spring}>{done?<Check size={23}/>:<>Valider la demande <ArrowUpRight size={15}/></>}</motion.button>}
    {item.id==='hold'&&<button className={'hold-button '+(confirmed?'confirmed':'')} onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={e=>e.preventDefault()}><motion.i animate={{width:progress+'%'}}/><span>{confirmed?<><Check size={15}/> Confirmation réussie</>:holding?'Continue…':'Maintenir pour confirmer'}</span></button>}
    {item.id==='magnetic'&&<motion.button className="magnetic-button" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)}} onPointerLeave={pointerLeave} style={{x:magneticX,y:magneticY}}>Viens par ici <ArrowUpRight size={16}/></motion.button>}
    {item.id==='tilt'&&<motion.div className="tilt-card" onPointerMove={pointerMove} onPointerLeave={pointerLeave} style={{rotateX,rotateY,transformPerspective:650}}><div className="tilt-orb"/><div className="tilt-content"><span>INTERACTIVE OBJECT</span><b>Move with intent.</b><small>3D TILT · LIVE</small></div></motion.div>}
  </div>;
}

function App(){
  const [dark,setDark]=useState(true),[page,setPage]=useState('playground'),[filter,setFilter]=useState('Tout'),[search,setSearch]=useState('');
  const reduced=useReducedMotion(),groups=['Tout',...new Set(items.map(i=>i.group))];
  const visible=items.filter(i=>(filter==='Tout'||i.group===filter)&&(i.title+i.desc+i.group).toLowerCase().includes(search.toLowerCase()));
  return <div className={dark?'app dark':'app light'}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();setPage('playground')}}><span className="brand-mark"><Sparkles size={17}/></span><span>MOTION<span className="brand-light">LAB</span></span></a><nav className="main-nav"><button className={page==='playground'?'active':''} onClick={()=>setPage('playground')}>Playground</button><button className={page==='principles'?'active':''} onClick={()=>setPage('principles')}>Principes</button></nav><div className="top-actions"><span className="version">V 3.0</span><button className="theme-button" onClick={()=>setDark(!dark)} aria-label="Changer le thème">{dark?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
    <main><AnimatePresence mode="wait" initial={false}>{page==='playground'?<motion.div key="playground" initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-8}} transition={{duration:.28}}>
      <section className="hero"><div className="eyebrow"><span className="pulse-dot"/> MICRO-INTERACTIONS PLAYGROUND</div><h1>Small details.<br/><span className="gradient-text">Big feelings.</span></h1><p>Dix expériences pour donner du caractère à une interface. Clique, survole, maintiens — chaque composant est vivant.</p><div className="hero-meta"><span><Zap size={14}/> 10 interactions</span><span><Code2 size={14}/> React + Framer Motion</span><span><MousePointer2 size={14}/> À toi de jouer</span></div></section>
      <Studio/>
      <section className="library"><div className="library-head"><div><div className="section-kicker">THE PLAYGROUND</div><h2>Explore les interactions <span>({visible.length.toString().padStart(2,'0')})</span></h2></div><label className="filter-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Filtrer les démos…"/>{search&&<button onClick={()=>setSearch('')}><X size={13}/></button>}</label></div>
      <div className="filters">{groups.map(g=><button key={g} className={filter===g?'chosen':''} onClick={()=>setFilter(g)}>{g}</button>)}</div>
      <motion.div layout className="demo-grid">{visible.map(item=><motion.article layout key={item.id} className="demo-card" initial={reduced?false:{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.96}} transition={{duration:.25}}><div className="card-top"><span className="card-number">{item.n} / {item.group.toUpperCase()}</span><ArrowDownRight size={16} className="card-arrow"/></div><div className="card-title"><h3>{item.title}</h3><p>{item.desc}</p></div><Demo item={item}/></motion.article>)}</motion.div>
      {visible.length===0&&<div className="empty">Aucune interaction trouvée. Essaie un autre terme.</div>}</section>
    </motion.div>:<motion.section key="principles" className="principles-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.28}}><div className="eyebrow"><span className="pulse-dot"/> DESIGN NOTES</div><h1>Motion with<br/><span className="gradient-text">a purpose.</span></h1><p className="principles-intro">Une bonne animation n’est pas là pour décorer. Elle explique, rassure et donne du rythme.</p><div className="principle-grid">{[{n:'01',t:'Feedback',d:'Chaque action mérite une réponse visible. L’interface confirme que le geste a été compris.'},{n:'02',t:'Continuity',d:'Les transitions préservent le contexte et aident à comprendre où l’on va.'},{n:'03',t:'Personality',d:'Un peu de rebond, une courbe bien choisie : la marque prend vie sans ralentir.'},{n:'04',t:'Accessibility',d:'Respecter prefers-reduced-motion et ne jamais faire dépendre une action de l’animation.'}].map(p=><article className="principle-card" key={p.n}><span>{p.n}</span><h3>{p.t}</h3><p>{p.d}</p></article>)}</div><button className="back-button" onClick={()=>setPage('playground')}>Retour au playground <ArrowUpRight size={16}/></button></motion.section>}</AnimatePresence></main>
    <footer className="footer"><span><Layers3 size={14}/> BUILT FOR CURIOSITY</span><span>DESIGNED & CODED WITH <Heart size={12} fill="currentColor"/></span><span>JOKA521 / TESTA</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
