import {spawn} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

mkdirSync('work', {recursive:true});
const chrome = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new','--no-sandbox','--no-first-run','--disable-background-networking','--disable-component-update',
  '--disable-sync','--remote-debugging-pipe','--user-data-dir=' + resolve('work/chrome-' + process.pid), 'about:blank'
], {stdio:['ignore','ignore','ignore','pipe','pipe']});
let sequence = 0;
let buffer = '';
const pending = new Map();
const errors = [];
chrome.stdio[4].on('data', data => {
  buffer += data.toString();
  while (buffer.includes('\0')) {
    const end = buffer.indexOf('\0');
    const message = JSON.parse(buffer.slice(0,end));
    buffer = buffer.slice(end+1);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params);
    if (!pending.has(message.id)) continue;
    const {resolve, reject, timeout} = pending.get(message.id);
    clearTimeout(timeout);
    pending.delete(message.id);
    if (message.error) reject(Error(message.error.message));
    else resolve(message.result);
  }
});
function cdp(method, params = {}, sessionId) {
  return new Promise((resolve,reject) => {
    const id = ++sequence;
    pending.set(id,{resolve,reject,timeout:setTimeout(() => reject(Error('Timed out: ' + method)), 6000)});
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId}) + '\0');
  });
}
try {
  const {targetId} = await cdp('Target.createTarget', {url:'about:blank'});
  const {sessionId} = await cdp('Target.attachToTarget', {targetId, flatten:true});
  const run = (method,params) => cdp(method,params,sessionId);
  await run('Runtime.enable');
  await run('Page.enable');
  await run('Network.enable');
  const css = (width,height=900) => run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  const js = async expression => {
    const result = await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const captureDialog = async name => {
    assert(await js('document.querySelector("dialog").scrollWidth <= document.querySelector("dialog").clientWidth'));
    const result = await run('Page.captureScreenshot',{format:'png'});
    writeFileSync('work/' + name + '.png', Buffer.from(result.data,'base64'));
  };
  const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
  const until = async expression => {
    for (let step=0; step<60; step++) {
      if (await js(expression)) return;
      await sleep(100);
    }
    assert.fail('Missing: ' + expression);
  };
  const text = value => 'document.body?.innerText.includes(' + JSON.stringify(value) + ')';
  const click = selector => js('document.querySelector(' + JSON.stringify(selector) + ').click()');
  const set = (selector,value) => js('document.querySelector(' + JSON.stringify(selector) + ').value = ' + JSON.stringify(value));
  const submit = () => js('document.querySelector("form").requestSubmit()');
  await css(1440,1000);
  await run('Page.navigate',{url:process.env.APP_URL || 'http://127.0.0.1:8765/'});
  await until(text('Estate overview'));
  await run('Page.getAppManifest');
  assert.equal(new URL((await run('Page.getAppId')).appId).pathname, '/Afterfile/');
  assert(await js(`['.workspace-head h1','.panel-title h2','.brand','.panel-summary','.nav-item','.button.primary','.ledger-field'].every(selector => {
    const style = getComputedStyle(document.querySelector(selector));
    return style.fontFamily.startsWith('Georgia') && style.letterSpacing === 'normal';
  })`));
  await run('DOM.enable');
  await run('CSS.enable');
  assert.equal(await js('document.querySelectorAll(".ledger-row").length'), 3);
  assert(await js('getComputedStyle(document.querySelector(".ledger-toggle")).display === "none"'));
  assert(await js('document.querySelector(".ledger-details [data-action=account]").getClientRects().length > 0'));
  const checkNavigationPlacement = () => js(`(() => {
    const nav = document.querySelector('.bottom-nav');
    const brand = document.querySelector('.brand').getBoundingClientRect();
    const header = document.querySelector('.top');
    const content = document.querySelector('main');
    const contentScrolls = getComputedStyle(content).overflowY === 'auto';
    const placed = contentScrolls ?
      Math.abs(content.getBoundingClientRect().bottom - nav.getBoundingClientRect().top) < 1 &&
        Math.abs(content.getBoundingClientRect().top - header.getBoundingClientRect().bottom) < 1 &&
        content.scrollWidth <= content.clientWidth :
      getComputedStyle(nav).position === 'fixed';
    return placed &&
      getComputedStyle(nav).backgroundColor === getComputedStyle(header).backgroundColor &&
      !header.innerText.includes('Local plan') &&
      Math.abs(nav.getBoundingClientRect().bottom - innerHeight) < 1 &&
      Math.abs(brand.left + brand.width / 2 - document.documentElement.clientWidth / 2) < 1;
  })()`);
  assert(await checkNavigationPlacement());
  assert.equal(await js('Array.from(document.querySelectorAll(".bottom-nav a")).filter(link => link.getClientRects().length).length'), 7);
  assert(await js('getComputedStyle(document.querySelector(".menu-toggle")).display === "none"'));
  assert(await js('!document.querySelector(".hero")'));
  assert.equal(await js('document.querySelectorAll(".finding").length'), 2);
  assert.equal(await js('document.querySelectorAll(".finding-items li").length'), 5);
  assert.equal(await js('document.querySelectorAll(".finding [data-action=account]").length'), 0);
  await js('location.hash = "readiness"');
  await until(text('Readiness checklist'));
  assert.equal(await js('document.querySelectorAll(".finding [data-action=account]").length'), 2);
  await js('location.hash = "guide"');
  await until(text('Showing 6 of 25 providers'));
  const providerNames = () => js('Array.from(document.querySelectorAll(".policy h2"), heading => heading.textContent)');
  const alphabetical = names => assert.deepEqual(names, [...names].sort((a,b) => a.localeCompare(b, 'en')));
  const directoryImage = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/redesign-directory.png', Buffer.from(directoryImage.data, 'base64'));
  const firstBatch = ['Apple iCloud','Bank of America','Box','Charles Schwab','Chase','Coinbase'];
  assert.deepEqual(await providerNames(), firstBatch);
  await click('[data-action="more-providers"]');
  await until(text('Showing 12 of 25 providers'));
  assert(await js('document.activeElement.closest(".policy").textContent.includes("Discord")'));
  for (const count of [18, 24, 25]) {
    await click('[data-action="more-providers"]');
    const names = await providerNames();
    assert.equal(names.length, count);
    alphabetical(names);
  }
  const guideSearch = async value => {
    await set('[data-filter="p"]',value);
    await js(`document.querySelector('[data-filter="p"]').dispatchEvent(new Event("input",{bubbles:true}))`);
  };
  await guideSearch('X');
  const xResults = await providerNames();
  assert(xResults.includes('X'));
  alphabetical(xResults);
  await guideSearch('Twitter');
  assert.equal(await js('document.querySelector(".policy h2").textContent'), 'X');
  await guideSearch('');
  await set('[data-filter="policyCategory"]','Financial');
  await js(`document.querySelector('[data-filter="policyCategory"]').dispatchEvent(new Event("change",{bubbles:true}))`);
  await until(text('Showing 6 of 8 providers'));
  await click('[data-action="more-providers"]');
  assert.deepEqual(await providerNames(), ['Bank of America','Charles Schwab','Chase','Coinbase','Fidelity','PayPal','Robinhood','Venmo']);
  assert.equal(await js('document.querySelectorAll(".policy .badge.done").length'), 8);
  assert(await js('Array.from(document.querySelectorAll(".policy p")).some(item => item.textContent.includes("Digital payments"))'));
  await click('[data-action="policy"][data-id="paypal"]');
  await until(text('Last checked 2026-11-30'));
  assert(await js('document.querySelector("dialog a").href.endsWith("deceased-relative-help220")'));
  await click('dialog [data-action="close"]');
  await guideSearch('BofA');
  assert.equal(await js('document.querySelector(".policy h2").textContent'), 'Bank of America');
  await guideSearch('retirement');
  await until(`JSON.stringify(Array.from(document.querySelectorAll('.policy h2'), node=>node.textContent)) === JSON.stringify(['Charles Schwab','Fidelity'])`);
  assert.deepEqual(await js('Array.from(document.querySelectorAll(".policy h2"), heading => heading.textContent)'), ['Charles Schwab','Fidelity']);
  await guideSearch('');
  await set('[data-filter="policyCategory"]','');
  await js(`document.querySelector('[data-filter="policyCategory"]').dispatchEvent(new Event("change",{bubbles:true}))`);
  await js('location.hash = "overview"');
  await until(text('Estate overview'));
  await until('!!navigator.serviceWorker.controller');
  const screenshot = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/overview.png', Buffer.from(screenshot.data, 'base64'));
  for (const width of [320,375,768,900,951,1024,1221,1440]) {
    await css(width);
    for (const page of ['overview','accounts','guide','readiness','review','contacts','settings']) {
      await js('location.hash = ' + JSON.stringify(page));
      await until('!!document.querySelector("main h1") && location.hash === ' + JSON.stringify('#' + page));
      await sleep(35);
      const overflow = await js(`document.documentElement.scrollWidth <= innerWidth ? [] :
        [...document.querySelectorAll('.top-inner, .top-inner > *, .top-actions > *, main > *')].map(node => {
          const rect = node.getBoundingClientRect();
          return [node.className, Math.round(rect.left), Math.round(rect.right), node.scrollWidth];
        })`);
      assert.deepEqual(overflow, [], page + ' overflow at ' + width);
      assert(await checkNavigationPlacement(), page + ' navigation or brand placement at ' + width);
    }
  }
  await css(375,820);
  await js('location.hash = "overview"');
  await until(text('Estate overview'));
  const mobile = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/mobile.png', Buffer.from(mobile.data,'base64'));
  assert(await checkNavigationPlacement());
  assert(await js('getComputedStyle(document.querySelector(".ledger-columns")).display === "none"'));
  assert(await js(`Array.from(document.querySelectorAll('.ledger-row')).every(row =>
    row.getBoundingClientRect().height < 76 && getComputedStyle(row.querySelector('.ledger-details')).display === 'none')`));
  const rowTap = await js(`(() => {
    const row = document.querySelector('.ledger-toggle').getBoundingClientRect();
    return {x:Math.round(row.left + 8), y:Math.round(row.top + row.height / 2)};
  })()`);
  assert(await js(`document.elementFromPoint(${rowTap.x},${rowTap.y}).closest('.ledger-toggle') !== null`));
  await run('Input.dispatchMouseEvent',{type:'mousePressed',...rowTap,button:'left',clickCount:1});
  await run('Input.dispatchMouseEvent',{type:'mouseReleased',...rowTap,button:'left',clickCount:1});
  assert(await js(`(() => {
    const row = document.querySelector('.ledger-row');
    return row.querySelector('.ledger-toggle').getAttribute('aria-expanded') === 'true' &&
      row.querySelector('.ledger-details').innerText.includes('Maya Rivera') &&
      row.querySelector('.ledger-details [data-action=account]').getClientRects().length;
  })()`));
  const expandedInventory = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/expanded-inventory-mobile.png',Buffer.from(expandedInventory.data,'base64'));
  await click('.ledger-toggle');
  assert.equal(await js('getComputedStyle(document.querySelector(".ledger-details")).display'), 'none');
  assert.equal(await js('Array.from(document.querySelectorAll(".bottom-nav a")).filter(link => link.getClientRects().length).length'), 4);
  const scrollLayout = () => js(`(() => {
    const content = document.querySelector('main');
    const top = document.querySelector('.top').getBoundingClientRect();
    const nav = document.querySelector('.bottom-nav').getBoundingClientRect();
    return {bars:[top.top,top.bottom,nav.top,nav.bottom], windowTop:scrollY,
      mainTop:content.scrollTop, mainMax:content.scrollHeight-content.clientHeight,
      containment:getComputedStyle(content).overscrollBehaviorY,
      viewportHeight:innerHeight, width:innerWidth};
  })()`);
  const checkTouchScroll = async (width, height) => {
    await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:height});
    await run('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await js('location.hash = "guide"');
    await until(text('Policy guide'));
    while (await js('!!document.querySelector("[data-action=more-providers]")')) await click('[data-action="more-providers"]');
    await js('document.querySelector("main").scrollTop=0');
    const initial = await scrollLayout();
    assert.equal(initial.containment,'none');
    assert(initial.mainMax > 300);
    const swipe = async yDistance => {
      const x = Math.floor(width/2);
      const startY = Math.floor(height/2);
      await run('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:startY}]});
      for (let step=1;step<=10;step++) {
        await run('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:startY+yDistance*step/10}]});
        await sleep(20);
      }
      await run('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await js('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
    };
    const sameBars = actual => {
      assert.deepEqual(actual.bars,initial.bars);
      assert.equal(actual.windowTop,0);
    };
    await swipe(150);
    let current = await scrollLayout();
    assert.equal(current.mainTop,0,'top edge swipe');
    sameBars(current);
    await swipe(-200);
    await until('document.querySelector("main").scrollTop > 0');
    current = await scrollLayout();
    sameBars(current);
    await js('document.querySelector("main").scrollTop=document.querySelector("main").scrollHeight');
    await swipe(-180);
    current = await scrollLayout();
    assert.equal(current.mainTop,current.mainMax,'bottom edge swipe');
    sameBars(current);
    await click('nav a[href="#overview"]');
    await until(text('Estate overview'));
    assert.equal((await scrollLayout()).mainTop,0,'scroll reset on navigation');
  };
  await checkTouchScroll(390,820);
  await checkTouchScroll(852,390);
  await run('Emulation.setTouchEmulationEnabled',{enabled:false});
  await css(375,820);
  await js('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  const menu = '[data-action="menu"]';
  await click(menu);
  assert.equal(await js('document.querySelector(".menu-toggle").getAttribute("aria-expanded")'), 'true');
  const openNavigation = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/bottom-navigation-more.png', Buffer.from(openNavigation.data,'base64'));
  await js('document.dispatchEvent(new KeyboardEvent("keydown", {key:"Escape", bubbles:true}))');
  assert.deepEqual(await js(`({
    focused:document.activeElement.classList.contains("menu-toggle"),
    open:document.querySelector(".bottom-nav").classList.contains("open")
  })`),{focused:true,open:false});
  await click(menu);
  await click('nav a[href="#settings"]');
  await until(text('Backup and restore') + ' && ' + text('Your plan is stored in this browser.'));
  assert(await js('document.querySelector(".menu-toggle").classList.contains("has-current")'));
  assert.equal(await js('document.querySelector(".menu-toggle").getAttribute("aria-expanded")'), 'false');
  await click(menu);
  assert.equal(await js('document.querySelector(".nav-extra a[aria-current=page]").hash'), '#settings');
  await click('nav a[href="#contacts"]');
  await until('location.hash === "#contacts"');
  await click('.brand');
  await until(text('Estate overview'));
  await click('[data-action="personal"]');
  await until(text('Your inventory is empty'));
  await click('nav a[href="#review"]');
  await until(text('Add an account to start'));
  assert(await js('document.querySelector("nav a[aria-current=page]").textContent.includes("Plan review")'));
  await js('location.hash = "contacts"');
  await until(text('No contacts yet'));
  assert.equal(await js('document.querySelectorAll("main [data-action=contact]").length'), 1);
  await click('[data-action="contact"]');
  await set('[name="name"]','Ada Example');
  await submit();
  await until(text('Ada Example'));
  await js('location.hash = "accounts"');
  await until(text('Add your first account'));
  assert.equal(await js('document.querySelectorAll("main [data-action=account]").length'), 1);
  await click('[data-action="account"]');
  assert.equal(await js('document.querySelectorAll("fieldset.form-group").length'), 2);
  assert(await js(`Array.from(document.querySelectorAll('dialog input, dialog select, dialog textarea, dialog button'))
    .every(control => getComputedStyle(control).fontFamily.startsWith('Georgia'))`));
  assert.equal(await js('document.querySelector("[data-custom-provider]").hidden'), false);
  await set('[name="name"]','Family photos');
  assert.deepEqual(await js('Array.from(document.querySelector("[name=policy]").options).slice(1).map(option => option.textContent)'), firstBatch);
  await set('[data-provider-search]','ProtonMail');
  await js('document.querySelector("[data-provider-search]").dispatchEvent(new Event("input",{bubbles:true}))');
  assert.equal(await js('document.querySelector("[name=policy]").options[1].value'), 'proton');
  await set('[name="policy"]','proton');
  await set('[data-provider-search]','');
  await js('document.querySelector("[data-provider-search]").dispatchEvent(new Event("input",{bubbles:true}))');
  assert.equal(await js('document.querySelector("[name=policy]").value'), 'proton');
  assert.deepEqual(await js('Array.from(document.querySelector("[name=policy]").options).slice(1).map(option => option.textContent)'), [...firstBatch, 'Proton Mail']);
  await set('[data-provider-search]','iCloud');
  await js('document.querySelector("[data-provider-search]").dispatchEvent(new Event("input",{bubbles:true}))');
  await set('[name="policy"]','apple');
  await js('document.querySelector("[name=policy]").dispatchEvent(new Event("change", {bubbles:true}))');
  assert.equal(await js('document.querySelector("[data-custom-provider]").hidden'), true);
  await set('[name="disposition"]','Preserve');
  await set('[name="notes"]','Keep the annual family albums.');
  const accountCategory = async value => {
    await set('[name="category"]',value);
    await js('document.querySelector("[name=category]").dispatchEvent(new Event("change",{bubbles:true}))');
  };
  await accountCategory('Cloud storage');
  await click('.account-checklist summary');
  assert(await js('document.querySelector("[data-planning-category]:not([hidden])").textContent.includes("albums")'));
  await click('[value="cloud-recipient"]');
  await accountCategory('Financial');
  assert(await js('document.querySelector("[data-planning-category]:not([hidden])").textContent.includes("beneficiary")'));
  await accountCategory('Cloud storage');
  assert(await js('document.querySelector("[value=cloud-recipient]").checked'));
  await js('document.querySelector("[name=contact]").selectedIndex = 1');
  await submit();
  await until(text('Family photos'));
  const [yesterday, today, later] = await js(`[-1, 0, 20].map(offset => {
    const day = new Date();
    day.setDate(day.getDate() + offset);
    return localReviewDate(day);
  })`);
  assert(await js('validReviewDate("2028-02-29") && !validReviewDate("2029-02-29")'));
  await js('location.hash = "review"');
  await until(text('Unscheduled'));
  await click('[data-action="plan-review"]');
  await until(text('Legacy wishes') + ' && ' + text('Ada Example') + ' && ' + text('Apple iCloud'));
  await click('.review-guidance summary');
  await until(text('What to check with the provider'));
  await set('[name="nextReviewDate"]',yesterday);
  await click('[data-action="save-review-date"]');
  await until(text('Overdue'));
  await click('[data-action="plan-review"]');
  await click('[data-action="mark-plan-reviewed"]');
  await until(text('Last reviewed') + ' && ' + text('Unscheduled'));
  await click('[data-action="plan-review"]');
  assert.equal(await js('document.querySelector("[name=nextReviewDate]").value'), '');
  await set('[name="nextReviewDate"]',later);
  await click('[data-action="mark-plan-reviewed"]');
  await until(text('Upcoming'));
  await js('location.hash = "accounts"');
  await until(text('Account inventory') + ' && ' + text('Family photos'));
  await click('.ledger-toggle');
  await click('.ledger-details [data-action="account"]');
  assert(await js('document.querySelector("[value=cloud-recipient]").checked'));
  await set('[name="asset"]','Annual photo albums');
  await submit();
  await until(text('Account saved.'));
  await js('location.hash = "readiness"');
  await until(text('Review the provider guidance'));
  await click('[data-action="policy"]');
  await click('[data-action="save-policy"]');
  await until(text('Guidance saved'));
  await click('[data-action="policy"]');
  await click('[data-action="review-policy"]');
  await until('!(' + text('Review the provider guidance') + ')');
  await click('[data-task="keep-copy"]');
  await js('location.hash = "guide"');
  await until(text('Refresh catalog'));
  await click('[data-action="refresh"]');
  await until(text('Catalog checked'));
  await run('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await run('Page.reload');
  await until(text('You’re offline.'));
  await click('[data-action="refresh"]');
  await until(text('could not be refreshed'));
  await click('[data-filter="onlySaved"]');
  await until(text('1 provider'));
  await js('location.hash = "accounts"');
  await until(text('Family photos'));
  await click('[data-action="account"]');
  await set('[name="name"]','Offline photos');
  await submit();
  await until(text('Offline photos'));
  await js('location.hash = "review"');
  await until(text('Unscheduled') + ' && ' + text('Upcoming'));
  await click('.review-groups section:last-child [data-action="plan-review"]');
  await set('[name="nextReviewDate"]',today);
  await click('[data-action="save-review-date"]');
  await until(text('Due today'));
  const screen = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/plan-review-mobile.png',Buffer.from(screen.data,'base64'));
  await css(1440,950);
  const wideReview = await run('Page.captureScreenshot',{format:'png'});
  writeFileSync('work/plan-review-desktop.png',Buffer.from(wideReview.data,'base64'));
  await css(375,820);
  await click('.review-groups section:last-child [data-action="plan-review"]');
  await captureDialog('plan-review-dialog');
  await click('dialog [data-action="close"]');
  await run('Page.reload');
  await until(text('Offline photos') + ' && ' + text('Due today') + ' && ' + text('Upcoming'));
  await js('location.hash = "contacts"');
  await until(`!!document.querySelector('[data-action="contact"]:not([data-id=""])')`);
  await click('[data-action="handoff"]');
  await until(text('Handoff for Ada Example'));
  assert(await js(`getComputedStyle(document.querySelector('#dialog-title')).fontFamily.startsWith('Georgia')`));
  await captureDialog('selective-handoff');
  assert.equal(await js('document.querySelectorAll("[name=handoffAccount]:checked").length'), 0);
  await click('[data-action="print-handoff"]');
  await until(text('Select at least one account.'));
  assert(await js('document.querySelector("[name=handoffInstructions]").disabled'));
  await click('.handoff-choice:first-child [name="handoffAccount"]');
  const handoffOutput = () => js(`(() => {
    const print = window.print;
    let output;
    window.print = () => {
      const handoff = document.querySelector('.print-summary');
      output = handoff.innerText;
      window.lastHandoffMarkup = handoff.outerHTML;
    };
    document.querySelector('[data-action=print-handoff]').click();
    window.print = print;
    return output;
  })()`);
  const disclaimer = 'For planning and informational purposes only. This summary records the account owner’s preferences. Before accessing an account, requesting records, or transferring assets, confirm your authority under applicable law and follow the provider’s current process. Consult a qualified professional for legal, tax, or financial advice about your situation.';
  const verifyDisclaimer = (output, firstAccount) => {
    assert(output.includes(disclaimer));
    assert.equal(output.split(disclaimer).length, 2);
    assert(output.indexOf(disclaimer) < output.indexOf(firstAccount));
  };
  await run('Emulation.setEmulatedMedia', {media:'print'});
  const accountOnly = await handoffOutput();
  await run('Emulation.setEmulatedMedia', {media:''});
  verifyDisclaimer(accountOnly, 'Family photos');
  assert(accountOnly.includes('Family photos') && accountOnly.includes('Prepared for Ada Example'));
  assert(!accountOnly.includes('Offline photos') && !accountOnly.includes('Keep the annual family albums.'));
  await click('[name="handoffInstructions"]');
  const withInstructions = await handoffOutput();
  assert(withInstructions.includes('Keep the annual family albums.') && !withInstructions.includes('Offline photos'));
  assert(withInstructions.includes('Planned action') && withInstructions.includes('Instructions'));
  const printHandoffPdf = async name => {
    await js('document.body.insertAdjacentHTML("beforeend", window.lastHandoffMarkup)');
    const pdf = await run('Page.printToPDF',{printBackground:true,displayHeaderFooter:false,preferCSSPageSize:true});
    writeFileSync('work/' + name + '.pdf', Buffer.from(pdf.data,'base64'));
    await js('document.querySelector(".print-handoff").remove()');
  };
  await click('.handoff-choice:last-child [name="handoffAccount"]');
  await handoffOutput();
  await printHandoffPdf('handoff-standard');
  await js(`(() => {
    const account = state.accounts.find(item => item.name === 'Family photos');
    window.originalTestNote = account.notes;
    account.notes = Array.from({length:53}, (_, i) =>
      'Archive item ' + (i + 1) + ' is in the labeled family photo folder.').join(String.fromCharCode(10));
  })()`);
  await handoffOutput();
  await printHandoffPdf('handoff-long');
  await js("state.accounts.find(item => item.name === 'Family photos').notes = window.originalTestNote");
  await click('.handoff-choice:first-child [name="handoffAccount"]');
  assert(await js('document.querySelector("[name=handoffInstructions]").disabled && !document.querySelector("[name=handoffInstructions]").checked'));
  await click('dialog [data-action="close"]');
  await click('[data-action="contact"]:not([data-id=""])');
  await click('[data-action="delete-contact"]');
  await click('[data-action="confirm-delete-contact"]');
  await until(text('No contacts yet'));
  await js('location.hash = "accounts"');
  await until(text('Offline photos'));
  assert(!(await js(text('Ada Example'))));
  await js('location.hash = "settings"');
  await until(text('Download JSON'));
  const exported = await js(`(() => {
    const original = URL.createObjectURL;
    URL.createObjectURL = blob => { window.testExport = blob.text(); return 'blob:fake'; };
    const originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = () => {};
    document.querySelector('[data-action=export]').click();
    URL.createObjectURL = original;
    HTMLAnchorElement.prototype.click = originalClick;
    return window.testExport;
  })()`);
  const plan = JSON.parse(exported);
  assert.equal(plan.accounts[0].name,'Offline photos');
  const family = plan.accounts.find(account => account.name === 'Family photos');
  assert.equal(family.notes,'Keep the annual family albums.');
  assert.equal(family.asset,'Annual photo albums');
  assert.deepEqual(family.planningSteps,['cloud-recipient']);
  assert.equal(family.nextReviewDate,later);
  assert.equal(family.lastPlanReview,today);
  assert.equal(plan.accounts[0].nextReviewDate,today);
  assert.equal(family.contact,'');
  assert(plan.tasks.includes('keep-copy'));
  const printed = await js(`(() => {
    const original = window.print;
    window.print = () => { window.testPrint = document.querySelector('.print-summary').innerText; };
    document.querySelector('[data-action=print]').click();
    window.print = original;
    return window.testPrint;
  })()`);
  assert(printed.includes('Keep the annual family albums.'));
  verifyDisclaimer(printed, 'Offline photos');
  await click('[data-action="delete-plan"]');
  await click('[data-action="confirm-delete-plan"]');
  await js('location.hash = "accounts"');
  await until(text('Add your first account'));
  await js('location.hash = "settings"');
  await until(text('Restore from JSON'));
  const selectBackup = async json => {
    await click('[data-action="restore"]');
    await js(`(() => {
      const input = document.querySelector('[data-backup-file]');
      const data = new DataTransfer();
      data.items.add(new File([${JSON.stringify(json)}], 'backup.json', {type:'application/json'}));
      input.files = data.files;
      input.dispatchEvent(new Event('change', {bubbles:true}));
    })()`);
  };
  const storedPlan = () => js('JSON.parse(localStorage.getItem("dln.personal.v1"))');
  await selectBackup('invalid');
  await until(text('This file is not valid JSON.'));
  assert.equal((await storedPlan()).accounts.length, 0);
  await click('dialog [data-action="close"]');
  await selectBackup(JSON.stringify({...plan, formatVersion:2}));
  await until(text('format version this app cannot restore'));
  assert.equal((await storedPlan()).accounts.length, 0);
  await click('dialog [data-action="close"]');
  const backup = structuredClone(plan);
  delete backup.accounts[0].planningSteps;
  backup.contacts.push({id:'example-contact',name:'Restored contact',role:'Family',notes:''});
  backup.accounts[1].contact = 'example-contact';
  await selectBackup(JSON.stringify(backup));
  await until(text('Preview backup') + ' && ' + text('Restored contact'));
  await captureDialog('backup-preview');
  assert.equal((await storedPlan()).accounts.length, 0);
  await click('dialog [data-action="close"]');
  assert.equal((await storedPlan()).accounts.length, 0);
  await selectBackup(JSON.stringify(backup));
  await until(text('Preview backup'));
  await click('[data-action="merge-backup"]');
  await until(text('Backup restored.'));
  const restored = await storedPlan();
  assert.equal(restored.accounts.length, 2);
  assert.equal(restored.contacts[0].id, 'example-contact');
  assert.equal(restored.accounts[1].contact, 'example-contact');
  assert.deepEqual(restored.accounts[1].planningSteps, ['cloud-recipient']);
  assert.equal(restored.accounts[1].nextReviewDate,later);
  assert.equal(restored.accounts[1].lastPlanReview,today);
  assert(restored.savedPolicies.apple);
  backup.accounts[1].notes = 'Replacement note';
  await selectBackup(JSON.stringify(backup));
  await until(text('3 matching records'));
  await click('[data-action="merge-backup"]');
  await until('!document.querySelector("dialog").open');
  assert.deepEqual(await storedPlan(), restored);
  await selectBackup(JSON.stringify(backup));
  await until(text('Preview backup'));
  await click('[data-action="replace-backup"]');
  await until(text('Replace this plan'));
  await click('[data-action="confirm-replace-backup"]');
  await until(text('Plan replaced from backup.'));
  assert.equal((await storedPlan()).accounts[1].notes, 'Replacement note');
  await run('Page.reload');
  await until(text('Restore from JSON'));
  assert.equal((await storedPlan()).accounts[1].notes, 'Replacement note');

  // Authenticated backup round trip, wrong password, tampering, and UI restore.
  const encrypted = await js(`backupCrypto.encrypt({formatVersion:1, exportedAt:new Date().toISOString(), workspace:'personal', ...state}, 'a long test password')`);
  assert.equal(await js(`backupCrypto.decrypt(${JSON.stringify(encrypted)}, 'a long test password').then(plan => plan.accounts.length)`), 2);
  assert(await js(`backupCrypto.decrypt(${JSON.stringify(encrypted)}, 'wrong').then(() => false, () => true)`));
  const tampered = {...encrypted, ciphertext: (encrypted.ciphertext[0] === 'A' ? 'B' : 'A') + encrypted.ciphertext.slice(1)};
  assert(await js(`backupCrypto.decrypt(${JSON.stringify(tampered)}, 'a long test password').then(() => false, () => true)`));
  await click('[data-action="restore"]');
  await set('[name=backupPassword]', 'a long test password');
  await js(`(() => {
    const input = document.querySelector('[data-backup-file]');
    const data = new DataTransfer();
    data.items.add(new File([JSON.stringify(${JSON.stringify(encrypted)})], 'encrypted.json'));
    input.files = data.files; input.dispatchEvent(new Event('change', {bubbles:true}));
  })()`);
  await until(text('Preview backup'));
  await click('[data-action=close]');

  // A real second tab changes the record while an edit is open.
  await js("location.hash = '#accounts'");
  await until('document.querySelector("[data-action=account]")');
  await click('[data-action=account]');
  const other = await cdp('Target.createTarget', {url:process.env.APP_URL || 'http://127.0.0.1:8765/'});
  const attached = await cdp('Target.attachToTarget', {targetId:other.targetId, flatten:true});
  for (let attempt=0; attempt<60; attempt++) {
    const result = await cdp('Runtime.evaluate', {expression:"location.origin === 'http://127.0.0.1:8765'", returnByValue:true}, attached.sessionId);
    if (result.result.value) break;
    await sleep(100);
  }
  await cdp('Runtime.evaluate', {expression:`localStorage.setItem('dln.personal.v1', JSON.stringify({...JSON.parse(localStorage.getItem('dln.personal.v1')), tasks:['talk-contact']}))`}, attached.sessionId);
  await until(text('This plan changed in another tab.'));
  await set('[name=name]', 'Stale edit');
  await submit();
  await until(text('Close this dialog and reopen it'));
  assert.deepEqual((await storedPlan()).tasks, ['talk-contact']);
  await click('[data-action=close]');
  await cdp('Target.closeTarget', {targetId:other.targetId});

  // Quota failures leave persisted data intact.
  const beforeQuota = await storedPlan();
  await click('[data-action=account]');
  await set('[name=name]', 'Must not persist');
  await js(`window.realSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function(){ throw new DOMException('Full','QuotaExceededError'); }`);
  await submit();
  await until(text('Your change could not be saved.'));
  await js('Storage.prototype.setItem = window.realSetItem');
  assert.deepEqual(await storedPlan(), beforeQuota);
  await click('[data-action=close]');

  // Malformed storage remains byte-for-byte intact and can be replaced explicitly.
  await js(`localStorage.setItem('dln.personal.v1', '{"accounts":broken'); location.reload()`);
  await until(text('Recover your plan'));
  assert.equal(await js("localStorage.getItem('dln.personal.v1')"), '{"accounts":broken');
  assert(await js("!!document.querySelector('[data-action=recovery-export]')"));
  await selectBackup(JSON.stringify(backup));
  await until(text('Preview backup'));
  await click('[data-action=merge-backup]');
  await until(text('Backup restored.'));
  assert.equal((await storedPlan()).accounts.length, 2);

  // Unsupported versions also preserve the original, and version 1 is migrated on save.
  await js(`localStorage.setItem('dln.personal.v1', JSON.stringify({...state, storageVersion:99})); location.reload()`);
  await until(text('Recover your plan'));
  assert.equal((await storedPlan()).storageVersion, 99);
  await js(`localStorage.setItem('dln.personal.v1', ${JSON.stringify(JSON.stringify(backup))}); location.hash='#overview'; location.reload()`);
  await until(text('Estate overview'));
  await js("location.hash='#accounts'");
  await until('document.querySelector("[data-action=account]")');
  await click('[data-action=account]');
  await set('[name=name]', '<img src=x onerror=alert(1)>');
  await submit();
  await until('!document.querySelector("dialog").open');
  assert(await js("document.body.innerText.includes('<img src=x onerror=alert(1)>')"));
  assert(await js('!document.querySelector("main img[src=x]")'));
  assert.equal((await storedPlan()).storageVersion, 1);

  await js("location.hash='#overview'");
  await until(text('Estate overview'));
  // Cached shell supports a genuine offline reload.
  await until('!!navigator.serviceWorker.controller');
  await run('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await run('Page.reload');
  await until(text('Estate overview'));
  await run('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:0,uploadThroughput:0});

  // Upgrade from a previous active worker and cache while retaining the saved plan.
  const beforeUpgrade = await storedPlan();
  await js(`navigator.serviceWorker.register('__previous-sw.js', {scope:'./'})`);
  await until(`navigator.serviceWorker.controller?.scriptURL.endsWith('/__previous-sw.js')`);
  assert(await js(`caches.has('afterfile:' + new URL('./', location.href).href + ':previous')`));
  await run('Page.reload');
  await until(`navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js')`);
  await until(`caches.has('afterfile:' + new URL('./', location.href).href + ':previous').then(found=>!found)`);
  assert.deepEqual(await storedPlan(),beforeUpgrade);

  assert(await js(`(async () => {
    const image = new Image(); image.src='icon-512.png'; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width=canvas.height=512;
    const context=canvas.getContext('2d'); context.drawImage(image,0,0);
    const pixels=context.getImageData(0,0,512,512).data;
    for(let y=0;y<512;y++) for(let x=0;x<512;x++){
      const i=(y*512+x)*4;
      if(pixels[i]>80 && Math.hypot(x-256,y-256)>204.8) return false;
    }
    return true;
  })()`));

  // The portable logo contains paths, with no runtime font dependency.
  assert(await js(`fetch('afterfile.svg').then(r=>r.text()).then(s=>!s.includes('<text') && s.includes('<path'))`));
  console.log('Passed recovery, schema compatibility, stale-tab conflicts, storage quota, encrypted restore, wrong passwords, tampering, escaping, and offline reload.');
  assert.deepEqual(errors,[]);
  console.log('Passed Chrome mobile inventory disclosure, desktop inventory, portrait and landscape scrolling, and review, backup, policy, and handoff workflows.');
} finally {
  chrome.kill();
}
