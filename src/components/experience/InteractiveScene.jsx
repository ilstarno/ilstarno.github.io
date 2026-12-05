import React,{useRef,useEffect,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {RoundedBox,OrbitControls,Text} from '@react-three/drei';
import gsap from 'gsap';
import config from '../../../content/experience.json';

function Module({item,index,count,active,onSelect,reduced}){
  const ref=useRef(null);
  const geometry=config.scene.module;
  const angle=index*Math.PI*2/count;
  useEffect(()=>{
    if(!ref.current)return;
    const selected=active===index+1;
    const radius=geometry.radius+(selected?geometry.spread:0);
    const tween=gsap.to(ref.current.position,{x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,y:selected?geometry.depth:0,duration:reduced?0:config.scene.motion.duration,ease:'power3.inOut'});
    return ()=>tween.kill();
  },[active,angle,geometry,index,reduced]);
  return <group ref={ref} rotation={[0,-angle,0]}>
    <RoundedBox args={[geometry.depth,geometry.thickness,geometry.depth]} radius={geometry.corner} smoothness={4}
      onClick={event=>{event.stopPropagation();if(event.delta<5)onSelect(index+1);}}>
      <meshStandardMaterial color={active===index+1?config.material.accent:config.material.body} roughness={config.scene.surface.roughness} metalness={config.scene.surface.metalness}/>
    </RoundedBox>
    <Text position={[0,geometry.thickness/2+.012,0]} rotation={[-Math.PI/2,0,0]} fontSize={.09} maxWidth={geometry.depth*.85} color={config.material.edge} anchorX="center" anchorY="middle">{item.name}</Text>
  </group>;
}

function Assembly({active,onSelect,reduced}){
  const root=useRef(null);
  useFrame((_,delta)=>{if(root.current&&!reduced&&active===0)root.current.rotation.y+=delta*config.scene.motion.idleFrequency*.15;});
  return <group ref={root}>{config.chapters.map((item,index)=><Module key={item.href} {...{item,index,active,onSelect,reduced}} count={config.chapters.length}/>)}</group>;
}

export default function InteractiveScene({active,onSelect,reduced}){
  return <Canvas camera={config.scene.camera} dpr={config.scene.pixelRatio} fallback={null}>
    <ambientLight intensity={config.scene.lighting.ambient}/>
    <directionalLight {...config.scene.lighting.key}/>
    <directionalLight {...config.scene.lighting.fill}/>
    <Assembly {...{active,onSelect,reduced}}/>
    <OrbitControls enablePan={false} enableZoom={false} enableDamping={!reduced}/>
  </Canvas>;
}
