import { create } from 'zustand';
import { useGame } from '../app/store';
export const SAVE_KEY = 'xiaoyuan-care-v1';
export const tasks = [
  { title: '推开院门', hint: '从这里开始，今天一起照料小院。', action: '推开院门', x: 0, z: 19.2 },
  { title: '到压水井接水', hint: '跟着金色路标，穿过院子去压水井。', action: '压水接满水壶', x: 4.6, z: -3.7 },
  ...[3, 6, 9].map((x, i) => ({ title: `给菜地浇水 · ${i + 1}/3`, hint: '走到菜地南侧，让这一小片土喝饱水。', action: '浇这一片菜', x, z: 7.9 })),
  ...[3, 6, 9].map((x, i) => ({ title: `收一篮菜 · ${i + 1}/3`, hint: '收下眼前的菜，带到连廊去。', action: '收进菜篮', x, z: 7.9 })),
  { title: '把菜篮送到连廊', hint: '放在椅子旁，今天的菜地就照料好了。', action: '放下菜篮', x: -0.6, z: 2.6 },
  { title: '坐下来歇一会儿', hint: '在连廊坐一会儿，也可以继续逛逛小院。', action: '坐一会儿', x: -0.6, z: 2.6 },
];
function savedStep() {
  try { const n = Number(localStorage.getItem(SAVE_KEY)); return Number.isInteger(n) && n >= 0 && n <= tasks.length ? n : 0; } catch { return 0; }
}
interface QuestState { step: number; busy: boolean; guiding: boolean; notice: string; advance: () => void; reset: () => void; }
export const useQuest = create<QuestState>((set, get) => ({
  step: savedStep(), busy: false, guiding: false, notice: '',
  advance: () => {
    const q = get(), g = useGame.getState(), task = tasks[q.step];
    if (!task || q.busy || g.phase !== 'play' || g.openHotspot || Math.hypot(g.kidPos.x-task.x,g.kidPos.z-task.z)>1) return;
    if (q.step > 0 && !g.gateOpen) return;
    g.setTarget(null); g.setPendingHotspot(null); g.setSeated(false);
    set({ busy: true, guiding: false, notice: q.step === 1 ? '水正流进壶里…' : q.step < 5 && q.step > 1 ? '慢慢浇，让水渗进土里…' : '稍等一下…' });
    if(q.step === 0) g.setGateOpen(true);
    if(q.step === 1) g.triggerPump();
    window.setTimeout(() => {
      const step=q.step+1;
      try { localStorage.setItem(SAVE_KEY,String(step)); } catch { /* Private browsing can disable storage. */ }
      set({step,busy:false,notice: step === tasks.length ? '菜地照料好了，菜篮也送到了。谢谢你回来。' : '做好了，看看下一步吧。'});
      if(step === tasks.length) { g.setPendingHotspot('rocking-chair'); g.setTarget({x:0.5,z:2.4}); }
    }, q.step === 1 ? 1100 : 900);
  },
  reset: () => { if(get().busy) return; try {localStorage.removeItem(SAVE_KEY);} catch {} useGame.getState().setSeated(false); set({step:0,guiding:false,notice:'',busy:false}); },
}));
