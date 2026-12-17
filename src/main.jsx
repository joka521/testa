import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
  const mount=useRef(null),sceneRef=useRef(null);
  const [finish,setFinish]=useState('chrome'),[auto,setAuto]=useState(true);
  useEffect(()=>{
    const host=mount.current;if(!host)return;
    const scene=new THREE.Scene();scene.background=new THREE.Color('#090d18');scene.fog=new THREE.Fog('#090d18',7,15);
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,2.1,7.8);
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xb9d8ff,0x182033,2.1));
    const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(4,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
    const rim=new THREE.PointLight(0x62e8dc,28,9);rim.position.set(-3,2.8,-2);scene.add(rim);
    const pink=new THREE.PointLight(0x9b7aff,16,8);pink.position.set(3,1,-2);scene.add(pink);
    const root=new THREE.Group();scene.add(root);
    const mats={
      metal:new THREE.MeshStandardMaterial({color:'#c6d3e6',metalness:.82,roughness:.22}),
      dark:new THREE.MeshStandardMaterial({color:'#202b40',metalness:.55,roughness:.32}),
      glow:new THREE.MeshStandardMaterial({color:'#67e6db',metalness:.45,roughness:.25,emissive:'#145d5a',emissiveIntensity:1.1}),
      skin:new THREE.MeshStandardMaterial({color:'#a9b8cb',metalness:.22,roughness:.42}),
      black:new THREE.MeshStandardMaterial({color:'#101827',metalness:.3,roughness:.4})
    };
    const sphere=(parent,mat,pos,scale,geo)=>{const m=new THREE.Mesh(geo||new THREE.SphereGeometry(1,32,24),mat);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
    const capsule=(parent,mat,pos,r,len)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,8,16),mat);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
    // Silhouette humanoïde : plaques d’armure profilées, articulations discrètes et proportions plus naturelles.
    const armor=(parent,mat,pos,size,r=.09)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(size[0],size[1],size[2],5,r),mat);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
    const joint=(pos,scale)=>sphere(root,mats.dark,pos,scale);
    // Bassin et taille
    armor(root,mats.dark,[0,.99,0],[.62,.38,.38],.1);
    armor(root,mats.metal,[0,1.12,.025],[.54,.28,.39],.09);
    armor(root,mats.black,[0,.77,0],[.48,.28,.34],.08);
    // Torse : plastron large, épaules dessinées et panneaux superposés
    armor(root,mats.dark,[0,1.48,0],[.91,.76,.43],.14);
    armor(root,mats.metal,[0,1.53,.075],[.82,.62,.43],.13);
    armor(root,mats.dark,[0,1.29,.29],[.57,.22,.12],.045);
    armor(root,mats.glow,[0,1.58,.305],[.22,.25,.045],.055);
    armor(root,mats.black,[0,1.84,.22],[.48,.12,.12],.035);
    // Cou et casque à visière, plus proche d’une figurine articulée
    capsule(root,mats.dark,[0,1.98,0],.14,.16);
    armor(root,mats.metal,[0,2.34,0],[.57,.62,.49],.16);
    armor(root,mats.dark,[0,2.59,-.015],[.59,.23,.5],.09);
    armor(root,mats.black,[0,2.34,.235],[.47,.22,.075],.055);
    armor(root,mats.glow,[0,2.35,.28],[.34,.075,.035],.025);
    sphere(root,mats.glow,[-.19,2.35,.29],[.025,.025,.018]);
    sphere(root,mats.glow,[.19,2.35,.29],[.025,.025,.018]);
    // Épaules, bras segmentés, coudes et gantelets
    for(const s of [-1,1]){
      armor(root,mats.metal,[s*.55,1.76,0],[.38,.34,.43],.12).rotation.z=s*-.12;
      armor(root,mats.dark,[s*.62,1.42,0],[.27,.48,.3],.09).rotation.z=s*-.07;
      joint([s*.65,1.14,0],[.16,.16,.16]);
      armor(root,mats.metal,[s*.68,.91,.015],[.29,.43,.31],.09).rotation.z=s*.045;
      armor(root,mats.dark,[s*.69,.65,.025],[.28,.19,.3],.065);
      armor(root,mats.black,[s*.69,.48,.055],[.23,.22,.25],.07);
      // Cuisses et tibias séparés par des genouillères
      armor(root,mats.dark,[s*.235,.47,0],[.34,.58,.36],.11);
      armor(root,mats.metal,[s*.235,.49,.19],[.29,.32,.09],.045);
      armor(root,mats.dark,[s*.235,.105,.015],[.29,.48,.32],.09);
      armor(root,mats.metal,[s*.235,.13,.18],[.25,.25,.075],.04);
      armor(root,mats.black,[s*.235,-.12,.12],[.39,.22,.52],.075);
    }
    // Détails d’assemblage, plaques latérales et ceinture technique
    armor(root,mats.glow,[0,1.04,.235],[.28,.055,.035],.018);
    for(const s of [-1,1]){
      armor(root,mats.black,[s*.39,1.5,.265],[.12,.35,.08],.025);
      sphere(root,mats.glow,[s*.4,1.51,.315],[.025,.09,.018]);
    }
    const belt=new THREE.Mesh(new THREE.TorusGeometry(.34,.025,8,48),mats.glow);belt.position.set(0,.94,0);belt.rotation.x=Math.PI/2;root.add(belt);
    // Display plinth and ground
    const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.8,.88,.18,64),mats.dark);plinth.position.y=-.04;plinth.castShadow=true;plinth.receiveShadow=true;scene.add(plinth);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.79,.018,8,80),mats.glow);ring.rotation.x=Math.PI/2;ring.position.y=.055;scene.add(ring);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.MeshStandardMaterial({color:'#090d18',roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.14;floor.receiveShadow=true;scene.add(floor);
    sceneRef.current={root,mats,renderer,scene,camera,plinth,ring};
    let dragging=false,lastX=0,lastY=0,vel=0,frame=0;
    const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId)};
    const move=e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;root.rotation.y+=dx*.012;root.rotation.x=Math.max(-.35,Math.min(.35,root.rotation.x+dy*.006));vel=dx*.0008;lastX=e.clientX;lastY=e.clientY};
    const up=()=>{dragging=false};
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
    const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
    const ro=new ResizeObserver(resize);ro.observe(host);resize();
    const tick=()=>{frame=requestAnimationFrame(tick);if(!dragging){if(autoRef.current)root.rotation.y+=.004;else root.rotation.y+=vel;vel*=.94}renderer.render(scene,camera)};
    tick();
    return()=>{cancelAnimationFrame(frame);ro.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);renderer.dispose();host.removeChild(renderer.domElement);scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})};
  },[]);
  const autoRef=useRef(auto);useEffect(()=>{autoRef.current=auto},[auto]);
  useEffect(()=>{const x=sceneRef.current;if(!x)return;const sets={chrome:{metal:'#c6d3e6',dark:'#202b40',glow:'#67e6db'},neon:{metal:'#9d8aff',dark:'#201a42',glow:'#66f2df'},gold:{metal:'#f4c879',dark:'#49331d',glow:'#fff0b0'}};const c=sets[finish];x.mats.metal.color.set(c.metal);x.mats.dark.color.set(c.dark);x.mats.glow.color.set(c.glow);x.mats.glow.emissive.set(c.glow)},[finish]);
  return <section className="figurine-section">
    <div className="figurine-heading"><div><div className="section-kicker">VRAI RENDU 3D / OBJET DE COLLECTION</div><h2>La pièce maîtresse.<br/><span>En trois dimensions.</span></h2><p>Un personnage sculpté en volumes, éclairé en temps réel. Attrape-le et fais-le pivoter librement.</p></div><span className="figurine-index">FIG. 001 — WEBGL</span></div>
    <div className="figurine-layout">
      <div className="figurine-stage real-3d-stage"><div className="real-3d-canvas" ref={mount}/><div className="fig-stage-label"><span>GLISSER POUR ORIENTER</span><span>RENDU TEMPS RÉEL</span></div></div>
      <div className="figurine-controls">
        <div className="console-label">01 / MATÉRIAUX</div>
        <div className="fig-finishes">{[['chrome','CHROME'],['neon','NÉON'],['gold','OR BROSSÉ']].map(([id,label])=><button key={id} className={finish===id?'active':''} onClick={()=>setFinish(id)}><i className={'finish-'+id}/><span>{label}</span></button>)}</div>
        <div className="fig-control-rule"/>
        <div className="console-label">02 / ROTATION</div>
        <button className="fig-spin-toggle" onClick={()=>setAuto(v=>!v)}><span className={auto?'fig-pause':'fig-play'}>{auto?'Ⅱ':'▶'}</span>{auto?'Pause automatique':'Reprendre la rotation'}</button>
        <p className="fig-note">Fais glisser ton doigt sur la figurine pour l’observer sous tous les angles. Le rendu utilise une vraie scène 3D avec éclairage et matériaux.</p>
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
