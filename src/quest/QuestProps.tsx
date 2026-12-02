import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { useGame } from '../app/store';
import { useQuest, tasks } from './store';
export default function QuestProps() {
 const step=useQuest(s=>s.step),busy=useQuest(s=>s.busy),carrier=useRef<Group>(null);
 useFrame(()=>{const p=useGame.getState().kidPos;carrier.current?.position.set(p.x+.45,.6,p.z);});
 const harvested=Math.max(0,Math.min(3,step-5));
 return <>
   <group ref={carrier} visible={step>=2 && step<9}>
     {step<5 ? <><mesh><cylinderGeometry args={[.18,.15,.3,12]}/><meshLambertMaterial color="#789ca2"/></mesh><mesh position={[0,.155,0]} rotation-x={-Math.PI/2}><circleGeometry args={[.16,16]}/><meshBasicMaterial color="#a9e5ed"/></mesh></> : <Basket count={harvested}/>}
   </group>
   {step>=9 && <group position={[-.7,.2,1.6]}><Basket count={3}/></group>}
   {busy && step>=2 && step<=4 && <mesh position={[tasks[step].x,.8,6.8]}><cylinderGeometry args={[.035,.14,1.1,8]}/><meshBasicMaterial color="#b7e9ee" transparent opacity={.75}/></mesh>}
 </>;
}
function Basket({count}:{count:number}) {return <group><mesh><cylinderGeometry args={[.35,.26,.28,12]}/><meshLambertMaterial color="#b38a50"/></mesh>{Array.from({length:count},(_,i)=><mesh key={i} position={[(i-1)*.18,.18,0]}><sphereGeometry args={[.15,8,6]}/><meshLambertMaterial color="#86a64b"/></mesh>)}</group>;}
