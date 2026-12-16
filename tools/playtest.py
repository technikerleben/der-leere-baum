# Automatischer Durchlauf des ganzen Spiels inkl. Easter Eggs (Playwright + Chrome).
# Aufruf: python3 tools/playtest.py   (Screenshots landen in tools/shots/)
import asyncio, subprocess, time, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'shots'); os.makedirs(OUT, exist_ok=True)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.async_api import async_playwright
srv = subprocess.Popen([sys.executable,'-m','http.server','8765'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1672,'height':941})
        logs=[]
        pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
        await pg.add_init_script('delete window.speechSynthesis')
        await pg.goto('http://localhost:8765/?debug')
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT + '/shot_title.png')
        await pg.click('.startbtn')
        await pg.wait_for_timeout(6500)
        await pg.screenshot(path=OUT + '/shot_room.png')
        async def skip():
            for _ in range(40):
                vis = await pg.evaluate("getComputedStyle(document.querySelector('#say')).display!=='none'")
                if vis:
                    await pg.mouse.click(1600,700); await pg.wait_for_timeout(250)
                else:
                    await pg.wait_for_timeout(300)
                    vis2 = await pg.evaluate("getComputedStyle(document.querySelector('#say')).display!=='none'")
                    ch = await pg.evaluate("getComputedStyle(document.querySelector('#choices')).display!=='none'")
                    busy = await pg.evaluate("window.__S.busy")
                    if ch or (not vis2 and not busy): return
        async def say_text():
            return await pg.evaluate("document.querySelector('#say span').textContent")
        texts=[]
        async def act(x,y,verb=None):
            await pg.mouse.click(x,y); await pg.wait_for_timeout(250)
            if verb:
                await pg.click(f'#menu button:has-text("{verb}")')
            await pg.wait_for_timeout(350)
            t = await say_text(); texts.append(t)
            await skip()
        async def item(name, action=None):
            await pg.click(f'#invItems .item[title="{name}"]'); await pg.wait_for_timeout(200)
            if action:
                await pg.click(f'#invActions button:has-text("{action}")'); await pg.wait_for_timeout(350); texts.append(await say_text()); await skip()
        await skip()
        for _ in range(10):
            await pg.mouse.click(482,70); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + '/shot_dizzy.png')
        await pg.wait_for_timeout(1000); texts.append(await say_text()); await skip()
        await pg.mouse.click(1600,800); await pg.wait_for_timeout(300)
        # Glocke
        await act(1430,680,'Nehmen')          # Wolle
        await item('Wollknäuel'); await act(405,760)  # auf Katze
        await pg.wait_for_timeout(500)
        await act(405,770,'Nehmen')           # Glocke
        await item('Glocke'); await act(480,400)      # an Baum
        await pg.screenshot(path=OUT + '/shot_bell.png')
        # Flur
        await act(1580,400); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + '/shot_flur.png')
        await act(1112,250,'Nehmen'); await act(1305,600,'Nehmen'); await act(1405,410,'Nehmen')
        await item('Kleiderbügel','Benutzen')
        await item('Drahthaken'); await pg.click('#invItems .item[title="Besen"]'); await pg.wait_for_timeout(400); texts.append(await say_text()); await skip()
        await act(150,400); await pg.wait_for_timeout(500)   # zurück
        await item('Hakenbesen'); await act(1320,300)
        await item('Glaskugel'); await act(480,400)
        # Zapfen
        await act(940,650,'Nehmen'); await item('Fernbedienung','Benutzen')
        await item('Batterien'); await pg.click('#invItems .item[title="Taschenlampe (leer)"]'); await pg.wait_for_timeout(400); await skip()
        await act(1000,625,'Benutzen'); await pg.wait_for_timeout(600)
        await pg.mouse.click(830,600); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + '/shot_sofa.png')
        await act(830,600,'Nehmen')
        await pg.mouse.click(1330,430); await pg.wait_for_timeout(300)
        await act(1330,430,'Ansehen'); await act(1330,430,'Ansehen'); await act(1330,430,'Nehmen')
        await pg.screenshot(path=OUT + '/shot_sofa2.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await item('Strumpf'); await act(150,500)
        await pg.screenshot(path=OUT + '/shot_strumpf.png')
        await item('Zapfen'); await act(480,400)
        # Strohstern
        await act(168,250,'Reden')
        for opt in ['Hast du vielleicht eine Kurbel?','Hübscher Hut!','Dieser Schnurrbart']:
            await pg.click(f'#choices button:has-text("{opt}")'); await pg.wait_for_timeout(300); await skip()
        await item('Kurbel'); await act(745,430); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + '/shot_box.png')
        await act(745,430,'Nehmen')
        await item('Strohstern'); await pg.mouse.click(480,400)
        seen=set()
        for _ in range(80):
            if await pg.evaluate("getComputedStyle(document.querySelector('#say')).display!=='none'"):
                await pg.mouse.click(1600,700)
            v = await pg.evaluate("(()=>{const v=document.querySelector('#layer video');return v?[v.currentSrc.split('/').pop(), Math.round(v.currentTime)]:null})()")
            if v: seen.add(tuple(v))
            await pg.wait_for_timeout(300)
        print('SEEN', len(seen))
        print('VIDEO', await pg.evaluate("(()=>{const v=document.querySelector('#layer video');return v?[v.currentSrc.split('/').pop(),v.currentTime,v.paused]:null})()"))
        await pg.screenshot(path=OUT + '/shot_lights.png')
        await pg.wait_for_timeout(12000); await skip()
        await pg.screenshot(path=OUT + '/shot_end.png')
        print('CARD', await pg.evaluate("document.querySelector('.endcard')?.innerText"))
        inv = await pg.evaluate("[...document.querySelectorAll('#invItems .item')].map(e=>e.title)")
        print('INV', inv)
        print('\n'.join(texts))
        print('\n'.join(l for l in logs if 'Failed to load resource' not in l)[:3000])
        await b.close()
asyncio.run(main())
srv.terminate()
