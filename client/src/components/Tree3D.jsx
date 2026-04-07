import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Float, Stars } from '@react-three/drei';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUpload } from '../context/UploadContext';

const categories = [
  { id: 'cat_dancing', name: 'Dancing', icon: '💃', color: '#ff6b9d', angle: 0 },
  { id: 'cat_singing', name: 'Singing', icon: '🎤', color: '#c44dff', angle: 30 },
  { id: 'cat_painting', name: 'Painting', icon: '🎨', color: '#4dc9f6', angle: 60 },
  { id: 'cat_sculpting', name: 'Sculpting', icon: '🗿', color: '#a8e063', angle: 90 },
  { id: 'cat_poetry', name: 'Poetry', icon: '✍️', color: '#f6d365', angle: 120 },
  { id: 'cat_photography', name: 'Photography', icon: '📸', color: '#f093fb', angle: 150 },
  { id: 'cat_digital_art', name: 'Digital Art', icon: '💻', color: '#5ee7df', angle: 180 },
  { id: 'cat_music', name: 'Music', icon: '🎵', color: '#b490ca', angle: 210 },
  { id: 'cat_theater', name: 'Theater', icon: '🎭', color: '#d4fc79', angle: 240 },
  { id: 'cat_film', name: 'Film', icon: '🎬', color: '#ff9a9e', angle: 270 },
  { id: 'cat_calligraphy', name: 'Calligraphy', icon: '🖋️', color: '#ffd89b', angle: 300 },
  { id: 'cat_crafts', name: 'Crafts', icon: '🧶', color: '#96e6a1', angle: 330 },
];

function Trunk() {
  return (
    <group>
      <mesh position={[0, -1, 0]}>
        <cylinderGeometry args={[0.3, 0.5, 6, 8]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[1.5, 16, 16]} />
        <meshStandardMaterial color="#22c55e" roughness={0.6} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <sphereGeometry args={[1.2, 16, 16]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0.8, 2.8, 0]}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial color="#4ade80" roughness={0.6} transparent opacity={0.7} />
      </mesh>
      <mesh position={[-0.7, 3, 0.5]}>
        <sphereGeometry args={[0.9, 16, 16]} />
        <meshStandardMaterial color="#22c55e" roughness={0.6} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Branch({ category, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  const rad = (category.angle * Math.PI) / 180;
  const x = Math.cos(rad) * 2.5;
  const z = Math.sin(rad) * 2.5;
  const y = 2 + Math.random() * 1.5;

  return (
    <Float speed={2} rotationIntensity={0.1} floatIntensity={0.3}>
      <group
        position={[x, y, z]}
        onClick={() => onNavigate(category.id)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        style={{ cursor: 'pointer' }}
      >
        <mesh scale={hovered ? 1.3 : 1}>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshStandardMaterial
            color={category.color}
            emissive={category.color}
            emissiveIntensity={hovered ? 0.8 : 0.3}
            transparent
            opacity={0.9}
          />
        </mesh>
        <Text
          position={[0, 0.6, 0]}
          fontSize={0.2}
          color="white"
          anchorX="center"
          anchorY="middle"
          font={undefined}
        >
          {category.icon}
        </Text>
        <Text
          position={[0, -0.5, 0]}
          fontSize={0.15}
          color={hovered ? category.color : '#ccc'}
          anchorX="center"
          anchorY="middle"
          font={undefined}
        >
          {category.name}
        </Text>
      </group>
    </Float>
  );
}

function ParticleField() {
  const points = useRef();
  const count = 200;

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#a855f7" transparent opacity={0.6} />
    </points>
  );
}

function Tree3D() {
  const navigate = useNavigate();
  const { openUpload } = useUpload();

  const handleNavigate = (categoryId) => {
    navigate(`/zone/${categoryId}`);
  };

  return (
    <Canvas
      camera={{ position: [0, 2, 10], fov: 60 }}
      style={{ height: '100vh', width: '100%' }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, 5, -10]} color="#a855f7" intensity={0.5} />
      <pointLight position={[0, 8, 0]} color="#22c55e" intensity={0.3} />

      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
      <ParticleField />

      <Trunk />

      {categories.map((cat) => (
        <Branch key={cat.id} category={cat} onNavigate={handleNavigate} />
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={18}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 6}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </Canvas>
  );
}

export default Tree3D;
