import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGame } from '../app/store';
import { tasks, useQuest } from './store';
import { walkingRoute } from './navigation';
export function beginGuidance() {
  const g=useGame.getState();g.setPendingHotspot(null);g.setSeated(false);g.setTarget(null);
  useQuest.setState({guiding:true,notice:''});
}
export default function QuestGuide() {
  const step=useQuest(s=>s.step), guiding=useQuest(s=>s.guiding);
  const phase=useGame(s=>s.phase), gateOpen=useGame(s=>s.gateOpen);
  const route=useRef<{x:number;z:number}[]>([]), expected=useRef<{x:number;z:number}|null>(null), running=useRef(false);
  const task=!gateOpen ? tasks[0] : tasks[step];
  useFrame(()=>{
    const q=useQuest.getState(),g=useGame.getState();
    if(!q.guiding || g.phase!=='play' || g.openHotspot) {if(running.current && g.target===expected.current) g.setTarget(null);running.current=false;return;}
    const target=!g.gateOpen ? tasks[0] : tasks[q.step];
    if(!target) {useQuest.setState({guiding:false});return;}
    if(!running.current) {
      route.current=walkingRoute(g.kidPos,target,g.gateOpen);
      if(!route.current.length) {useQuest.setState({guiding:false,notice:'这里暂时走不过去，先往主路走几步，再试试。'});return;}
      running.current=true;expected.current=null;
    }
    if(g.target && g.target!==expected.current) {useQuest.setState({guiding:false});return;}
    if(!g.target) {
      const next=route.current.shift();
      if(next) {expected.current=next;g.setTarget(next);} else {useQuest.setState({guiding:false,notice:'到附近了，点击任务按钮操作。'});running.current=false;}
    }
  });
  if(phase==='title' || !task) return null;
  return <group position={[task.x,0.08,task.z]}>
    <mesh rotation-x={-Math.PI/2} raycast={()=>null}><ringGeometry args={[.4,.52,32]}/><meshBasicMaterial color="#ffe09c" transparent opacity={.85} depthTest={false}/></mesh>
    <mesh position={[0,1.9,0]} rotation-z={Math.PI} raycast={()=>null}><coneGeometry args={[.18,.35,4]}/><meshBasicMaterial color={guiding?'#fff0c4':'#ffd179'} depthTest={false}/></mesh>
  </group>;
}
