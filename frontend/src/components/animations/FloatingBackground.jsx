import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';

const AnimatedBlob = () => {
  const meshRef = useRef();

  useFrame((state) => {
    // Slowly rotate the mesh
    meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
    meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
  });

  return (
    <Sphere ref={meshRef} args={[1, 64, 64]} scale={2}>
      <MeshDistortMaterial 
        color="#6366f1" 
        attach="material" 
        distort={0.4} 
        speed={1.5} 
        roughness={0.2}
      />
    </Sphere>
  );
};

const FloatingBackground = () => {
  return (
    <div style={{ position: 'absolute', top: 0, right: 0, width: '400px', height: '400px', zIndex: -1, opacity: 0.7, pointerEvents: 'none' }}>
      <Canvas camera={{ position: [0, 0, 5] }} dpr={[1, 2]}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <AnimatedBlob />
      </Canvas>
    </div>
  );
};

export default FloatingBackground;
