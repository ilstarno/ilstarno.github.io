import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import config from '../../../content/experience.json';
import { buildScene, layerTarget } from './sceneModel.js';

const model = buildScene(config);

function Layer({ layer, register, onSelect }) {
  const g = model.geometry;
  const target = layerTarget(model, 0, layer);
  return (
    <group ref={register} position={[target.x,target.y,0]}>
      <mesh onClick={event=>{event.stopPropagation();if(event.delta<5)onSelect(layer.index);}}>
        <cylinderGeometry args={[g.radius,g.radius,g.height,g.sides]} />
        <meshStandardMaterial color={target.color} {...{metalness:model.surface.metalness,roughness:model.surface.roughness}} />
      </mesh>
      <mesh position={[0,g.capOffset,0]}>
        <cylinderGeometry args={[g.capRadius,g.capRadius,g.capHeight,g.sides]} />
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

export default function Monolith(){
  const chapter=useRef(0);
  const drag=useRef({yaw:0,pitch:0,pointer:null,x:0,y:0});
  const select=index=>{const target=document.querySelector('[data-chapter="'+Math.min(index+1,config.chapters.length)+'"]');target?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});};
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduced(media.matches);
    change();
    media.addEventListener('change',change);
    const update=()=>{
      const center=window.innerHeight*model.motion.viewportFocus;
      let nearest=Infinity;
      document.querySelectorAll('[data-chapter]').forEach(element=>{
        const bounds=element.getBoundingClientRect();
        const distance=Math.abs(bounds.top+bounds.height/2-center);
        if(distance<nearest){nearest=distance;chapter.current=Number(element.dataset.chapter);}
      });
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{
      media.removeEventListener('change',change);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[]);
  return <div style={{width:'100%',height:'100%',touchAction:'pan-y'}} onPointerDown={event=>{const d=drag.current;d.pointer=event.pointerId;d.x=event.clientX;d.y=event.clientY;}} onPointerMove={event=>{const d=drag.current;if(d.pointer!==event.pointerId)return;d.yaw+=(event.clientX-d.x)*model.motion.pointerSensitivity;if(event.pointerType==='mouse')d.pitch=MathUtils.clamp(d.pitch+(event.clientY-d.y)*model.motion.pointerSensitivity,-model.motion.pitchLimit,model.motion.pitchLimit);d.x=event.clientX;d.y=event.clientY;}} onPointerUp={()=>{drag.current.pointer=null;}} onPointerCancel={()=>{drag.current.pointer=null;}} onPointerLeave={()=>{drag.current.pointer=null;}}><Canvas camera={model.camera} dpr={model.pixelRatio} fallback={null} gl={{alpha:true,antialias:true}}>
    <ambientLight intensity={model.lighting.ambient}/>
    <directionalLight {...model.lighting.key}/>
    <directionalLight {...model.lighting.fill}/>
    <Assembly chapter={chapter} reduced={reduced} drag={drag} onSelect={select}/>
  </Canvas></div>;
}
