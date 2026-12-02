import { describe, it, expect } from 'vitest';
import { walkingRoute } from './navigation';
import { resolveCollision } from '../systems/movement';
import { getObstacles } from '../systems/obstacles';
import { tasks } from './store';
describe('task guidance routes',()=>{
 it('walks every leg without crossing walls or vegetable beds',()=>{
  for(let i=1;i<tasks.length;i++) {
   const from=tasks[i-1],to=tasks[i];
   const route=walkingRoute(from,to,true);
   expect(route.length).toBeGreaterThan(0);
   let p={x:from.x,z:from.z};
   for(const end of route) {
    const n=Math.max(1,Math.ceil(Math.hypot(end.x-p.x,end.z-p.z)/.05));
    for(let j=1;j<=n;j++) {const sample={x:p.x+(end.x-p.x)*j/n,z:p.z+(end.z-p.z)*j/n}; const solved=resolveCollision(sample.x,sample.z,getObstacles(true));expect(Math.hypot(solved.x-sample.x,solved.z-sample.z)).toBeLessThan(.01);}
    p=end;
   }
   expect(p).toMatchObject({x:to.x,z:to.z});
  }
 });
});
