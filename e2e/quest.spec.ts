import { test, expect } from '@playwright/test';
test('guided care loop, arrival actions and saved progress',async({page})=>{
 test.setTimeout(180000);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.getByRole('button',{name:'推门进院',exact:true}).click();
 const panel=page.getByRole('region',{name:'小院任务'});
 await expect(panel.getByRole('heading')).toHaveText('推开院门');
 await panel.getByRole('button',{name:'推开院门',exact:true}).click();
 const actions=['压水接满水壶','浇这一片菜','浇这一片菜','浇这一片菜','收进菜篮','收进菜篮','收进菜篮','放下菜篮','坐一会儿'];
 for(let i=0;i<actions.length;i++) {
  await expect(panel.getByRole('button',{name:'正在照料…'})).toHaveCount(0,{timeout:5000});
  const guide=panel.getByRole('button',{name:'带我过去',exact:true});
  if(await guide.isVisible()) await guide.click();
  await expect(panel.getByRole('button',{name:actions[i],exact:true})).toBeVisible({timeout:45000});
  if(i===1) await page.screenshot({path:'/tmp/quest-garden.png'});
  await panel.getByRole('button',{name:actions[i],exact:true}).click();
 }
 await expect(panel.getByRole('heading')).toHaveText('今天的照料完成了');
 await expect.poll(()=>page.evaluate(()=>window.__kidPos?.z)).toBe(1.25);
 await page.screenshot({path:'/tmp/quest-complete.png'});
 expect(errors).toEqual([]);
 expect(await page.evaluate(()=>localStorage.getItem('xiaoyuan-care-v1'))).toBe('10');
 await page.reload();await page.getByRole('button',{name:'推门进院',exact:true}).click();
 await panel.getByRole('button',{name:'推开院门',exact:true}).click();
 await expect(panel.getByRole('heading')).toHaveText('今天的照料完成了');
});


test('mobile resumes mid-task and manual movement can interrupt guidance',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('xiaoyuan-care-v1','3'));
 await page.reload();
 await page.getByRole('button',{name:'推门进院',exact:true}).click();
 const panel=page.getByRole('region',{name:'小院任务'});
 await panel.getByRole('button',{name:'推开院门',exact:true}).click();
 await expect(panel.getByRole('heading')).toHaveText('给菜地浇水 · 2/3');
 await panel.getByRole('button',{name:'带我过去',exact:true}).click();
 await page.keyboard.down('KeyW');
 await expect(panel.getByRole('button',{name:'停下来，自己走'})).toHaveCount(0);
 await page.keyboard.up('KeyW');
 await panel.getByRole('button',{name:'带我过去',exact:true}).click();
 await expect(panel.getByRole('button',{name:'浇这一片菜',exact:true})).toBeVisible({timeout:30000});
 await page.screenshot({path:'/tmp/quest-mobile.png'});
 const box=await panel.boundingBox(); expect(box!.x+box!.width).toBeLessThanOrEqual(390);
 await panel.getByRole('button',{name:'浇这一片菜',exact:true}).click();
 await expect(panel.getByRole('heading')).toHaveText('给菜地浇水 · 3/3');
});
