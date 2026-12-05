import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { MathUtils } from 'three';
import config from '../../../content/experience.json';

function Assembly({ chapter, reduced }) {
  const root = useRef(null);
  const parts = useRef([]);
  useFrame(({ clock }, delta) => {
    const blend = reduced ? 1 : 1 - Math.exp(-delta * 4);
    const active = chapter.current;
    const time = reduced ? 0 : clock.elapsedTime;
    if (!root.current) return;
    root.current.rotation.y = MathUtils.lerp(root.current.rotation.y, .35 + active * .68 + Math.sin(time * .35) * .08, blend);
    root.current.rotation.x = MathUtils.lerp(root.current.rotation.x, -.12 + active * .045, blend);
    for (let i = 0; i < 6; i++) {
      const part = parts.current[i];
      if (!part) continue;
      const selected = active > 0 && i === active - 1;
      const separation = active === 2 ? .48 : active === 3 ? .33 : .12;
      part.position.y = MathUtils.lerp(part.position.y, (i - 2.5) * (.33 + separation), blend);
      part.position.x = MathUtils.lerp(part.position.x, selected ? .72 : 0, blend);
      part.rotation.y = MathUtils.lerp(part.rotation.y, active === 1 ? i * .14 : selected ? .28 : 0, blend);
      part.rotation.z = MathUtils.lerp(part.rotation.z, active === 3 ? (i - 2.5) * .08 : 0, blend);
      part.children[0].material.color.set(selected ? config.material.accent : config.material.body);
    }
  });
  return (
    <group ref={root}>
      {Array.from({length:6}, (_, i) => (
        <group key={i} ref={node => { parts.current[i] = node; }} position={[0,(i-2.5)*.45,0]}>
          <mesh>
            <cylinderGeometry args={[1.12,1.12,.28,6]} />
            <meshStandardMaterial color={config.material.body} metalness={.35} roughness={.48} />
          </mesh>
          <mesh position={[0,.15,0]}>
            <cylinderGeometry args={[1.04,1.04,.025,6]} />
            <meshStandardMaterial color={config.material.edge} roughness={.65} />
          </mesh>
          {Array.from({length:6},(_,j) => (
            <mesh key={j} position={[.94*Math.cos(j*Math.PI/3),0,.94*Math.sin(j*Math.PI/3)]} rotation={[0,-j*Math.PI/3,0]}>
              <boxGeometry args={[.13,.08,.22]} />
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
      const center = window.innerHeight * .58;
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
  return <Canvas camera={{position:[4.8,3.4,6.8],fov:38}} dpr={[1,1.5]} fallback={null}
    gl={{alpha:true,antialias:true}} frameloop="always">
    <ambientLight intensity={1.4}/>
    <directionalLight position={[4,6,5]} intensity={2.5}/>
    <directionalLight position={[-4,2,-3]} intensity={1.2}/>
    <Assembly chapter={chapter} reduced={reduced}/>
  </Canvas>;
}
