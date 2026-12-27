import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './style.css';

function App() {
  const mount = useRef(null);
  const keys = useRef({});
  const [hud, setHud] = useState({cash:12540, wanted:2, mission:0, speed:0});
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = mount.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f24);
    scene.fog = new THREE.Fog(0x090f24, 48, 210);

    const camera = new THREE.PerspectiveCamera(58, el.clientWidth / el.clientHeight, 0.1, 500);
    const renderer = new THREE.WebGLRenderer({ antialias:true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x8ebcff, 0x17112a, 1.25));
    const moon = new THREE.DirectionalLight(0xbfd4ff, 2.2); moon.position.set(-30,70,20); moon.castShadow=true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);

    const roadMat = new THREE.MeshStandardMaterial({color:0x171a24, roughness:.75});
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260), roadMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

    // grid roads
    for(let i=-120;i<=120;i+=28) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(260,.4), new THREE.MeshBasicMaterial({color:0x667080})); road.rotation.x=-Math.PI/2; road.position.set(0,.012,i); scene.add(road);
      const road2 = road.clone(); road2.rotation.z=Math.PI/2; road2.position.set(i,.013,0); scene.add(road2);
    }

    // buildings in blocks
    const buildingMat = new THREE.MeshStandardMaterial({color:0x262d42, roughness:.7});
    for(let gx=-112;gx<=112;gx+=28) for(let gz=-112;gz<=112;gz+=28) {
      if(Math.abs(gx)<42 && Math.abs(gz)<42) continue;
      const w=15+(Math.random()*4); const d=15+(Math.random()*4); const h=12+Math.random()*28;
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMat); b.position.set(gx+(Math.random()*5-2.5),h/2,gz+(Math.random()*5-2.5)); b.castShadow=true; b.receiveShadow=true; scene.add(b);
      // window bands
      if(h>18) for(let y=4;y<h-2;y+=4) {
        const band=new THREE.Mesh(new THREE.BoxGeometry(w+.1,.15,d+.1),new THREE.MeshBasicMaterial({color:Math.random()>.5?0xf7b84b:0x58b8ca})); band.position.set(b.position.x,y,b.position.z); scene.add(band);
      }
    }

    // neon landmark
    const tower=new THREE.Mesh(new THREE.CylinderGeometry(6,8,38,6),new THREE.MeshStandardMaterial({color:0x20243b,emissive:0x0b1838,emissiveIntensity:.8})); tower.position.set(0,19,85); tower.castShadow=true; scene.add(tower);
    const sign=new THREE.Mesh(new THREE.BoxGeometry(16,2.5,.25),new THREE.MeshBasicMaterial({color:0xff3b78})); sign.position.set(-8,23,78); scene.add(sign);

    // street lanterns
    const lanternPositions=[];
    for(let n=-112;n<=112;n+=28) { lanternPositions.push([n,14],[n,-14],[14,n],[-14,n]); }
    lanternPositions.forEach(([x,z])=>{ const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,3,8),new THREE.MeshStandardMaterial({color:0x1a1a22})); pole.position.set(x,1.5,z); scene.add(pole); const bulb=new THREE.PointLight(0xffa864,2,18); bulb.position.set(x,3,z); scene.add(bulb); const glow=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:0xffd09a})); glow.position.copy(bulb.position); scene.add(glow); });

    // player car
    const car=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.1,0.65,4.2),new THREE.MeshStandardMaterial({color:0xe9b82d,metalness:.45,roughness:.25})); body.position.y=.75; body.castShadow=true; car.add(body);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.65,2.1),new THREE.MeshStandardMaterial({color:0x1b2638,metalness:.6,roughness:.2})); cabin.position.set(0,1.3,-.2); cabin.castShadow=true; car.add(cabin);
    const wheels=[];
    [[-1,.43,-1.35],[1,.43,-1.35],[-1,.43,1.35],[1,.43,1.35]].forEach(p=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,12),new THREE.MeshStandardMaterial({color:0x090909}));w.rotation.z=Math.PI/2;w.position.set(...p);car.add(w);wheels.push(w)});
    car.position.set(0,.05,-15); car.rotation.y=Math.PI; scene.add(car);

    // traffic
    const traffic=[];
    for(let i=0;i<12;i++){
      const g=new THREE.Group(); const c=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,3.5),new THREE.MeshStandardMaterial({color:[0x2978c8,0xc83b50,0xeeeeee,0x45a66b][i%4],metalness:.3})); c.position.y=.65; c.castShadow=true; g.add(c); g.position.set((i%3-1)*28,0,-100+(i*23)%230); g.rotation.y=i%2?0:Math.PI; scene.add(g); traffic.push(g);
    }

    // mission marker
    const marker=new THREE.Mesh(new THREE.CylinderGeometry(2.8,2.8,.18,24),new THREE.MeshBasicMaterial({color:0xffd447,transparent:true,opacity:.8})); marker.position.set(28,.12,-28); scene.add(marker);

    let speed=0, heading=0, frame=0, cash=12540, mission=0;
    const down=e=>keys.current[e.code]=true, up=e=>keys.current[e.code]=false;
    addEventListener('keydown',down); addEventListener('keyup',up);

    let touch={left:false,right:false,up:false,down:false};
    window._setTouch=(k,v)=>{touch[k]=v};

    const animate=()=>{
      frame=requestAnimationFrame(animate); if(!started) {started && null}
      const forward=keys.current.KeyW||keys.current.ArrowUp||touch.up;
      const back=keys.current.KeyS||keys.current.ArrowDown||touch.down;
      const left=keys.current.KeyA||keys.current.ArrowLeft||touch.left;
      const right=keys.current.KeyD||keys.current.ArrowRight||touch.right;
      if(forward) speed=Math.min(speed+.018,.38); else if(back) speed=Math.max(speed-.025,-.18); else speed*=.985;
      if(left) heading+=.035*(speed<-.02?-1:1); if(right) heading-=.035*(speed<-.02?-1:1);
      car.rotation.y=heading+Math.PI;
      car.position.x+=Math.sin(heading)*speed;
      car.position.z+=Math.cos(heading)*speed;
      car.position.x=Math.max(-125,Math.min(125,car.position.x)); car.position.z=Math.max(-125,Math.min(125,car.position.z));
      traffic.forEach((g,i)=>{g.position.z+=i%2?.10:-.10;if(g.position.z>125)g.position.z=-125;if(g.position.z<-125)g.position.z=125});
      marker.rotation.z+=.02;
      const target=new THREE.Vector3(car.position.x-Math.sin(heading)*9,5.8,car.position.z-Math.cos(heading)*9);
      camera.position.lerp(target,.075); camera.lookAt(car.position.x,1.2,car.position.z);
      renderer.render(scene,camera);
      if(frame%18===0) {
        const dist=car.position.distanceTo(marker.position);
        if(dist<4 && mission===0){mission=1;cash+=2500; marker.position.set(-70,.12,70)}
        setHud({cash,wanted:dist<20?3:2,mission,speed:Math.round(Math.abs(speed)*220)});
      }
    }; animate();

    const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)};
    addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('keydown',down);removeEventListener('keyup',up);el.removeChild(renderer.domElement);renderer.dispose()}
  },[]);

  const touch=(k,v)=>e=>{e.preventPreventDefault?.(); window._setTouch?.(k,v)};
  return <>
    <div ref={mount} className="game" />
    {!started && <div className="start"><div className="badge">NIGHT RUN</div><h1>GTA<span>CHINA</span></h1><p>NEON CITY / NORTH DISTRICT</p><button onClick={()=>setStarted(true)}>START ENGINE</button></div>}
    <div className="hud">
      <div className="top-left"><div className="logo">GTA <b>CHINA</b></div><div className="mission"><small>ACTIVE JOB</small><strong>{hud.mission?'收货完成 · 去安全屋':'押送到黄区'}</strong></div></div>
      <div className="top-right"><div className="wanted">{'★'.repeat(hud.wanted)}<i>{'★'.repeat(5-hud.wanted)}</i></div><div className="cash">¥ {hud.cash.toLocaleString()}</div></div>
      <div className="minimap"><div className="map-grid"><div className="player-arrow">▲</div><div className="map-target"/></div></div>
      <div className="speed"><strong>{hud.speed}</strong><small>KM/H</small></div>
      <div className="controls"><button onPointerDown={touch('left',true)} onPointerUp={touch('left',false)} onPointerLeave={touch('left',false)}>‹</button><button onPointerDown={touch('right',true)} onPointerUp={touch('right',false)} onPointerLeave={touch('right',false)}>›</button></div>
      <div className="pedals"><button className="brake" onPointerDown={touch('down',true)} onPointerUp={touch('down',false)}>BRAKE</button><button className="gas" onPointerDown={touch('up',true)} onPointerUp={touch('up',false)}>GO</button></div>
    </div>
  </>
}
createRoot(document.getElementById('root')).render(<App/>);
