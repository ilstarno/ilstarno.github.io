import React,{useMemo,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {OrbitControls,Html,Line} from '@react-three/drei';
import {PlaneGeometry, BufferGeometry, Float32BufferAttribute} from 'three';
import config from '../../../content/experience.json';

const settings=config.landscape;
function height(x,z){
  const f=settings.frequency;
  return settings.relief*(.45+.22*Math.sin(x*f+settings.seed)*Math.cos(z*f)+.18*Math.cos((x+z)*f*1.7)+.1*Math.sin(z*f*3));
}
function TerrainEdge(){
 const geometry=useMemo(()=>{
   const half=settings.size/2;
   const corners=[[-half,-half],[half,-half],[half,half],[-half,half]];
   const vertices=[];
   corners.forEach((a,i)=>{
     const b=corners[(i+1)%corners.length];
     for(let j=0;j<settings.resolution;j++){
       const t=j/settings.resolution,u=(j+1)/settings.resolution;
       const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
       const X=a[0]+(b[0]-a[0])*u,Z=a[1]+(b[1]-a[1])*u;
       const low=-settings.baseDepth;
       vertices.push(x,height(x,z),z,x,low,z,X,low,Z,x,height(x,z),z,X,low,Z,X,height(X,Z),Z);
     }
   });
   const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.computeVertexNormals();return g;
 },[]);
 return <mesh geometry={geometry}><meshStandardMaterial color={settings.material} roughness={1} side={2}/></mesh>;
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
    return Array.from({length:settings.routeSamples},(_,j)=>{
      const t=j/settings.routeSamples,x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;
      return [x,height(x,z)+.035,z];
    });
  }),[]);
  return <group>
    <mesh geometry={geometry}><meshStandardMaterial color={settings.material} roughness={.95} flatShading/></mesh>
    <TerrainEdge/>
    <Line points={route} color={settings.route} lineWidth={settings.routeWidth}/>
    {settings.points.map((p,i)=><group key={p.href} position={[p.x,height(p.x,p.z),p.z]}>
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
   <Landscape selected={selected} onSelect={onSelect}/>
   <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={.35} maxPolarAngle={1.2}/>
 </Canvas>;
}
