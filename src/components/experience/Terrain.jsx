import React,{useMemo,Suspense} from 'react';
import {Canvas} from '@react-three/fiber';
import {OrbitControls,Html,Line,useGLTF} from '@react-three/drei';
import {PlaneGeometry, BufferGeometry, Float32BufferAttribute} from 'three';
import config from '../../../content/experience.json';

const settings=config.landscape;
function height(x,z){
  const f=settings.frequency;
  return settings.relief*(.45+.22*Math.sin(x*f+settings.seed)*Math.cos(z*f)+.18*Math.cos((x+z)*f*1.7)+.1*Math.sin(z*f*3));
}
function Landscape({selected,onSelect}){
  const {scene}=useGLTF(settings.asset.url);
  const route=useMemo(()=>settings.points.flatMap((p,i)=>{
    const q=settings.points[i+1];
    if(!q)return [[p.x,settings.asset.landmarks[i].elevation+.04,p.z]];
    return Array.from({length:settings.routeSamples},(_,j)=>{
      const t=j/settings.routeSamples,x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;
      return [x,settings.asset.landmarks[i].elevation+(settings.asset.landmarks[i+1].elevation-settings.asset.landmarks[i].elevation)*t+.04,z];
    });
  }),[]);
  return <group>
    <primitive object={scene}/>
    <Line points={route} color={settings.route} lineWidth={settings.routeWidth}/>
    {settings.points.map((p,i)=><group key={p.href} position={[p.x,settings.asset.landmarks[i].elevation+.85,p.z]}>
      <mesh position={[0,settings.pin.height,0]} onClick={e=>{e.stopPropagation();onSelect(i);}}>
        <sphereGeometry args={[settings.pin.radius,16,12]}/><meshStandardMaterial color={settings.route} emissive={settings.route} emissiveIntensity={selected===i?.7:.12}/>
      </mesh>
      {selected===i && <Html position={[0,settings.pin.labelHeight,0]} center><button className="terrain-pin" aria-pressed={true} onClick={()=>onSelect(i)}>{p.name}</button></Html>}
    </group>)}
  </group>;
}
export default function Terrain({selected,onSelect}){
 return <Canvas camera={settings.camera} dpr={config.scene.pixelRatio} fallback={null}>
   <ambientLight intensity={settings.lighting.ambient}/><directionalLight {...settings.lighting.key}/><directionalLight {...settings.lighting.fill}/>
   <Suspense fallback={null}><Landscape selected={selected} onSelect={onSelect}/></Suspense>
   <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={.35} maxPolarAngle={1.2}/>
 </Canvas>;
}
