import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import config from '../../../content/experience.json';

const { scene, material } = config;
const { geometry, motion } = scene;
const count = config.chapters.length + 1;

function Assembly({ chapter, reduced }) {
  const root = useRef(null);
  const parts = useRef([]);
  useFrame(({ clock }, delta) => {
    const blend = reduced ? 1 : 1 - Math.exp(-delta * motion.damping);
    const active = chapter.current;
    const state = scene.states[active] ?? scene.states[0];
    const time = reduced ? 0 : clock.elapsedTime;
    if (!root.current) return;
    root.current.rotation.y = MathUtils.lerp(root.current.rotation.y, motion.initialAngle + active * motion.chapterAngle + Math.sin(time * motion.oscillationSpeed) * motion.oscillationAmplitude, blend);
    root.current.rotation.x = MathUtils.lerp(root.current.rotation.x, motion.initialTilt + active * motion.chapterTilt, blend);
    for (let i = 0; i < count; i++) {
      const part = parts.current[i];
      if (!part) continue;
      const selected = active > 0 && i === active - 1;
      const separation = state.spacing;
      part.position.y = MathUtils.lerp(part.position.y, (i - (count - 1) / 2) * (motion.layerHeight + separation), blend);
      part.position.x = MathUtils.lerp(part.position.x, selected ? (state.offset ?? 0) : 0, blend);
      part.rotation.y = MathUtils.lerp(part.rotation.y, i * (state.twist ?? 0), blend);
      part.rotation.z = MathUtils.lerp(part.rotation.z, (i - (count - 1) / 2) * (state.fan ?? 0), blend);
      part.children[0].material.color.set(selected ? config.material.accent : config.material.body);
    }
  });
  return (
    <group ref={root}>
      {Array.from({length:count}, (_, i) => (
        <group key={i} ref={node => { parts.current[i] = node; }} position={[0,(i-(count-1)/2)*(motion.layerHeight + scene.states[0].spacing),0]}>
          <mesh>
            <cylinderGeometry args={[geometry.radius,geometry.radius,geometry.height,geometry.sides]} />
            <meshStandardMaterial color={config.material.body} metalness={.35} roughness={.48} />
          </mesh>
          <mesh position={[0,geometry.capOffset,0]}>
            <cylinderGeometry args={[geometry.capRadius,geometry.capRadius,geometry.capHeight,geometry.sides]} />
            <meshStandardMaterial color={config.material.edge} roughness={.65} />
          </mesh>
          {Array.from({length:geometry.sides},(_,j) => (
            <mesh key={j} position={[geometry.markerRadius*Math.cos(j*2*Math.PI/geometry.sides),0,geometry.markerRadius*Math.sin(j*2*Math.PI/geometry.sides)]} rotation={[0,-j*2*Math.PI/geometry.sides,0]}>
              <boxGeometry args={geometry.markerSize} />
              <meshStandardMaterial color={config.material.edge} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export default function Monolith() {
  const chapter = useRef(0);
  const [reduced,setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener('change',change);
    const update = () => {
      const center = window.innerHeight * motion.viewportAnchor;
      let nearest = Infinity;
      document.querySelectorAll('[data-chapter]').forEach(element => {
        const bounds = element.getBoundingClientRect();
        const distance = Math.abs(bounds.top + bounds.height/2 - center);
        if(distance < nearest){ nearest=distance; chapter.current=Number(element.dataset.chapter); }
      });
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return () => {
      media.removeEventListener('change',change);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[]);
  return <Canvas camera={scene.camera} dpr={scene.pixelRatio} fallback={null}
    gl={{alpha:true,antialias:true}} frameloop="always">
    <ambientLight intensity={scene.lights.ambient}/>
    <directionalLight {...scene.lights.key}/>
    <directionalLight {...scene.lights.fill}/>
    <Assembly chapter={chapter} reduced={reduced}/>
  </Canvas>;
}
