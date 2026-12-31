import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

function makePbrMaterial(color, roughness, metalness, emissive = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const v = Math.random() * 255;
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (Math.random() * .055) + ')';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = roughCanvas.height = 128;
  const rc = roughCanvas.getContext('2d');
  rc.fillStyle = '#b8b8b8'; rc.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) { rc.fillStyle = 'rgba(30,30,30,.12)'; rc.fillRect(Math.random()*128,Math.random()*128,2,2); }
  const roughMap = new THREE.CanvasTexture(roughCanvas);
  return new THREE.MeshStandardMaterial({ color: '#ffffff', map, roughness, roughnessMap: roughMap, metalness, emissive: emissive ? new THREE.Color(emissive) : new THREE.Color('#000000'), emissiveIntensity: emissive ? 1.8 : 0 });
}

function buildRiggedTorso(material, root) {
  const geometry = new THREE.CylinderGeometry(.36, .43, .82, 32, 18, false);
  geometry.translate(0, 1.48, 0);
  const pos = geometry.attributes.position;
  const skin = [], weights = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y - 1.28) / .42, 0, 1);
    skin.push(0, 1);
    weights.push(1 - t, t);
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin, 2));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 2));
  const bones = [];
  const hips = new THREE.Bone(); hips.name = 'hips'; hips.position.set(0, 1.12, 0);
  const spine = new THREE.Bone(); spine.name = 'spine'; spine.position.set(0, .2, 0); hips.add(spine);
  const chest = new THREE.Bone(); chest.name = 'chest'; chest.position.set(0, .28, 0); spine.add(chest);
  const neck = new THREE.Bone(); neck.name = 'neck'; neck.position.set(0, .38, 0); chest.add(neck);
  const head = new THREE.Bone(); head.name = 'head'; head.position.set(0, .13, 0); neck.add(head);
  bones.push(hips, spine, chest, neck, head);
  const shoulderBones = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Bone(); shoulder.name = side < 0 ? 'arm.L' : 'arm.R'; shoulder.position.set(side * .38, .28, 0); chest.add(shoulder);
    const elbow = new THREE.Bone(); elbow.name = side < 0 ? 'forearm.L' : 'forearm.R'; elbow.position.set(side * .2, -.35, 0); shoulder.add(elbow);
    const hand = new THREE.Bone(); hand.name = side < 0 ? 'hand.L' : 'hand.R'; hand.position.set(side * .03, -.27, .02); elbow.add(hand);
    shoulderBones.push(shoulder, elbow, hand); bones.push(shoulder, elbow, hand);
    const thigh = new THREE.Bone(); thigh.name = side < 0 ? 'thigh.L' : 'thigh.R'; thigh.position.set(side * .19, -.2, 0); hips.add(thigh);
    const shin = new THREE.Bone(); shin.name = side < 0 ? 'shin.L' : 'shin.R'; shin.position.set(0, -.52, 0); thigh.add(shin);
    bones.push(thigh, shin);
  }
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.add(hips);
  root.add(mesh);
  // Ensure every bone has a valid world matrix before calculating bind inverses.
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);
  mesh.normalizeSkinWeights();
  return { bones, hips, spine, chest, neck, head, shoulderBones };
}

function makeCloth(root, material) {
  const cols = 15, rows = 17, width = .78, height = .82;
  const positions = new Float32Array((cols + 1) * (rows + 1) * 3);
  const previous = positions.slice(), indices = [];
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
    const i = (y * (cols + 1) + x) * 3;
    positions[i] = (x / cols - .5) * width;
    positions[i + 1] = 1.82 - y / rows * height;
    positions[i + 2] = .265 + Math.sin(x / cols * Math.PI) * .035;
    if (x < cols && y < rows) { const a=y*(cols+1)+x,b=a+1,c=a+cols+1,d=c+1; indices.push(a,c,b,b,c,d); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(indices);
  const cloth = new THREE.Mesh(geo, material); cloth.castShadow = true; cloth.receiveShadow = true; root.add(cloth);
  const pins = [];
  for (let x = 0; x <= cols; x++) pins.push(x);
  return { cloth, positions, previous, pins, cols, rows, width, height };
}

export default function Figurine3D() {
  const mount = useRef(null), sceneRef = useRef(null);
  const [finish, setFinish] = useState('chrome'), [auto, setAuto] = useState(true), [quality, setQuality] = useState('balanced');
  const autoRef = useRef(auto);
  useEffect(() => { autoRef.current = auto; }, [auto]);
  useEffect(() => {
    const host = mount.current; if (!host) return;
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#090d18');
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 100); camera.position.set(0, 2.08, 7.7);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'performance' ? 1.25 : 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = quality !== 'performance'; renderer.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xb9d8ff, 0x182033, 1.8));
    const key = new THREE.DirectionalLight(0xfff0df, 3.3); key.position.set(4, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
    const rim = new THREE.PointLight(0x62e8dc, 34, 9); rim.position.set(-3, 2.8, -2); scene.add(rim);
    const pink = new THREE.PointLight(0x9b7aff, 20, 8); pink.position.set(3, 1, -2); scene.add(pink);
    const root = new THREE.Group(); scene.add(root);
    const mats = {
      metal: makePbrMaterial('#c6d3e6', .2, .86), dark: makePbrMaterial('#202b40', .3, .62),
      glow: makePbrMaterial('#67e6db', .22, .42, '#27dcca'), skin: makePbrMaterial('#c58b72', .78, 0),
      hair: makePbrMaterial('#171311', .88, 0), cloth: makePbrMaterial('#171d2a', .94, 0),
      black: makePbrMaterial('#101827', .55, .18), beard: makePbrMaterial('#211a18', .96, 0)
    };
    const sphere = (parent, mat, p, s, geo) => { const m = new THREE.Mesh(geo || new THREE.SphereGeometry(1, 28, 20), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const capsule = (parent, mat, p, r, len) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 7, 14), mat); m.position.set(...p); m.castShadow = true; parent.add(m); return m; };
    const torsoRig = buildRiggedTorso(mats.cloth, root);
    // Hood, neck and face are grouped to the head bone for natural head motion.
    const headGroup = new THREE.Group(); headGroup.position.set(0, 0, 0); torsoRig.head.add(headGroup);
    sphere(headGroup,mats.skin,[0,.17,.005],[.39,.49,.34]);
    sphere(headGroup,mats.hair,[0,.52,-.015],[.405,.245,.36]); sphere(headGroup,mats.hair,[0,.63,-.015],[.34,.18,.32]);
    for(let i=0;i<13;i++){const x=-.34+(i%7)*.113,y=.55+Math.sin(i*1.7)*.075;sphere(headGroup,mats.hair,[x,y,.015],[.085,.11,.09]);}
    for(const side of [-1,1]){
      sphere(headGroup,mats.skin,[side*.385,.17,0],[.075,.13,.085]);
      capsule(headGroup,mats.hair,[side*.145,.265,.315],.027,.17).rotation.z=side*-.12;
      sphere(headGroup,mats.skin,[side*.145,.175,.315],[.086,.059,.045]);
      sphere(headGroup,mats.metal,[side*.145,.182,.35],[.061,.034,.023]);
      sphere(headGroup,mats.glow,[side*.145,.182,.369],[.022,.025,.012]);
      sphere(headGroup,mats.black,[side*.145,.182,.379],[.011,.016,.008]);
      sphere(headGroup,mats.beard,[side*.13,.02,.325],[.14,.085,.075]);
      sphere(headGroup,mats.beard,[side*.18,-.15,.27],[.15,.16,.13]);
      sphere(headGroup,mats.beard,[side*.22,-.11,.29],[.14,.18,.12]);
    }
    sphere(headGroup,mats.skin,[0,.145,.345],[.052,.105,.072]);
    sphere(headGroup,mats.skin,[0,.105,.397],[.047,.048,.045]);
    sphere(headGroup,mats.beard,[0,-.12,.16],[.355,.285,.255]);
    sphere(headGroup,mats.beard,[0,-.23,.22],[.245,.15,.19]);
    sphere(headGroup,mats.beard,[0,-.02,.326],[.105,.035,.035]);
    // Articulated arms, forearms and hands follow the rig's shoulder chain.
    const armMats = [mats.cloth,mats.skin];
    for (const side of [-1,1]) {
      const shoulder=torsoRig.bones.find(b=>b.name===(side<0?'arm.L':'arm.R'));
      const elbow=torsoRig.bones.find(b=>b.name===(side<0?'forearm.L':'forearm.R'));
      const hand=torsoRig.bones.find(b=>b.name===(side<0?'hand.L':'hand.R'));
      capsule(shoulder,mats.cloth,[side*.09,-.16,0],.135,.32);
      capsule(elbow,mats.cloth,[0,-.15,0],.105,.29);
      sphere(hand,mats.skin,[0,-.07,.015],[.12,.13,.075]);
      for(let i=0;i<4;i++) sphere(hand,mats.skin,[-.07+i*.047,-.12,.07],[.026,.045,.023]);
      capsule(hand,mats.skin,[.085,-.055,.075],.03,.09).rotation.z=-.8;
      const thigh=torsoRig.bones.find(b=>b.name===(side<0?'thigh.L':'thigh.R'));
      const shin=torsoRig.bones.find(b=>b.name===(side<0?'shin.L':'shin.R'));
      capsule(thigh,mats.black,[0,-.25,0],.17,.43);
      capsule(shin,mats.black,[0,-.25,0],.16,.43);
      const shoe=sphere(root,mats.dark,[side*.19,.08,.12],[.18,.11,.27]);
      shoe.rotation.y=side*.08;
    }
    // Hood shell, stitched details and chest emblem.
    sphere(root,mats.cloth,[0,1.85,-.255],[.36,.34,.22]);
    const hoodTrim=new THREE.Mesh(new THREE.TorusGeometry(.255,.018,8,48,Math.PI),mats.metal); hoodTrim.position.set(0,1.86,-.425); hoodTrim.rotation.x=Math.PI/2; root.add(hoodTrim);
    const emblem=sphere(root,mats.glow,[0,1.53,.29],[.075,.075,.025]); emblem.material.emissiveMap=emblem.material.map;
    const cloth = makeCloth(root, mats.cloth);
    const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.8,.88,.18,64),mats.dark); plinth.position.y=-.04; plinth.castShadow=true; scene.add(plinth);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.79,.018,8,80),mats.glow); ring.rotation.x=Math.PI/2; ring.position.y=.055; scene.add(ring);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.MeshStandardMaterial({color:'#090d18',roughness:.9})); floor.rotation.x=-Math.PI/2; floor.position.y=-.14; scene.add(floor);
    // Layered volumetric-looking fog: animated density field in a transparent shader volume.
    const fogGeo=new THREE.PlaneGeometry(10,4);
    const fogMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv; uniform float uTime; void main(){float n=sin(vUv.x*8.0+uTime*.18)*cos(vUv.y*5.0-uTime*.12);float d=smoothstep(.05,.9,vUv.y)*(.08+.10*n);vec3 c=mix(vec3(.12,.24,.38),vec3(.20,.12,.38),vUv.x);gl_FragColor=vec4(c,d);}'});
    const fog=new THREE.Mesh(fogGeo,fogMat); fog.position.set(0,1.2,-2.2); scene.add(fog);
    const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene,camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(512,512), quality==='ultra'?.85:.48, .65, .78); composer.addPass(bloom);
    sceneRef.current={root,mats,renderer,scene,camera,composer,plinth,ring,torsoRig,cloth,fogMat};
    let dragging=false,lastX=0,lastY=0,vel=0,frame=0,last=0;
    const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);};
    const move=e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;root.rotation.y+=dx*.012;root.rotation.x=THREE.MathUtils.clamp(root.rotation.x+dy*.006,-.35,.35);vel=dx*.0008;lastX=e.clientX;lastY=e.clientY;};
    const up=()=>{dragging=false;};
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
    const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);composer.setSize(w,h);};
    const ro=new ResizeObserver(resize);ro.observe(host);resize();
    const tick=t=>{frame=requestAnimationFrame(tick);const dt=Math.min((t-last)/1000||.016,.04);last=t;
      if(!dragging){if(autoRef.current)root.rotation.y+=.004;else root.rotation.y+=vel;vel*=.94;}
      const rig=torsoRig;const wave=Math.sin(t*.0012);
      rig.spine.rotation.z=wave*.025;rig.chest.rotation.z=Math.sin(t*.0015)*.018;rig.head.rotation.y=Math.sin(t*.0008)*.045;
      rig.shoulderBones[0].rotation.z=.035+Math.sin(t*.0017)*.025;rig.shoulderBones[3].rotation.z=-.035-Math.sin(t*.0017)*.025;
      // Verlet cloth: pinned neckline, gravity, damped inertia and neighbour constraints.
      const p=cloth.positions,prev=cloth.previous,cols=cloth.cols,rows=cloth.rows;
      for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const idx=(y*(cols+1)+x)*3;if(y===0){p[idx]=(x/cols-.5)*cloth.width;p[idx+1]=1.82;p[idx+2]=.31;continue;}const ox=p[idx],oy=p[idx+1],oz=p[idx+2];const vx=(ox-prev[idx])*.975,vy=(oy-prev[idx+1])*.975,vz=(oz-prev[idx+2])*.975;prev[idx]=ox;prev[idx+1]=oy;prev[idx+2]=oz;p[idx]+=vx+Math.sin(t*.0015+x*.5+y*.2)*.0008;p[idx+1]+=vy-.0009;p[idx+2]+=vz+Math.cos(t*.001+y*.3)*.0007;}
      for(let pass=0;pass<2;pass++)for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const i=(y*(cols+1)+x)*3;for(const [nx,ny] of [[x+1,y],[x,y+1]]){if(nx>cols||ny>rows)continue;const j=(ny*(cols+1)+nx)*3,dx=p[j]-p[i],dy=p[j+1]-p[i+1],dz=p[j+2]-p[i+2],dist=Math.hypot(dx,dy,dz)||1,target=ny===y?cloth.width/cols:cloth.height/rows,diff=(dist-target)/dist*.5;if(y!==0){p[i]+=dx*diff;p[i+1]+=dy*diff;p[i+2]+=dz*diff;}if(ny!==0){p[j]-=dx*diff;p[j+1]-=dy*diff;p[j+2]-=dz*diff;}}}
      cloth.cloth.geometry.attributes.position.needsUpdate=true;cloth.cloth.geometry.computeVertexNormals();
      fogMat.uniforms.uTime.value=t*.001;
      // Keep the rig hierarchy and all bone world matrices current before rendering.
      root.updateMatrixWorld(true);
      composer.render();
    }; tick(0);
    return()=>{cancelAnimationFrame(frame);ro.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{Object.values(m).forEach(v=>{if(v&&v.isTexture)v.dispose();});m.dispose();});}});composer.dispose();renderer.dispose();if(renderer.domElement.parentNode===host)host.removeChild(renderer.domElement);sceneRef.current=null;};
  },[quality]);
  useEffect(()=>{const x=sceneRef.current;if(!x)return;const sets={chrome:{metal:'#c6d3e6',dark:'#202b40',glow:'#67e6db'},neon:{metal:'#9d8aff',dark:'#201a42',glow:'#66f2df'},gold:{metal:'#f4c879',dark:'#49331d',glow:'#fff0b0'}};const c=sets[finish];x.mats.metal.color.set(c.metal);x.mats.dark.color.set(c.dark);x.mats.glow.color.set(c.glow);x.mats.glow.emissive.set(c.glow);},[finish]);
  return <section className="figurine-section">
    <div className="figurine-heading"><div><div className="section-kicker">VRAI RENDU 3D / PERSONNAGE RIGGÉ</div><h2>La pièce maîtresse.<br/><span>En trois dimensions.</span></h2><p>Un personnage articulé, une matière vivante et un éclairage de studio. Attrape-le et fais-le pivoter librement.</p></div><span className="figurine-index">FIG. 001 — WEBGL</span></div>
    <div className="figurine-layout"><div className="figurine-stage real-3d-stage"><div className="real-3d-canvas" ref={mount}/><div className="fig-stage-label"><span>GLISSER POUR ORIENTER</span><span>RIG · CLOTH · PBR · BLOOM</span></div></div>
      <div className="figurine-controls"><div className="console-label">01 / FINITION PBR</div>
        <div className="fig-finishes">{[['chrome','CHROME'],['neon','NÉON'],['gold','OR BROSSÉ']].map(([id,label])=><button key={id} className={finish===id?'active':''} onClick={()=>setFinish(id)}><i className={'finish-'+id}/><span>{label}</span></button>)}</div>
        <div className="fig-control-rule"/><div className="console-label">02 / QUALITÉ DE RENDU</div>
        <div className="fig-finishes">{[['performance','PERF'],['balanced','ÉQUILIBRÉ'],['ultra','ULTRA']].map(([id,label])=><button key={id} className={quality===id?'active':''} onClick={()=>setQuality(id)}><span>{label}</span></button>)}</div>
        <div className="fig-control-rule"/><div className="console-label">03 / ROTATION</div>
        <button className="fig-spin-toggle" onClick={()=>setAuto(v=>!v)}><span className={auto?'fig-pause':'fig-play'}>{auto?'Ⅱ':'▶'}</span>{auto?'Pause automatique':'Reprendre la rotation'}</button>
        <p className="fig-note">Rig articulé, simulation textile Verlet, textures PBR procédurales, émission lumineuse et brouillard animé. Fais glisser pour observer le personnage sous tous les angles.</p>
      </div>
    </div>
  </section>;
}

