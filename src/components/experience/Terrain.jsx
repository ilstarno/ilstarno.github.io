import React,{useMemo,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {OrbitControls,Html,Line} from '@react-three/drei';
import {PlaneGeometry} from 'three';
import config from '../../../content/experience.json';

const settings=config.landscape;
function height(x,z){
  const f=settings.frequency;
  return settings.relief*(.45+.22*Math.sin(x*f+settings.seed)*Math.cos(z*f)+.18*Math.cos((x+z)*f*1.7)+.1*Math.sin(z*f*3));
}
function Landscape({selected,onSelect}){
  const geometry=useMemo(()=>{
    const g=new PlaneGeometry(settings.size,settings.size,settings.resolution,settings.resolution);
    g.rotateX(-Math.PI/2);
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++)a.setY(i,height(a.getX(i),a.getZ(i)));
    g.computeVertexNormals();
    return g;
  },[]);
  const route=useMemo(()=>settings.points.flatMap((p,i)=>{
    const q=settings.points[i+1];
    if(!q)return [[p.x,height(p.x,p.z)+.035,p.z]];
    return Array.from({length:24},(_,j)=>{
      const t=j/24,x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;
      return [x,height(x,z)+.035,z];
    });
  }),[]);
  return <group>
    <mesh geometry={geometry}><meshStandardMaterial color={settings.material} roughness={.95} flatShading/></mesh>
    <Line points={route} color={settings.route} lineWidth={2}/>
    {settings.points.map((p,i)=><group key={p.href} position={[p.x,height(p.x,p.z),p.z]}>
      <mesh position={[0,.12,0]} onClick={e=>{e.stopPropagation();onSelect(i);}}>
        <sphereGeometry args={[.13,16,12]}/><meshStandardMaterial color={settings.route} emissive={settings.route} emissiveIntensity={selected===i?.7:.12}/>
      </mesh>
      <Html position={[0,.3,0]} center><button className="terrain-pin" aria-pressed={selected===i} onClick={()=>onSelect(i)}>{p.name}</button></Html>
    </group>)}
  </group>;
}
export default function Terrain({selected,onSelect}){
 return <Canvas camera={settings.camera} dpr={config.scene.pixelRatio} fallback={null}>
   <ambientLight intensity={1.3}/><directionalLight position={[4,8,2]} intensity={2.6}/>
   <Landscape selected={selected} onSelect={onSelect}/>
   <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={.35} maxPolarAngle={1.2}/>
 </Canvas>;
}
