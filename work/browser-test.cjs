/* Real Chromium/WebGL smoke test. Run from any directory with Playwright installed:
   node work/browser-test.cjs (optionally CHROMIUM_EXECUTABLE=/path/to/chrome). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const output = path.resolve(process.env.BROWSER_ARTIFACTS || path.join(root, 'browser-artifacts'));
fs.mkdirSync(output, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'));
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html);
  } else { res.writeHead(404); res.end(); }
});

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    });
    for (const [name, opts] of [
      ['mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
      ['desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }]
    ]) {
      const context = await browser.newContext(opts);
      try {
        await context.addInitScript(() => {
          // Observe successful calls to genuine WebGL APIs; never substitute a renderer.
          window.__wavegBrowser = { draws: {}, lost: [] };
          const contexts = new WeakMap();
          const getContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (...args) {
            const gl = getContext.apply(this, args);
            if (gl && /^webgl|experimental-webgl/.test(args[0])) contexts.set(this, gl);
            return gl;
          };
          window.__wavegContext = canvas => contexts.get(canvas);
          for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
            for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
              const original = proto[method];
              if (typeof original !== 'function') continue;
              proto[method] = function (...args) {
                const ret = original.apply(this, args);
                const id = this.canvas.id;
                if (id) window.__wavegBrowser.draws[id] = (window.__wavegBrowser.draws[id] || 0) + 1;
                return ret;
              };
            }
          }
          document.addEventListener('webglcontextlost', e => {
            if (e.target.id) window.__wavegBrowser.lost.push(e.target.id);
          }, true);
        });
        const page = await context.newPage();
        const issues = [];
        page.setDefaultTimeout(60000);
        page.on('pageerror', error => issues.push('pageerror: ' + error.stack));
        page.on('console', message => {
          if (message.type() === 'error') issues.push('console: ' + message.text());
        });
        page.on('requestfailed', request => issues.push('request: ' + request.url() + ' ' + request.failure()?.errorText));
        const shot = label => page.screenshot({ path: path.join(output, name + '-' + label + '.png'), timeout: 30000 });
        const pressed = async (selector, value) => assert.equal(await page.locator(selector).getAttribute('aria-pressed'), String(value), selector);
        const show = selector => page.locator(selector).waitFor({ state: 'visible' });
        const click = async selector => {
          const target = page.locator(selector);
          await target.scrollIntoViewIfNeeded();
          if (opts.hasTouch) await target.tap();
          else await target.click();
        };
        const hide = selector => page.locator(selector).waitFor({ state: 'hidden' });
        const visibleCanvas = async id => {
          await show('#' + id);
          const before = await page.evaluate(key => window.__wavegBrowser.draws[key] || 0, id);
          await page.waitForFunction(({ key, count }) => window.__wavegBrowser.draws[key] > count,
            { key: id, count: before }, { timeout: 60000 });
          const info = await page.locator('#' + id).evaluate(canvas => {
            // Inspect the original renderer-created context without probing new context types.
            const gl = window.__wavegContext(canvas);
            const debug = gl?.getExtension('WEBGL_debug_renderer_info');
            const vendor = gl?.getParameter(debug ? debug.UNMASKED_VENDOR_WEBGL : gl.VENDOR);
            const renderer = gl?.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
            return { width: gl?.drawingBufferWidth, height: gl?.drawingBufferHeight, lost: gl?.isContextLost(),
              version: gl?.getParameter(gl.VERSION), vendor, renderer,
              software: /swiftshader|llvmpipe|software/i.test(renderer || ''),
              pixels: canvas.getBoundingClientRect().width };
          });
          assert(info.width > 0 && info.height > 0 && info.pixels > 0 && info.lost === false, JSON.stringify(info));
          assert.match(info.version, /WebGL/);
          const frames = await page.evaluate(key => new Promise(resolve => {
            let first, previous, samples = [], prior = window.__wavegBrowser.draws[key] || 0;
            const sample = now => {
              if (first === undefined) first = now;
              const draws = window.__wavegBrowser.draws[key] || 0;
              if (draws > prior) {
                if (previous !== undefined && now > previous) samples.push(now - previous);
                previous = now;
              }
              prior = draws;
              if (samples.length >= 5 || now - first > 5000) {
                resolve({ sampledFrameIntervals: samples.length,
                  meanFrameIntervalMs: samples.length ? samples.reduce((sum, n) => sum + n, 0) / samples.length : null });
              } else requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
          }), id);
          assert(frames.sampledFrameIntervals > 0, 'no advancing rendered frames');
          console.log(name, id, JSON.stringify({ ...info, ...frames,
            note: 'Observed frame intervals in headless software WebGL; not hardware GPU timing.' }));
        };
        try {
          await page.goto(address, { waitUntil: 'load', timeout: 60000 });
          await page.waitForFunction(() => window.WL && window.WLW && window.WLLayout, undefined, { timeout: 60000 });
          assert.equal(await page.locator('#v16brand strong').innerText(), 'WAVEG');
          assert(await page.locator('#v16brand img').evaluate(img => img.complete && img.naturalWidth > 0 && img.src.startsWith('data:image/')));
          await show('#v16brand img');
          await pressed('#v16glass', true);
          if(opts.hasTouch){
            const nav=await page.evaluate(()=>{
              const t=document.getElementById('tabs'), b=t.querySelector('[data-lab="E"]').getBoundingClientRect(),r=t.getBoundingClientRect();
              return {justify:getComputedStyle(t).justifyContent,scrollWidth:t.scrollWidth,clientWidth:t.clientWidth,buttonLeft:b.left,navLeft:r.left,buttonRight:b.right,navRight:r.right};
            });
            assert(['flex-start','flow-start','start'].includes(nav.justify)&&nav.scrollWidth>nav.clientWidth&&nav.buttonLeft>=nav.navLeft&&nav.buttonRight<=nav.navRight,JSON.stringify(nav));
          }
          await visibleCanvas('c');
          await shot('glass-em');

          await click('#v16dock');
          await pressed('#v16dock', true);
          await page.waitForFunction(() => document.body.classList.contains('docked-layout') && window.WLLayout.rect().width > 0);
          if (await page.locator('#v16instruments').getAttribute('aria-pressed') !== 'true') await click('#v16instruments');
          await show('#v16right');
          await visibleCanvas('c');
          // Real layout check: charts must be in the instrument rail rather than fixed to viewport.
          const chartLayout = await page.evaluate(() => [...document.querySelectorAll('#v16right canvas')].map(cv => {
            const box=cv.getBoundingClientRect(), host=document.getElementById('v16right').getBoundingClientRect();
            return {id:cv.id,position:getComputedStyle(cv).position,width:box.width,railWidth:host.width};
          }));
          assert(chartLayout.filter(x=>x.width>0).length>2 && chartLayout.every(x=>x.position!=='fixed' && x.width<=x.railWidth+1), JSON.stringify(chartLayout));
          await shot('docked-em');
          await click('#v16glass');
          await pressed('#v16glass', true);

          if (!(await page.locator('#v16instruments').getAttribute('aria-pressed') === 'true')) await click('#v16instruments');
          await show('#v16min');
          await click('#v16min');
          assert.equal(await page.locator('#v16min').getAttribute('aria-expanded'), 'false');
          await show('#eb .emini');
          for (const key of ['R', 'T', 'A', 'S']) {
            await show('#eb [data-mini="' + key + '"]');
            assert((await page.locator('#eb [data-mini="' + key + '"] b').innerText()).trim(), 'empty compact metric ' + key);
          }
          await shot('glass-compact-em');

          await click('#tabs [data-lab="W"]');
          await page.waitForFunction(() => window.LAB === 'W');
          await hide('#labE');
          assert(await page.evaluate(()=>document.getElementById('w_sc').value===window.WLW.P.sc),'Water scenario selector must reflect the live geometry');
          await visibleCanvas('w_c');
          await show('#eb .emini');
          await shot('glass-water');
          await click('#w_workbench');
          await show('#water-workbench');
          const waterCharts=await page.evaluate(()=>[...document.querySelectorAll('#water-workbench canvas')].map(cv=>({
            id:cv.id,position:getComputedStyle(cv).position,width:cv.getBoundingClientRect().width,
            panelWidth:document.getElementById('water-workbench').getBoundingClientRect().width
          })));
          assert(waterCharts.length===3&&waterCharts.every(x=>x.position==='static'&&x.width>0&&x.width<=x.panelWidth), JSON.stringify(waterCharts));
          await shot('water-field-explorer');
          await click('#w_closebox');
          await hide('#water-workbench');
          await click('#tabs [data-lab="E"]');
          await page.waitForFunction(() => window.LAB === 'E');
          await hide('#labW');
          await visibleCanvas('c');
          await click('#v16min');
          assert.equal(await page.locator('#v16min').getAttribute('aria-expanded'), 'true');

          // If the experimental GPU evaluator ships, execute the actual isolated float-texture shader.
          // SwiftShader is software WebGL: this checks parity, not hardware acceleration or speed.
          const hasGPU = await page.evaluate(() => !!window.WAVEGGPU);
          if (process.env.REQUIRE_GPU_EVALUATOR === '1') assert(hasGPU, 'GPU evaluator expected in integrated build');
          if (hasGPU) {
            assert.equal(await page.locator('#gpu20run').count(), 1, 'GPU evaluator UI is not integrated');
            await click('#perf19open');
            const header = await page.evaluate(() => {
              const h=document.querySelector('#perf19panel header'),g=document.querySelector('#perf19panel .perf19grid');
              return {pos:getComputedStyle(h).position,pointer:getComputedStyle(h).pointerEvents,bottom:h.getBoundingClientRect().bottom,gridTop:g.getBoundingClientRect().top};
            });
            assert(header.pos==='static'&&header.pointer==='auto'&&header.bottom<=header.gridTop,JSON.stringify(header));
            await page.locator('#gpu20n').selectOption('64');
            await click('#gpu20run');
            await page.waitForFunction(() => /^(Numerical agreement|Unavailable:)/.test(document.getElementById('gpu20result').textContent),
              undefined, { timeout: 60000 });
            const result = await page.locator('#gpu20result').innerText();
            console.log(name, result);
            await shot('gpu-evaluator');
            assert.match(result, /^Numerical agreement PASS/);
            await click('#perf19close');
            await hide('#perf19panel');
          } else {
            console.log(name, 'GPU evaluator not present in this build');
          }

          const observed = await page.evaluate(() => window.__wavegBrowser);
          assert.deepEqual(observed.lost, [], 'live canvases lost WebGL context');
          assert.deepEqual(issues, [], 'browser errors');
          console.log(name, 'real WebGL/browser smoke PASS', JSON.stringify(observed.draws));
        } catch (error) {
          console.error(name, issues);
          await shot('failure').catch(() => {});
          throw error;
        }
      } finally { await context.close(); }
    }
  } finally {
    try { if (browser) await browser.close(); } finally { server.close(); }
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
