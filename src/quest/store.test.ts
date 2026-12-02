import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { tasks, useQuest, SAVE_KEY } from './store';
import { useGame } from '../app/store';
beforeEach(()=>{
 vi.useFakeTimers(); vi.stubGlobal('window',globalThis);
 vi.stubGlobal('localStorage',{setItem:vi.fn(),removeItem:vi.fn()});
 useQuest.setState({step:1,busy:false,guiding:false,notice:''});
 useGame.setState({phase:'play',gateOpen:true,openHotspot:null,kidPos:{x:0,z:19.2},target:null});
});
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
it('cannot perform an action remotely or advance twice while an action is playing',()=>{
 useQuest.getState().advance();expect(useQuest.getState().busy).toBe(false);
 useGame.setState({kidPos:{x:tasks[1].x,z:tasks[1].z}});
 useQuest.getState().advance();useQuest.getState().advance();
 expect(useQuest.getState().step).toBe(1);
 vi.runAllTimers();expect(useQuest.getState().step).toBe(2);
 expect(localStorage.setItem).toHaveBeenCalledTimes(1);
 expect(localStorage.setItem).toHaveBeenCalledWith(SAVE_KEY,'2');
});
it('continues gameplay if the browser refuses to save',()=>{
 vi.mocked(localStorage.setItem).mockImplementation(()=>{throw new Error('storage unavailable');});
 useGame.setState({kidPos:{x:tasks[1].x,z:tasks[1].z}});
 useQuest.getState().advance();vi.runAllTimers();
 expect(useQuest.getState().step).toBe(2);expect(useQuest.getState().busy).toBe(false);
});

it('clicking the chair directly completes the final task without the task button',()=>{
 useQuest.setState({step:9,busy:false,guiding:true});
 useGame.getState().setSeated(true);
 expect(useQuest.getState()).toMatchObject({step:10,busy:false,guiding:false});
 expect(localStorage.setItem).toHaveBeenCalledWith(SAVE_KEY,'10');
});

it('the final task waits for the character to reach the seat',()=>{
 useQuest.setState({step:9});
 useGame.setState({seated:false,kidPos:{x:.5,z:2.7}});
 useQuest.getState().advance();vi.runAllTimers();
 expect(useQuest.getState()).toMatchObject({step:9,busy:true});
 useGame.getState().setSeated(true);
 expect(useQuest.getState()).toMatchObject({step:10,busy:false});
});
