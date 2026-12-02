import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../app/store';
import { useQuest, tasks } from './store';
import Basket, { BASKET_HANDLE_HEIGHT } from './Basket';

const CARRY_SCALE = 0.66;

/** The handle follows the animated hand, independent of the direction of walking. */
export function useCarryRig(hand: THREE.Object3D | undefined, arm: THREE.Object3D | undefined, character: RefObject<THREE.Group>) {
  const carrier = useRef<THREE.Group>(null);
  const position = useMemo(() => new THREE.Vector3(), []);
  const pose = useMemo(() => ({ shoulder: new THREE.Vector3(), direction: new THREE.Vector3(), desired: new THREE.Vector3(), delta: new THREE.Quaternion(), world: new THREE.Quaternion(), parent: new THREE.Quaternion() }), []);
  useFrame(() => {
    if (!carrier.current || !character.current || !hand) return;
    const step = useQuest.getState().step;
    const carrying = step >= 2 && step < 9 && !useGame.getState().seated;
    if (carrying && arm?.parent) {
      // Turn the upper arm slightly outwards so the basket clears the thigh.
      // The animation mixer supplies a fresh pose each frame before this offset.
      arm.getWorldPosition(pose.shoulder);
      hand.getWorldPosition(position);
      pose.direction.copy(position).sub(pose.shoulder).normalize();
      const yaw = character.current.rotation.y;
      pose.desired.set(-.8 * Math.cos(yaw) + .12 * Math.sin(yaw), -.6, .8 * Math.sin(yaw) + .12 * Math.cos(yaw)).normalize();
      pose.delta.setFromUnitVectors(pose.direction, pose.desired);
      arm.getWorldQuaternion(pose.world);
      arm.parent.getWorldQuaternion(pose.parent).invert();
      arm.quaternion.copy(pose.parent.multiply(pose.delta).multiply(pose.world));
    }
    hand.updateWorldMatrix(true, false);
    hand.getWorldPosition(position);
    carrier.current.position.copy(position);
    carrier.current.position.y = Math.max(0.04, position.y - BASKET_HANDLE_HEIGHT * CARRY_SCALE);
    carrier.current.rotation.y = character.current.rotation.y;
    carrier.current.visible = carrying;
  });
  return carrier;
}

export function CarriedProps({ carrier }: { carrier: RefObject<THREE.Group> }) {
  const step = useQuest(s => s.step);
  const harvested = Math.max(0, Math.min(3, step - 5));
  return <group ref={carrier} scale={CARRY_SCALE} visible={false} name="hand-carried-prop">
    {step < 5 ? <WaterCan /> : <Basket count={harvested} />}
  </group>;
}

function WaterCan() {
  return <group>
    <mesh position={[0, .19, 0]} castShadow><cylinderGeometry args={[.21, .18, .36, 20]} /><meshStandardMaterial color="#71999c" roughness={.7} /></mesh>
    <mesh position={[0, .51, 0]}><torusGeometry args={[.21, .025, 8, 24, Math.PI]} /><meshStandardMaterial color="#526f73" /></mesh>
    <mesh position={[0, .375, 0]} rotation-x={-Math.PI/2}><circleGeometry args={[.19, 24]} /><meshStandardMaterial color="#acdce2" roughness={.3} /></mesh>
    <mesh position={[.27, .24, 0]} rotation-z={-.8}><cylinderGeometry args={[.045, .065, .33, 12]} /><meshStandardMaterial color="#71999c" /></mesh>
  </group>;
}

export default function QuestProps() {
  const step = useQuest(s => s.step), busy = useQuest(s => s.busy);
  return <>
    {step >= 9 && <group position={[-.65, 0, 2.1]} rotation-y={-.25} scale={CARRY_SCALE}><Basket count={3} /></group>}
    {busy && step >= 2 && step <= 4 && <mesh position={[tasks[step].x, .8, 6.8]}>
      <cylinderGeometry args={[.035, .14, 1.1, 8]} /><meshBasicMaterial color="#b7e9ee" transparent opacity={.75} />
    </mesh>}
  </>;
}
