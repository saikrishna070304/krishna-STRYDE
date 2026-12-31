"""Check accessibility, lazy 3D loading and offline navigation on loopback."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

url = os.getenv('STORE_URL', 'http://127.0.0.1:4173/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
    page.goto(url)
    page.wait_for_selector('#next')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('geometry.js')&&r.initiatorType==='script')")
    page.add_script_tag(path=os.environ['AXE_PATH'])
    for route, selector in [('', '#next'), ('#product/1011B547_001', '.film'), ('#studio','#share-design')]:
        if route: page.goto(url+route)
        page.wait_for_selector(selector)
        issues = page.evaluate("""async () => (await axe.run(document, {
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(x=>[x.id,x.impact,x.nodes[0].target])""")
        print(route or 'home', issues, flush=True)
        assert not any(x[1]=='critical' for x in issues)
    page.context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    page.click('#model-toggle')
    expect(page.locator('canvas')).to_be_visible(timeout=15000)
    page.click('#rail a[href="#fit"]')
    page.click('#quiz button')
    expect(page.locator('.match-grid .card')).to_have_count(3)
    print('Offline model and fit finder passed.')
    browser.close()
