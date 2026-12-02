import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

// Small procedural texture: no extra image request or model decoder work.
function roadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#a4a8a9';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 41;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(225,216,193,.12)' : 'rgba(42,43,38,.13)';
    ctx.fillRect(random()*256, random()*256, 1 + random()*2, 1);
  }
  ctx.strokeStyle = 'rgba(49,49,43,.3)';
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(32, 90); ctx.lineTo(61, 105); ctx.lineTo(70, 126); ctx.lineTo(95, 130); ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 3);
  texture.anisotropy = 4;
  return texture;
}

export default function EntranceRoad() {
  const texture = useMemo(roadTexture, []);
  useEffect(() => () => { texture?.dispose(); }, [texture]);
  return <group name="entrance-road">
    <mesh position={[0, -0.09, 32]} rotation-x={-Math.PI/2} receiveShadow>
      <planeGeometry args={[160, 24]} />
      <meshStandardMaterial map={texture ?? undefined} color="#ffffff" roughness={1} emissive="#78818b" emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, -0.12, 64]} rotation-x={-Math.PI/2}>
      <planeGeometry args={[160, 40]} /><meshLambertMaterial color="#89916b" />
    </mesh>
    {/* A low curb connects the paved doorstep to the lane without covering the gate. */}
    <mesh position={[0, -0.015, 20.08]} receiveShadow>
      <boxGeometry args={[40, 0.1, 0.16]} /><meshLambertMaterial color="#b7ac95" />
    </mesh>
    {[-1,1].map(side => <group key={side} position={[side*12.8,0,20.2]}>
      <mesh position={[0,-0.03,1.3]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[1.2,2.6]} /><meshLambertMaterial color="#8d9066" />
      </mesh>
      {[0,1,2,3,4].map(i => <mesh key={i} position={[(i%2)*.45-.2,.12,i*.48]} rotation-z={side*.2}>
        <coneGeometry args={[.12,.32,4]} /><meshLambertMaterial color={i%2 ? '#778752' : '#87935d'} />
      </mesh>)} </group>)}
    {Array.from({length:18},(_,i) => <mesh key={i} position={[-11+(i*7.3)%22,-0.075,20.4+(i*1.7)%6]} rotation={[-Math.PI/2,0,i*1.3]}>
      <circleGeometry args={[.055+(i%3)*.02,5]} /><meshLambertMaterial color={i%2 ? '#a18a48':'#927647'} />
    </mesh>)}
  </group>;
}
