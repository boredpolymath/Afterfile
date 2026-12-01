import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('navigation, accessible forms, narrow reflow, encrypted backup and recovery', async ({page}) => {
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Estate overview');
  for (const route of ['overview','accounts','guide','review','readiness','contacts','settings']) {
    await page.goto('/#'+route);
    await expect(page.locator('h1')).toBeVisible();
    const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    expect(scan.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  }
  await page.goto('/#accounts');
  await page.getByRole('button',{name:'Add an account',exact:false}).count().then(async count=>{
    if (count) await page.getByRole('button',{name:'Add an account',exact:false}).click();
    else await page.locator('[data-action=account]').first().click();
  });
  await expect(page.locator('dialog')).toBeVisible();
  const formScan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(formScan.violations.map(v=>v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:320,height:740});
  for (const route of ['overview','accounts','guide','review','readiness','contacts','settings']) {
    await page.goto('/#'+route);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
  await page.setViewportSize({width:1280,height:900});
  await page.goto('/#settings');
  await page.locator('[data-action=encrypted-export]').click();
  await page.locator('[name=password]').fill('portable backup password');
  await page.locator('[name=confirmation]').fill('portable backup password');
  const downloaded=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download encrypted backup',exact:true}).click();
  const file=await downloaded;
  expect(file.suggestedFilename()).toBe('afterfile-encrypted.json');
  await page.locator('[data-action=restore]').click();
  await page.locator('[name=backupPassword]').fill('portable backup password');
  await page.locator('[data-backup-file]').setInputFiles(await file.path());
  await expect(page.locator('#dialog-title')).toHaveText('Preview backup');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{localStorage.setItem('dln.demo.v1','broken');location.reload()});
  await expect(page.locator('h1')).toHaveText('Recover your plan');
  expect(await page.evaluate(()=>localStorage.getItem('dln.demo.v1'))).toBe('broken');
  expect(errors).toEqual([]);
});

test('keyboard navigation and doubled text reflow', async ({page})=>{
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.addStyleTag({content:'html{font-size:200%}'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
});
