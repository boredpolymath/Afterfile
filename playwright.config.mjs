import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests/cross-browser', timeout:60000, workers:1,
  use:{baseURL:'http://127.0.0.1:8766', viewport:{width:1280,height:900}},
  webServer:{command:'python3 -m http.server 8766 --bind 127.0.0.1',url:'http://127.0.0.1:8766',reuseExistingServer:false},
  projects:[
    {name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}}},
    {name:'firefox',use:{browserName:'firefox'}},
    {name:'webkit',use:{browserName:'webkit'}}
  ]
});
