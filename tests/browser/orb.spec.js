import {test,expect} from '@playwright/test';
test('voice orb follows narration state',async({page})=>{
 await page.addInitScript(()=>{
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){u.onstart?.();u.onboundary?.({charIndex:0});},pause(){},resume(){},cancel(){}}});
 });
 await page.goto('/blog/the-value-of-understanding/');
 await page.locator('#listen').getByRole('button',{name:'Listen',exact:true}).click();
 const dialog=page.getByRole('dialog');
 const orb=dialog.locator('.voice-orb-stage');
 await expect(orb).toHaveAttribute('data-state','idle');
 await dialog.getByRole('button',{name:'Play',exact:true}).click();
 await expect(orb).toHaveAttribute('data-state','playing');
 await dialog.getByRole('button',{name:'Pause',exact:true}).click();
 await expect(orb).toHaveAttribute('data-state','paused');
 await dialog.getByRole('button',{name:'Resume',exact:true}).click();
 await expect(orb).toHaveAttribute('data-state','playing');
 await dialog.getByRole('button',{name:'Stop',exact:true}).click();
 await expect(orb).toHaveAttribute('data-state','idle');
});
