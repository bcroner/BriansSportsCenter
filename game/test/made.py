# Plays automatically made games in a real browser. Needs GenerativeGaming on 8081 (serving /play) and this folder on 8099.
import json, urllib.request
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'])
    errs = []
    def page(url, w=1280, h=760, ble=None):
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.add_init_script("window.requestAnimationFrame=()=>0")
        if ble: pg.add_init_script(ble)
        pg.goto(url, wait_until='load'); pg.evaluate("T0=1e4;run=(n,dt=.05)=>{for(let i=0;i<n;i++)solmara.tick(dt,T0+=dt*1000)}"); return pg
    def state(): return json.load(urllib.request.urlopen('http://localhost:8081/gaming/state'))
    pg = page('http://localhost:8081/play/'); pg.fill('#minutes', '5'); pg.dispatch_event('#minutes', 'change')
    for craft, name in (('bike', 'biking'), ('walker', 'walking'), ('shell', 'rowing')):
        pg.click(f'#crafts [data-id={craft}]'); assert name in pg.inner_text('#make'); pg.click('#make'); pg.wait_for_function("document.getElementById('link').textContent.includes('new game is ready')", polling=200)
        first = pg.evaluate("solmara.game.id"); pg.evaluate("run(1)"); pg.screenshot(path=f'/tmp/s_{craft}_menu.jpg', type='jpeg', quality=70)
        pg.click('#go'); pg.evaluate("solmara.state.manual = solmara.game.sport==='walk' ? 5.5 : 170; run(20, 4)")
        got = pg.evaluate("[solmara.state.got, solmara.state.travelled, solmara.state.v, solmara.state.seg.label, solmara.state.lead]"); print(craft, pg.evaluate("solmara.game.title"), got, state()); assert got[0] > 0
        pg.screenshot(path=f'/tmp/s_{craft}_play.jpg', type='jpeg', quality=75)
        pg.evaluate("run(40, 8)"); print('  end', pg.evaluate("[solmara.state.got, solmara.game.pickups.goal, solmara.state.seg, solmara.state.t]"), state()); assert pg.evaluate("solmara.state.seg.done") 
        pg.click('#quit'); print('  ', pg.inner_text('#sum').replace('\n', ' ')); pg.click('#again')
        pg.click('#make'); pg.wait_for_function(f"solmara.game.id !== {json.dumps(first)}", polling=200)
    # Without GenerativeGaming: a ready-made example, and the page says so
    pg = page('http://localhost:8099/'); pg.route('http://localhost:8081/**', lambda r: r.abort()); pg.click('#crafts [data-id=walker]'); pg.click('#make'); pg.wait_for_function("document.getElementById('link').textContent.includes('ready-made example')", polling=200)
    n = len(errs); errs[:] = [e for e in errs if 'ERR_FAILED' not in e]; print('offline ok, refused calls', n - len(errs))
    # Across ports
    pg = page('http://localhost:8099/', 390, 800); pg.click('#make'); pg.wait_for_function("document.getElementById('link').textContent.includes('new game is ready')", polling=200); print('phone sideways scroll', pg.evaluate("document.documentElement.scrollWidth>innerWidth")); pg.screenshot(path='/tmp/s_phone.jpg', type='jpeg', quality=70)
    # A pretend treadmill: connecting it makes a walking game by itself
    fake = """Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>({name:'Pretend belt',addEventListener(){},gatt:{connect:async()=>({getPrimaryService:async s=>({getCharacteristic:async c=>{if(c===0x2ad2||c===0x2ad1)throw Object.assign(new Error('none'),{name:'NotFoundError'});return (window.ch=window.ch||{})[c]={wrote:[],addEventListener(_,f){this.f=f},startNotifications:async()=>{},writeValue:async function(v){this.wrote.push([...new Uint8Array(v.buffer||v)])}}}})})}})}});"""
    pg = page('http://localhost:8081/play/', ble=fake); pg.click('#pair'); pg.wait_for_function("solmara.game && solmara.game.sport==='walk'", polling=200); pg.click('#slope'); pg.click('#go')
    belt = "for(let i=0;i<%d;i++){solmara.live.at=T0;solmara.live.belt=true;solmara.live.speed=%s;performance.now=()=>T0;run(1, .5)}"
    pg.evaluate(belt % (40, 4.8)); v = pg.evaluate("solmara.state.v*3.6"); pg.evaluate("solmara.live.at=-1e9;run(20, .5)"); z = pg.evaluate("solmara.state.v"); print('belt', v, 'after signal loss', z, pg.evaluate("ch[0x2ad9].wrote.slice(0,4)")); assert abs(v - 4.8) < .1 and z == 0 and not pg.is_visible('#stop')
    print('ERRORS', errs); assert not errs; b.close()
