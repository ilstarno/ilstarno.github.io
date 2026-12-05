import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function Ring({ radius, rotation, material, selected, index, onSelect }) {
  const ring = useRef(null);

  useFrame((_, delta) => {
    if (ring.current && !material.still) ring.current.rotation.z += delta * (index % 2 ? -.12 : .12);
  });

  return (
    <group rotation={rotation}>
      <group ref={ring}>
        <mesh onClick={event => {
          event.stopPropagation();
          if (event.delta < 5) onSelect(index);
        }}>
          <torusGeometry args={[radius, .045, 12, 96]} />
          <meshStandardMaterial color={selected ? material.accent : material.metal}
            metalness={.65} roughness={.38} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = i * Math.PI / 6;
          return (
            <mesh key={i} position={[radius * Math.cos(angle), radius * Math.sin(angle), 0]}
              rotation={[0, 0, angle]}>
              <boxGeometry args={[.14, .075, .09]} />
              <meshStandardMaterial color={material.dark} metalness={.4} roughness={.55} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Mechanism({ material, selected, onSelect }) {
  return (
    <group rotation={[.28, .2, -.15]}>
      {Array.from({ length: 6 }, (_, index) => (
        <Ring key={index} index={index} radius={.65 + index * .21}
          rotation={[index * .51, index * .72, 0]} material={material}
          selected={selected === index} onSelect={onSelect} />
      ))}
      <mesh>
        <icosahedronGeometry args={[.42, 1]} />
        <meshStandardMaterial color={material.dark} metalness={.7} roughness={.35} flatShading />
      </mesh>
    </group>
  );
}

export default function MechanismScene({ material, selected, onSelect, reducedMotion }) {
  return (
    <Canvas camera={{ position: [4.2, 3.1, 5.2], fov: 38 }} dpr={[1, 1.5]}
      frameloop={reducedMotion ? 'demand' : 'always'} fallback={null}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={3} />
      <directionalLight position={[-4, -2, 2]} intensity={1.4} />
      <Mechanism material={{ ...material, still: reducedMotion }} selected={selected} onSelect={onSelect} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate={!reducedMotion}
        autoRotateSpeed={.45} enableDamping={!reducedMotion} />
    </Canvas>
  );
}
