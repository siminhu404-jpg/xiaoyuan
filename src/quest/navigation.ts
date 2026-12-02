import { resolveCollision } from '../systems/movement';
import { getObstacles } from '../systems/obstacles';
type Point = { x: number; z: number };
// A half-metre walking grid respects the same obstacles as the character.
export function walkingRoute(from: Point, to: Point, gateOpen: boolean): Point[] {
  const obstacles=getObstacles(gateOpen);
  const clear=(p:Point) => {const r=resolveCollision(p.x,p.z,obstacles);return Math.hypot(r.x-p.x,r.z-p.z)<0.01;};
  const segment=(a:Point,b:Point) => { const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15); for(let i=1;i<=n;i++) if(!clear({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n})) return false; return true; };
  if(segment(from,to)) return [to];
  const key=(p:Point)=>`${p.x},${p.z}`;
  const start={x:Math.round(from.x*2)/2,z:Math.round(from.z*2)/2};
  const queue=[start], parents=new Map<string,Point|null>([[key(start),null]]);
  for(let i=0;i<queue.length && i<7000;i++) {
    const p=queue[i];
    if(Math.hypot(p.x-to.x,p.z-to.z)<.8 && segment(p,to)) {
      const path:Point[]=[to]; let cursor:Point|null=p;
      while(cursor) {path.unshift(cursor);cursor=parents.get(key(cursor)) ?? null;}
      const simplified:Point[]=[]; let anchor=from;
      for(let j=1;j<path.length;j++) if(!segment(anchor,path[j])) {simplified.push(path[j-1]);anchor=path[j-1];}
      return [...simplified,to];
    }
    for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]) {
      const next={x:p.x+dx,z:p.z+dz};
      if(parents.has(key(next)) || !clear(next) || !segment(p,next)) continue;
      parents.set(key(next),p);queue.push(next);
    }
  }
  return [];
}
