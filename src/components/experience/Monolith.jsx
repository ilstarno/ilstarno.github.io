import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathUtils, Shape, Path } from 'three';
import config from '../../../content/experience.json';
import { buildScene, layerTarget } from './sceneModel.js';

const model = buildScene(config);
function polygon(radius,sides,reverse=false){
  const points=Array.from({length:sides},(_,i)=>{
    const angle=(reverse?-i:i)*Math.PI*2/sides;
    return [Math.cos(angle)*radius,Math.sin(angle)*radius];
  });
  const path=reverse?new Path():new Shape();
  path.moveTo(...points[0]);
  points.slice(1).forEach(point=>path.lineTo(...point));
  path.closePath();
  return path;
}
const frame=polygon(model.geometry.radius,model.geometry.sides);
frame.holes.push(polygon(model.geometry.innerRadius,model.geometry.sides,true));
const extrusion={depth:model.geometry.height,bevelEnabled:true,bevelSize:model.geometry.bevel,bevelThickness:model.geometry.bevel,bevelSegments:model.geometry.segments,steps:1};


function Layer({ layer, register, onSelect }) {
  const g = model.geometry;
  const target = layerTarget(model, 0, layer);
  return (
    <group ref={register} position={[target.x,target.y,0]}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-g.height/2,0]} onClick={event=>{event.stopPropagation();if(event.delta<5)onSelect(layer.index);}}>
        <extrudeGeometry args={[frame,extrusion]} />
        <meshStandardMaterial color={target.color} {...{metalness:model.surface.metalness,roughness:model.surface.roughness}} />
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,g.capOffset,0]}>
        <ringGeometry args={[g.innerRadius,g.capRadius,g.sides]} />
        <meshStandardMaterial color={model.material.edge} roughness={model.surface.capRoughness} />
      </mesh>
      {Array.from({length:g.sides},(_,index)=>{
        const angle=index*Math.PI*2/g.sides;
        return <mesh key={index} position={[g.markerRadius*Math.cos(angle),0,g.markerRadius*Math.sin(angle)]} rotation={[0,-angle,0]}>
          <boxGeometry args={g.markerSize}/><meshStandardMaterial color={model.material.edge}/>
        </mesh>;
      })}
    </group>
  );
}

function Assembly({ chapter, reduced, drag, onSelect }) {
  const root = useRef(null);
  const parts = useRef([]);
  useFrame(({clock},delta)=>{
    if(!root.current)return;
    const state=model.states[chapter.current] ?? model.states[0];
    const blend=reduced?1:1-Math.exp(-delta*model.motion.response);
    const idle=reduced?0:Math.sin(clock.elapsedTime*model.motion.idleFrequency)*model.motion.idleAmplitude;
    root.current.rotation.y=MathUtils.lerp(root.current.rotation.y,state.yaw+idle+drag.current.yaw,blend);
    root.current.rotation.x=MathUtils.lerp(root.current.rotation.x,state.pitch+drag.current.pitch,blend);
    for(const layer of model.layers){
      const part=parts.current[layer.index];
      if(!part)continue;
      const target=layerTarget(model,chapter.current,layer);
      part.position.x=MathUtils.lerp(part.position.x,target.x,blend);
      part.position.y=MathUtils.lerp(part.position.y,target.y,blend);
      part.rotation.y=MathUtils.lerp(part.rotation.y,target.yaw,blend);
      part.rotation.z=MathUtils.lerp(part.rotation.z,target.roll,blend);
      part.children[0].material.color.set(target.color);
    }
  });
  return <group ref={root}>{model.layers.map(layer=><Layer key={layer.index} layer={layer} onSelect={onSelect} register={node=>{parts.current[layer.index]=node;}}/>)}</group>;
}

export default function Monolith({activeChapter=0,onNavigate}){
  const chapter=useRef(0);
  const drag=useRef({yaw:0,pitch:0,pointer:null,x:0,y:0});
  const select=index=>{const target=document.querySelector('[data-chapter="'+Math.min(index+1,config.chapters.length)+'"]');target?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});};
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduced(media.matches);
    change();
    media.addEventListener('change',change);
    return ()=>media.removeEventListener('change',change);
  },[]);
  useEffect(()=>{chapter.current=activeChapter;},[activeChapter]);
  return <div style={{width:'100%',height:'100%'}}><Canvas camera={model.camera} dpr={model.pixelRatio} fallback={null} gl={{alpha:true,antialias:true}}>
    <ambientLight intensity={model.lighting.ambient}/>
    <directionalLight {...model.lighting.key}/>
    <directionalLight {...model.lighting.fill}/>
    <Assembly chapter={chapter} reduced={reduced} drag={drag} onSelect={index=>onNavigate?.(index+1)}/>
    <OrbitControls enablePan={false} enableZoom={true} minDistance={4} maxDistance={12} enableDamping={!reduced} />
  </Canvas></div>;
}
