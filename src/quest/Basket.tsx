import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ImportedAsset } from '../scene/ImportedAsset';
import { ASSET_PATHS } from '../content/assets';

export const BASKET_HANDLE_HEIGHT = 0.74;

/** Woven strips share one mesh; the vegetables reuse the garden's cached models. */
export default function Basket({ count }: { count: number }) {
  const weave = useMemo(() => {
    const strips: THREE.BufferGeometry[] = [];
    for (let row = 0; row < 11; row++) {
      const y = 0.055 + row * 0.028;
      const radius = 0.25 + y * 0.28;
      const points = Array.from({ length: 97 }, (_, i) => {
        const angle = i / 96 * Math.PI * 2;
        const r = radius + Math.sin(angle * 28 + row * Math.PI) * 0.005;
        return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r * 0.78);
      });
      strips.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 96, 0.009, 4, true));
    }
    for (let i = 0; i < 28; i++) {
      const angle = i / 28 * Math.PI * 2;
      const points = Array.from({ length: 12 }, (_, row) => {
        const y = 0.04 + row * 0.028;
        const r = 0.25 + y * 0.28 + Math.sin(row * Math.PI + i * Math.PI) * 0.004;
        return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r * 0.78);
      });
      strips.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.007, 4));
    }
    const merged = mergeGeometries(strips);
    strips.forEach(geometry => geometry.dispose());
    return merged;
  }, []);
  const handle = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.33, 0), new THREE.Vector3(-0.27, 0.62, 0),
    new THREE.Vector3(0, BASKET_HANDLE_HEIGHT, 0), new THREE.Vector3(0.27, 0.62, 0),
    new THREE.Vector3(0.34, 0.33, 0),
  ]), []);
  useEffect(() => () => { weave?.dispose(); }, [weave]);
  return <group name="woven-vegetable-basket">
    <mesh position={[0, 0.025, 0]} scale={[1, 1, 0.78]} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.25, 0.05, 32]} />
      <meshStandardMaterial color="#9d7143" roughness={1} />
    </mesh>
    <mesh position={[0, 0.19, 0]} scale={[1, 1, 0.78]} castShadow receiveShadow>
      <cylinderGeometry args={[0.343, 0.252, 0.3, 32, 1, true]} />
      <meshStandardMaterial color="#a87a48" roughness={1} side={THREE.DoubleSide} />
    </mesh>
    {weave && <mesh geometry={weave} castShadow><meshStandardMaterial color="#d4ad71" roughness={0.95} /></mesh>}
    {[0.055, 0.35].map(y => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} scale={[1, 0.78, 1]} castShadow>
      <torusGeometry args={[0.25 + y * 0.28, 0.018, 6, 48]} />
      <meshStandardMaterial color="#c9a168" roughness={0.9} />
    </mesh>)}
    <mesh castShadow><tubeGeometry args={[handle, 32, 0.022, 8]} /><meshStandardMaterial color="#b78a52" roughness={0.9} /></mesh>
    {count > 0 && <ImportedAsset path={ASSET_PATHS.cabbagePlant} fitHeight={0.27} centerX position={[-0.14, 0.15, 0.07]} rotation={[0.12, 0.4, 0.15]} materialStyle="plant" />}
    {count > 1 && <ImportedAsset path={ASSET_PATHS.cabbagePlant} fitHeight={0.25} centerX position={[0.14, 0.18, 0.06]} rotation={[0, 1.7, -0.12]} materialStyle="plant" />}
    {count > 2 && <ImportedAsset path={ASSET_PATHS.cabbagePlant} fitHeight={0.29} centerX position={[0, 0.22, -0.1]} rotation={[-0.2, 2.5, 0.1]} materialStyle="plant" />}
  </group>;
}
