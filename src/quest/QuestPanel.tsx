import { useState } from 'react';
import { useGame } from '../app/store';
import { tasks, useQuest } from './store';
import { beginGuidance } from './QuestGuide';
import './quest.css';
export default function QuestPanel() {
  const q=useQuest(), phase=useGame(s=>s.phase), pos=useGame(s=>s.kidPos), gate=useGame(s=>s.gateOpen), memory=useGame(s=>s.openHotspot);
  const [confirm,setConfirm]=useState(false);
  const [expanded,setExpanded]=useState(false);
  if(phase!=='play' || memory) return null;
  const task=!gate ? tasks[0] : tasks[q.step];
  const distance=task ? Math.hypot(pos.x-task.x,pos.z-task.z) : 0;
  const near=distance<=1;
  const action=()=>{
    if(!gate && q.step>0) {useGame.getState().setGateOpen(true);return;}
    q.advance();
  };
  return <section className={`quest-panel${expanded ? ' quest-expanded' : ''}${q.notice.startsWith('这里暂时') ? ' quest-attention' : ''}`} aria-label="小院任务">
    <div className="quest-eyebrow"><span className="quest-name">今天，我来照料小院</span> <span>{Math.min(q.step,tasks.length)} / {tasks.length}</span></div>
    <h2>{task?.title ?? '今天的照料完成了'}</h2>
    <button className="quest-toggle" aria-expanded={expanded} aria-controls="quest-detail" onClick={()=>setExpanded(!expanded)}>{expanded ? '收起' : '详情'}</button>
    <p id="quest-detail" className="quest-hint">{task?.hint ?? '在连廊歇一会儿，或者继续自由逛逛。'}</p>
    <div className="quest-progress" aria-hidden="true"><i style={{width:`${q.step/tasks.length*100}%`}}/></div>
    <p className="quest-status" role="status" aria-live="polite">{q.busy ? q.notice : q.guiding ? '正沿小路前往，点击地面可自行走动' : q.notice || (near ? '已经到附近，可以开始了' : `寻找金色路标 · 距离 ${Math.ceil(distance)} 米`)}</p>
    {task && <button disabled={q.busy} onClick={q.guiding ? ()=>{useQuest.setState({guiding:false});useGame.getState().setTarget(null);} : near ? action : beginGuidance}>{q.busy ? '正在照料…' : q.guiding ? '停下来，自己走' : near ? task.action : '带我过去'}</button>}
    {!task && <button onClick={()=>{useGame.getState().setPendingHotspot(null);useGame.getState().setTarget(null);useGame.getState().setSeated(false);useQuest.setState({notice:'点地面继续走走吧。'});}}>继续逛逛</button>}
    {!task && <button className="quest-secondary" onClick={()=>{if(confirm){q.reset();setConfirm(false);}else setConfirm(true);}}>{confirm ? '确认重新开始' : '再照料一次'}</button>}
  </section>;
}
