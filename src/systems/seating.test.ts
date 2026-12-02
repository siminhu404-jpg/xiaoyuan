import { beforeEach, expect, it } from 'vitest';
import { useGame } from '../app/store';
import { CHAIR_SEAT, CHAIR_APPROACH } from './seating';
import { walkingRoute } from '../quest/navigation';
import { tasks } from '../quest/store';
beforeEach(()=>useGame.setState({seated:true,kidPos:{...CHAIR_SEAT},target:null}));
it('standing up exits the chair collider and allows guidance to resume',()=>{
 useGame.getState().setSeated(false);
 expect(useGame.getState().kidPos).toEqual(CHAIR_APPROACH);
 for(const task of tasks.slice(1)) expect(walkingRoute(useGame.getState().kidPos,task,true).length).toBeGreaterThan(0);
});
it('keyboard or click movement stands up instead of sliding in the seated pose',()=>{
 useGame.getState().setTarget({x:0,z:5});
 expect(useGame.getState()).toMatchObject({seated:false,kidPos:CHAIR_APPROACH,target:{x:0,z:5}});
});
