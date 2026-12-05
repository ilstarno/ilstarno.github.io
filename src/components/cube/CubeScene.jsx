import React, { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Edges } from '@react-three/drei';
import { MeshBasicMaterial } from 'three';
import { faceTexture } from './faceTexture.js';

function ProjectCube({ faces, onSelect }) {
  const materials = useMemo(() => faces.map(face =>
    new MeshBasicMaterial({ map: faceTexture(face) })), [faces]);

  useEffect(() => () => {
    for (const material of materials) {
      material.map.dispose();
      material.dispose();
    }
  }, [materials]);

  return (
    <mesh material={materials} onClick={event => {
      event.stopPropagation();
      if (event.delta < 5 && event.face) onSelect(event.face.materialIndex);
    }}>
      <boxGeometry args={[2.5, 2.5, 2.5]} />
      <Edges color="#d8ded2" threshold={15} />
    </mesh>
  );
}

export default function CubeScene({ faces, onSelect, reducedMotion }) {
  return (
    <Canvas camera={{ position: [5, 3.8, 6], fov: 40 }}
      dpr={[1, 1.5]} fallback={null}
      frameloop={reducedMotion ? 'demand' : 'always'}>
      <ProjectCube faces={faces} onSelect={onSelect} />
      <OrbitControls enablePan={false} enableZoom={false}
        autoRotate={!reducedMotion} autoRotateSpeed={0.65}
        enableDamping={!reducedMotion} />
    </Canvas>
  );
}
