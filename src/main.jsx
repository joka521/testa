import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Code2, Copy, Heart, Layers3, Menu, Moon, MousePointer2, Search, SlidersHorizontal, Sparkles, Sun, X, Zap, RotateCcw } from 'lucide-react';
import './styles.css';
import Figurine3D from './Figurine3D.jsx';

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
  { id:'drag',n:'11',title:'Glisser et rebondir',group:'Physique',desc:'Attrape la matière, étire-la et regarde-la reprendre sa place.' },
  { id:'wizard',n:'12',title:'Formulaire vivant',group:'Saisie',desc:'Une question à la fois. Tu avances à ton rythme.' },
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


function Demo({ item }) {
  const [liked,setLiked]=useState(false),[enabled,setEnabled]=useState(false),[segment,setSegment]=useState('Création'),[query,setQuery]=useState(''),[menu,setMenu]=useState(false),[done,setDone]=useState(false),[holding,setHolding]=useState(false),[confirmed,setConfirmed]=useState(false),[progress,setProgress]=useState(0),[formStep,setFormStep]=useState(0),[lead,setLead]=useState({name:'',email:'',need:'Site web',message:''});
  const timer=useRef(null);
  const x=useMotionValue(0),y=useMotionValue(0);
  const sx=useSpring(x,{stiffness:180,damping:14}),sy=useSpring(y,{stiffness:180,damping:14});
  const rotateX=useTransform(sy,[-.5,.5],[10,-10]),rotateY=useTransform(sx,[-.5,.5],[-12,12]);
  const magneticX=useTransform(sx,v=>v*30),magneticY=useTransform(sy,v=>v*22);
  useEffect(()=>()=>clearInterval(timer.current),[]);
  const startHold=e=>{e.preventDefault();if(confirmed)return;setHolding(true);setProgress(0);const start=Date.now();timer.current=setInterval(()=>{const value=Math.min(100,(Date.now()-start)/1200*100);setProgress(value);if(value>=100){clearInterval(timer.current);setHolding(false);setConfirmed(true)}},16)};
  const stopHold=()=>{if(!confirmed){clearInterval(timer.current);setHolding(false);setProgress(0)}};
  const pointerMove=e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)};
  const pointerLeave=()=>{x.set(0);y.set(0)};
  const updateLead=(key,value)=>setLead(v=>({...v,[key]:value}));
  const formSteps=['Ton prénom','Ton adresse e-mail','Tu as besoin de quoi ?','Quelques précisions'];
  const formValid=formStep===0?lead.name.trim().length>1:formStep===1?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email):true;
  return <div className={'demo-stage '+(item.id==='wizard'?'wizard-stage':'')}>
    {item.id==='heart'&&<motion.button className="heart-button" aria-label="Aimer" onClick={()=>setLiked(!liked)} whileTap={{scale:.72}} animate={liked?{scale:[1,1.38,.92,1.08,1],rotate:[0,-9,8,0]}:{scale:1}} transition={{duration:.55}}><Heart size={54} fill={liked?'currentColor':'none'} strokeWidth={1.5}/></motion.button>}
    {item.id==='toggle'&&<div className="inline-demo"><motion.button className={'switch '+(enabled?'on':'')} role="switch" aria-checked={enabled} onClick={()=>setEnabled(!enabled)} whileTap={{scaleX:1.12,scaleY:.88}} transition={spring}><motion.span layout transition={spring}/></motion.button><span className="demo-state">{enabled?'Activé':'Désactivé'}</span></div>}
    {item.id==='segments'&&<div className="segment-demo"><div className="segments">{['Création','Code','Aperçu'].map(s=><button key={s} onClick={()=>setSegment(s)} className={segment===s?'selected':''}>{segment===s&&<motion.i layoutId="segment-pill"/>}{s}</button>)}</div><span className="demo-state">Mode {segment} sélectionné</span></div>}
    {item.id==='search'&&<motion.label className="search-demo" animate={{width:query?'100%':'88%'}}><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher quelque chose…"/>{query&&<button onClick={()=>setQuery('')} aria-label="Effacer"><X size={15}/></button>}</motion.label>}
    {item.id==='menu'&&<div className="menu-demo"><motion.button className="menu-trigger" onClick={()=>setMenu(!menu)} animate={{rotate:menu?90:0}} aria-label="Ouvrir le menu">{menu?<X/>:<Menu/>}</motion.button><AnimatePresence>{menu&&<motion.div className="menu-sheet" initial={{opacity:0,scale:.82,y:-8}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.9,y:-5}} transition={spring}><button>✦ Découvrir</button><button>◈ Favoris</button><button>⚙ Paramètres</button></motion.div>}</AnimatePresence></div>}
    {item.id==='skeleton'&&<div className="skeleton-demo"><div className="sk-row"><div className="sk-avatar"/><div className="sk-copy"><i/><i/></div></div><i/><i className="short"/><i className="medium"/></div>}
    {item.id==='morph'&&<motion.button className={'morph-button '+(done?'success':'')} onClick={()=>setDone(!done)} layout transition={spring}>{done?<Check size={23}/>:<>Valider la demande <ArrowUpRight size={15}/></>}</motion.button>}
    {item.id==='hold'&&<button className={'hold-button '+(confirmed?'confirmed':'')} onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold} onContextMenu={e=>e.preventDefault()}><motion.i animate={{width:progress+'%'}}/><span>{confirmed?<><Check size={15}/> Confirmation réussie</>:holding?'Encore un instant…':'Garder le doigt appuyé pour valider'}</span></button>}
    {item.id==='magnetic'&&<div className="magnetic-wrap" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)}} onPointerLeave={pointerLeave}><motion.button className="magnetic-button" style={{x:magneticX,y:magneticY}} whileTap={{scale:.94}}>Attire-moi <ArrowUpRight size={16}/></motion.button></div>}
    {item.id==='tilt'&&<motion.div className="tilt-card" onPointerMove={pointerMove} onPointerLeave={pointerLeave} style={{rotateX,rotateY,transformPerspective:650}}><div className="tilt-orb"/><div className="tilt-content"><span>OBJET INTERACTIF</span><b>Bouge pour explorer.</b><small>INCLINAISON 3D · EN DIRECT</small></div></motion.div>}
    {item.id==='wizard'&&<div className="wizard-demo">
      <div className="wizard-top"><span>DEMANDE DE CONTACT</span><small>{formStep<4?`ÉTAPE ${formStep+1} / 4`:formStep===4?'RÉCAPITULATIF':'TERMINÉ'}</small></div>
      <div className="wizard-progress"><motion.i animate={{width:formStep>=4?'100%':`${(formStep+1)*25}%`}}/></div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div className="wizard-question" key={formStep} initial={{opacity:0,x:18}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-14}} transition={{duration:.2}}>
          {formStep===0&&<><label htmlFor="lead-name">Comment tu t'appelles ?</label><input id="lead-name" autoComplete="name" value={lead.name} onChange={e=>updateLead('name',e.target.value)} placeholder="Ton prénom…"/></>}
          {formStep===1&&<><label htmlFor="lead-email">Où je peux te répondre ?</label><input id="lead-email" type="email" autoComplete="email" value={lead.email} onChange={e=>updateLead('email',e.target.value)} placeholder="toi@exemple.fr"/></>}
          {formStep===2&&<><label>Quel est ton besoin ?</label><div className="wizard-choices">{['Site web','Application','Identité visuelle','Autre idée'].map(v=><button key={v} className={lead.need===v?'selected':''} onClick={()=>updateLead('need',v)}>{v}<span>{lead.need===v?'✓':'+'}</span></button>)}</div></>}
          {formStep===3&&<><label htmlFor="lead-message">Raconte-moi rapidement…</label><textarea id="lead-message" rows="3" value={lead.message} onChange={e=>updateLead('message',e.target.value)} placeholder="Ton idée, même si elle n'est pas encore claire…"/></>}
          {formStep===4&&<><label>On vérifie ensemble.</label><div className="wizard-summary"><p><small>PRÉNOM</small><b>{lead.name}</b></p><p><small>E-MAIL</small><b>{lead.email}</b></p><p><small>BESOIN</small><b>{lead.need}</b></p><p><small>PRÉCISIONS</small><b>{lead.message||'Rien à ajouter'}</b></p></div></>}
          {formStep===5&&<div className="wizard-success"><span>✓</span><b>C'est dans la boîte !</b><small>Démo terminée. Aucune donnée n'a été envoyée.</small></div>}
        </motion.div>
      </AnimatePresence>
      {formStep<5&&<div className="wizard-actions">{formStep>0&&<button className="wizard-back" onClick={()=>setFormStep(v=>v-1)}>← Retour</button>}<button className="wizard-next" disabled={formStep<2&&!formValid} onClick={()=>setFormStep(v=>v===4?5:v+1)}>{formStep===4?'Confirmer':formStep===3?'Voir le récapitulatif':'Continuer'} <span>→</span></button></div>}
      <div className="wizard-foot">UNE QUESTION À LA FOIS · TU GARDES LA MAIN</div>
    </div>}
    {item.id==='drag'&&<div className="drag-demo-wrap"><div className="drag-hint">ATTRAPE ET DÉPLACE</div><motion.div className="drag-object" drag dragConstraints={{left:-90,right:90,top:-28,bottom:28}} dragElastic={.72} dragMomentum dragTransition={{bounceStiffness:520,bounceDamping:16}} whileDrag={{scale:1.13,rotate:8,cursor:'grabbing'}} whileTap={{scale:.96}}><span/><b>DRAG</b></motion.div><div className="drag-floor"/></div>}
  </div>;
}


function BusinessShowcase(){
  return <section className="business-showcase" id="business-showcase">
    <style>{`
      .business-showcase{position:relative;padding:100px max(24px,calc((100% - 1120px)/2));background:linear-gradient(145deg,#101820,#17252b 58%,#202039);color:#f5f7f6;overflow:hidden}
      .business-showcase:before{content:"";position:absolute;width:520px;height:520px;border-radius:50%;right:-180px;top:-210px;background:radial-gradient(circle,rgba(200,241,105,.16),transparent 68%);pointer-events:none}
      .business-showcase .bs-kicker{color:#c8f169;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
      .business-showcase h2{max-width:760px;margin:16px 0;font-size:clamp(38px,6vw,68px);line-height:.98;letter-spacing:-.065em}
      .business-showcase h2 span{color:#c8f169}
      .business-showcase .bs-intro{max-width:640px;color:#bdc9ca;font-size:17px;line-height:1.7}
      .business-showcase .bs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:44px 0}
      .business-showcase .bs-card{position:relative;display:flex;flex-direction:column;min-height:255px;padding:24px;border:1px solid #3b4a4e;border-radius:20px;background:rgba(255,255,255,.045);transition:transform .25s,border-color .25s,background .25s}
      .business-showcase .bs-card:hover{transform:translateY(-5px);border-color:#c8f169;background:rgba(255,255,255,.075)}
      .business-showcase .bs-number{color:#c8f169;font-size:11px;letter-spacing:.12em;font-weight:800}
      .business-showcase .bs-card h3{margin:28px 0 9px;font-size:22px;letter-spacing:-.04em}
      .business-showcase .bs-card p{margin:0;color:#b5c2c5;font-size:14px;line-height:1.65}
      .business-showcase .bs-card a{margin-top:auto;padding-top:22px;color:#c8f169;font-size:13px;font-weight:800}
      .business-showcase .bs-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
      .business-showcase .bs-btn{display:inline-flex;align-items:center;justify-content:center;padding:14px 20px;border-radius:999px;background:#c8f169;color:#101820;font-weight:850;font-size:14px}
      .business-showcase .bs-btn.secondary{border:1px solid #617176;background:transparent;color:#fff}
      .business-showcase .bs-foot{margin-top:42px;padding-top:20px;border-top:1px solid #354449;color:#9eadaf;font-size:11px;letter-spacing:.12em;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
      @media(max-width:760px){.business-showcase{padding:72px 22px}.business-showcase .bs-grid{grid-template-columns:1fr}.business-showcase .bs-card{min-height:210px}}
    `}</style>
    <div className="bs-kicker">DU LABO AU PROJET · JOKA STUDIO</div>
    <h2>On ne vous dit pas ce qu'on sait faire.<br/><span>On vous le fait essayer.</span></h2>
    <p className="bs-intro">Des sites web, des interfaces et des expériences interactives conçus pour rendre votre activité plus visible et vos outils plus agréables à utiliser. Le laboratoire montre les possibilités ; votre projet leur donne un objectif.</p>
    <div className="bs-grid">
      <article className="bs-card"><span className="bs-number">01 / SITES WEB</span><h3>Une vitrine qui travaille pour vous.</h3><p>Un site rapide, adapté au mobile, qui présente vos services et transforme les visites en demandes de contact.</p><a href="business/demo-nettoyage.html">Voir un exemple de site ↗</a></article>
      <article className="bs-card"><span className="bs-number">02 / INTERFACES</span><h3>Des outils qui répondent au doigt.</h3><p>Formulaires étape par étape, tableaux de bord, espaces clients et parcours conçus autour de vos vrais besoins.</p><a href="#business-showcase" onClick={e=>{e.preventDefault();document.querySelector('.library')?.scrollIntoView({behavior:'smooth'})}}>Explorer les interactions ↗</a></article>
      <article className="bs-card"><span className="bs-number">03 / IDENTITÉ & MOTION</span><h3>Une expérience qu'on retient.</h3><p>Animations utiles, détails visuels, identité digitale et interactions sur mesure pour donner du caractère à votre marque.</p><a href="#business-showcase" onClick={e=>{e.preventDefault();document.querySelector('.studio')?.scrollIntoView({behavior:'smooth'})}}>Voir le labo en action ↗</a></article>
    </div>
    <div className="bs-actions"><a className="bs-btn" href="business/">Découvrir nos offres ↗</a><a className="bs-btn secondary" href="business/crm.html">Parler de mon projet ↗</a></div>
    <div className="bs-foot"><span>CONÇU POUR ÊTRE TESTÉ, PAS JUSTE REGARDÉ.</span><span>JOKA STUDIO / 2026</span></div>
  </section>;
}

function App(){
  const [dark,setDark]=useState(true),[page,setPage]=useState('playground'),[filter,setFilter]=useState('Tout'),[search,setSearch]=useState(''),[titleBurst,setTitleBurst]=useState(0),[introTear,setIntroTear]=useState(true),[chaos,setChaos]=useState(false);
  const chaosTimer=useRef(null);
  const triggerChaos=()=>{setChaos(false);window.clearTimeout(chaosTimer.current);requestAnimationFrame(()=>setChaos(true));chaosTimer.current=window.setTimeout(()=>setChaos(false),1850)};
  useEffect(()=>()=>window.clearTimeout(chaosTimer.current),[]);
  useEffect(()=>{let timer;const finish=()=>{timer=window.setTimeout(()=>setIntroTear(false),3500)};if(document.readyState==='complete')finish();else window.addEventListener('load',finish,{once:true});const fallback=window.setTimeout(()=>setIntroTear(false),5200);return()=>{window.removeEventListener('load',finish);window.clearTimeout(timer);window.clearTimeout(fallback)}},[]);
  useEffect(()=>{
    let context,started=false;
    const playTear=()=>{
      if(started||!introTear)return;
      try{
        const AudioCtx=window.AudioContext||window.webkitAudioContext;
        if(!AudioCtx)return;
        context=context||new AudioCtx();
        if(context.state!=='running')return;
        started=true;
        const duration=2.7, length=Math.floor(context.sampleRate*duration);
        const buffer=context.createBuffer(1,length,context.sampleRate), data=buffer.getChannelData(0);
        for(let n=0;n<length;n++){
          const t=n/context.sampleRate;
          const envelope=Math.pow(Math.sin(Math.PI*Math.min(1,t/duration)),.65)*(0.55+0.45*Math.sin(t*19));
          data[n]=(Math.random()*2-1)*envelope*(t<.22?.18:1);
        }
        const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
        source.buffer=buffer;filter.type='bandpass';filter.frequency.setValueAtTime(1900,context.currentTime);filter.frequency.exponentialRampToValueAtTime(520,context.currentTime+duration);filter.Q.value=.7;
        gain.gain.setValueAtTime(.0001,context.currentTime);gain.gain.exponentialRampToValueAtTime(.22,context.currentTime+.18);gain.gain.setValueAtTime(.16,context.currentTime+1.15);gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration);
        source.connect(filter);filter.connect(gain);gain.connect(context.destination);source.start();source.stop(context.currentTime+duration);
        [0.18,.34,.72,1.08,1.42,1.9,2.2].forEach((at,index)=>{
          const osc=context.createOscillator(),pop=context.createGain();osc.type='triangle';osc.frequency.setValueAtTime(90+index*17,context.currentTime+at);pop.gain.setValueAtTime(.0001,context.currentTime+at);pop.gain.exponentialRampToValueAtTime(.035,context.currentTime+at+.008);pop.gain.exponentialRampToValueAtTime(.0001,context.currentTime+at+.055);osc.connect(pop);pop.connect(context.destination);osc.start(context.currentTime+at);osc.stop(context.currentTime+at+.06);
        });
      }catch(e){}
    };
    const tryStart=()=>{try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;context=context||new AudioCtx();context.resume().then(playTear).catch(()=>{})}catch(e){}};
    tryStart();
    window.addEventListener('pointerdown',tryStart,{once:true});
    return()=>{window.removeEventListener('pointerdown',tryStart);if(context&&context.state!=='closed')context.close().catch(()=>{})};
  },[introTear]);
  const reduced=useReducedMotion(),groups=['Tout',...new Set(items.map(i=>i.group))];
  const visible=items.filter(i=>(filter==='Tout'||i.group===filter)&&(i.title+i.desc+i.group).toLowerCase().includes(search.toLowerCase()));
  return <div className={(dark?'app dark':'app light')+(chaos?' chaos-burst':'')}>
    {introTear&&<div className="intro-tear" aria-hidden="true"><div className="tear-top"/><div className="tear-bottom"/><div className="tear-center"><span className="tear-mark">j.</span><b>JOKA — LE LABO</b><small>ÇA SE DÉCHIRE, ÇA COMMENCE.</small><i><em/></i></div></div>}
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();setPage('playground')}}><span className="brand-mark"><span className="brand-monogram">j.</span></span><span>JOKA<span className="brand-light"> — LE LABO</span></span></a><nav className="main-nav"><button className={page==='playground'?'active':''} onClick={()=>setPage('playground')}>Laboratoire</button><button className={page==='collection'?'active':''} onClick={()=>setPage('collection')}>Collection</button><button className={page==='principles'?'active':''} onClick={()=>setPage('principles')}>Principes</button><button onClick={()=>document.getElementById("business-showcase")?.scrollIntoView({behavior:"smooth"})}>Projets</button></nav><div className="top-actions"><span className="version">V 3.0</span><button className="theme-button" onClick={()=>setDark(!dark)} aria-label="Changer le thème">{dark?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
    <main><AnimatePresence mode="wait" initial={false}>{page==='playground'?<motion.div key="playground" initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-8}} transition={{duration:.28}}>
      <section className="hero hero-signature">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"/> COIN DE TEST / OUVERT TARD</div>
          <h1>Je bidouille.<br/><motion.span key={titleBurst} className="gradient-text title-explosion" initial={{opacity:0}} animate={{opacity:1}}><span className="title-word">{'Ça bouge.'.split('').map((letter,i)=><motion.span className="title-letter" key={`${titleBurst}-${i}`} initial={{x:(i%2?1:-1)*(42+i*6),y:(i%3-1)*54,rotate:(i%2?1:-1)*(32+i*5),scale:.25,opacity:0}} animate={{x:0,y:0,rotate:0,scale:1,opacity:1}} transition={{type:'spring',stiffness:220,damping:12,delay:i*.055}}>{letter===' '?'\u00a0':letter}</motion.span>)}</span></motion.span></h1>
          <div className="hero-chaos-row"><button className="chaos-button" onClick={triggerChaos}><Zap size={15}/> FAIS N’IMPORTE QUOI <span>↗</span></button><button className="title-replay" onClick={()=>setTitleBurst(v=>v+1)}>REFAIRE EXPLOSER LE TITRE</button></div>
          <p>Des sites web, des interfaces et des expériences digitales conçus pour les vrais projets. Ici, tu peux tester nos idées avant de nous confier la tienne.</p>
          <div className="hero-meta"><span><Zap size={14}/> 12 expériences interactives</span><span><MousePointer2 size={14}/> Teste avant de choisir.</span></div>
          <div className="hero-signature-line"><span>FAIT À LA MAIN (ENFIN, PRESQUE)</span><span>JOKA521 / 2026</span></div>
        </div>
        <div className="hero-art" aria-label="Affiche dessinée à la main pour le labo Joka">
          <div className="hero-art-paper"><span className="paper-note">NE PAS<br/>REGARDER.</span><span className="paper-big">ÇA<br/>BOUGE<span>!</span></span><span className="paper-scribble">↗</span><span className="paper-tape"/></div>
          <div className="hero-art-caption">UN PETIT LABO<br/>SANS MODE D’EMPLOI</div>
          <div className="hero-art-index">FEUILLE 01 — J.</div>
        </div>
      </section>  <Studio/><Figurine3D/><BusinessShowcase/>
      <section className="notebook-section">
        <div className="notebook-heading"><span>QUELQUES NOTES EN VRAC</span><span>PAGE 02 / CARNET</span></div>
        <h2>J’aime quand<br/>ça <em>répond.</em></h2>
        <div className="notebook-notes">
          <p><b>01.</b> Un bouton qui a du poids, c’est mieux qu’un bouton qui fait juste joli.</p>
          <p><b>02.</b> Un mouvement doit servir à quelque chose. Sinon, autant le virer.</p>
          <p><b>03.</b> Je teste, je rate, je recommence. C’est aussi ça le plaisir.</p>
        </div>
        <div className="notebook-foot"><span>NOTE PERSONNELLE — PAS UNE RÈGLE</span><span>✳</span></div>
      </section>
      <section className="library"><div className="library-head"><div><div className="section-kicker">LES EXPÉRIENCES</div><h2>Explorer les interactions <span>({visible.length.toString().padStart(2,'0')})</span></h2></div><label className="filter-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une expérience…"/>{search&&<button onClick={()=>setSearch('')}><X size={13}/></button>}</label></div>
      <div className="filters">{groups.map(g=><button key={g} className={filter===g?'chosen':''} onClick={()=>setFilter(g)}>{g}</button>)}</div>
      <motion.div layout className="demo-grid">{visible.map(item=><motion.article layout key={item.id} className="demo-card" initial={reduced?false:{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.96}} transition={{duration:.25}}><div className="card-top"><span className="card-number">{item.n} / {item.group.toUpperCase()}</span><ArrowDownRight size={16} className="card-arrow"/></div><div className="card-title"><h3>{item.title}</h3><p>{item.desc}</p></div><Demo item={item}/></motion.article>)}</motion.div>
      {visible.length===0&&<div className="empty">Aucune expérience trouvée. Essaie un autre mot.</div>}</section>
    </motion.div>:page==='collection'?<motion.div key="collection" className="collection-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.28}}>
      <section className="collection-intro">
        <div className="eyebrow"><span className="pulse-dot"/> ARCHIVES DU LABO / TOUT AU MÊME ENDROIT</div>
        <h1>Tout ce qu’on a<br/><span className="gradient-text">bricolé.</span></h1>
        <p>Les matières, les mouvements, les petits détails et les expériences interactives. Rien à réserver : tu peux tout toucher.</p>
        <div className="collection-stats"><span><b>12</b> interactions</span><span><b>02</b> ateliers</span><span><b>01</b> figurine 3D</span></div>
      </section>
      <div className="collection-section-label"><span>01 / LES ATELIERS</span><span>SCÈNES INTERACTIVES</span></div>
      <Studio/><Figurine3D/>
      <section className="collection-library">
        <div className="collection-section-label"><span>02 / LA BOÎTE À OUTILS</span><span>{items.length.toString().padStart(2,'0')} EXPÉRIENCES</span></div>
        <div className="demo-grid">{items.map(item=><motion.article key={item.id} className="demo-card" initial={reduced?false:{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.24}}><div className="card-top"><span className="card-number">{item.n} / {item.group.toUpperCase()}</span><ArrowDownRight size={16} className="card-arrow"/></div><div className="card-title"><h3>{item.title}</h3><p>{item.desc}</p></div><Demo item={item}/></motion.article>)}</div>
      </section>
      <button className="back-button" onClick={()=>setPage('playground')}>Retour au labo <ArrowUpRight size={16}/></button>
    </motion.div>:page==='principles'?<motion.section key="principles" className="principles-page" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.28}}><div className="eyebrow"><span className="pulse-dot"/> NOTES DE DESIGN</div><h1>Le mouvement<br/><span className="gradient-text">a du sens.</span></h1><p className="principles-intro">Une bonne animation n’est pas là pour décorer. Elle explique, rassure et donne du rythme.</p><div className="principle-grid">{[{n:'01',t:'Retour visuel',d:'Chaque action mérite une réponse visible. L’interface confirme que le geste a été compris.'},{n:'02',t:'Continuité',d:'Les transitions préservent le contexte et aident à comprendre où l’on va.'},{n:'03',t:'Personnalité',d:'Un peu de rebond, une courbe bien choisie : la marque prend vie sans ralentir.'},{n:'04',t:'Accessibilité',d:'Respecter prefers-reduced-motion et ne jamais faire dépendre une action de l’animation.'}].map(p=><article className="principle-card" key={p.n}><span>{p.n}</span><h3>{p.t}</h3><p>{p.d}</p></article>)}</div><button className="back-button" onClick={()=>setPage('playground')}>Retour au laboratoire <ArrowUpRight size={16}/></button></motion.section>:null}</AnimatePresence></main>
    <footer className="footer"><span>JOKA STUDIO · CRÉATION DIGITALE</span><span>SI ÇA BOUGE, C’EST BON SIGNE.</span><span>DU LABO AU PROJET / 2026</span></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);