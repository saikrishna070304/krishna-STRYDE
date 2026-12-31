"""Browser checks for the guest shopping journey. Run against the local server."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

URL = os.getenv('STORE_URL', 'http://127.0.0.1:4173/')


def exercise(browser, width):
    page = browser.new_page(
        viewport={'width': width, 'height': 860}, reduced_motion='reduce',
        permissions=['clipboard-read', 'clipboard-write'])
    page.set_default_timeout(6500)
    errors, posts = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda r: posts.append(r.url) if r.method == 'POST' and '/api/' in r.url else None)
    page.on('dialog', lambda dialog: dialog.accept())
    click, locate = page.click, page.locator

    def route(path):
        page.evaluate('(path)=>location.hash=path', path)
        page.wait_for_function('(h)=>location.hash==="#"+h', arg=path)
        page.wait_for_timeout(100)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), path

    page.goto(URL)
    expect(locate('#giant')).to_be_visible()
    click('#next')
    expect(locate('#modelName')).to_have_text('Reef Dash')
    click('#bagBtn')
    expect(locate('#panel-title')).to_have_text('Reef Dash')
    page.keyboard.press('Escape')
    click('#prev')
    click('[data-action=theme]')
    page.reload()
    expect(locate('html')).to_have_attribute('data-theme', 'dark')
    click('.tools .search')
    page.fill('input[type=search]', 'nimbus')
    expect(locate('.predictions mark').first).to_be_visible()
    click('.predictions button')
    click('.results .mini')
    click('#panel .favorite')
    page.keyboard.press('Escape')
    click('.tools .wishlist')
    click('[data-share=list]')
    expect(locate('[data-share=list]')).to_have_text('Link copied')
    link = page.evaluate('navigator.clipboard.readText()')
    assert '#shared/' in link
    page.keyboard.press('Escape')
    route(link.split('#')[1])
    expect(locate('#experience .card')).to_have_count(1)

    route('studio')
    click('[data-part=accent]')
    click('[data-paint=Lime]')
    page.fill('#signature', 'sak')
    click('#save-design')
    with page.expect_download() as download:
        click('#download')
    svg = download.value.path().read_text()
    assert 'SAK' in svg and '#c2f636' in svg
    click('#model-toggle')
    expect(locate('canvas')).to_be_visible()
    locate('#rotation input').first.press('ArrowRight')
    expect(locate('#rotation input').first).to_have_value('25')
    click('#rotation button')
    expect(locate('#rotation input').first).to_have_value('24')
    page.reload()
    click('[data-load="0"]')
    expect(locate('#signature')).to_have_value('SAK')

    route('fit')
    click('#experience [data-action=guide]')
    page.fill('#measure', '28')
    expect(locate('#suggestion')).to_contain_text('US M 10')
    page.keyboard.press('Escape')
    page.select_option('#quiz [name=budget]', '5000')
    click('#quiz button')
    expect(locate('.match-grid .card')).to_have_count(3)
    click('[data-compare-matches]')
    expect(locate('.compare-table thead th')).to_have_count(3)
    click('.compare-table [data-compare]')
    expect(locate('.compare-table thead th')).to_have_count(2)
    click('.compare-table a[href^="#product"]')
    expect(locate('.detail-page')).to_be_visible()
    click('[data-zoom]')
    expect(locate('[data-zoom]')).to_have_attribute('aria-pressed', 'true')
    click('[data-detail-add]')
    expect(locate('.size-error')).to_contain_text('Choose')
    click('[data-detail-size="9"]')
    click('[data-detail-add]')
    click('[data-change="1"]')
    click('[data-change=remove]')
    click('[data-action=undo]')
    expect(locate('.bag b')).to_have_text('2')
    click('[data-action=checkout]')
    click('.access [data-guest=start]')
    click('[value=express]')
    expect(locate('.summary')).to_contain_text('₹149')
    click('[data-action=confirm]')
    click('[data-store=orders]')
    for step in ['Packing', 'Shipped', 'Delivered']:
        click('.receipt [data-advance]')
        expect(locate('.receipt').first.locator('[aria-current=step]')).to_have_text(step)
    click('.receipt a[href="#returns"]')
    click('.record summary')
    page.fill('.record [name=reason]', 'Sizing')
    click('.record [value=request]')
    click('.record [data-advance]')
    click('.record [data-advance]')
    route('refunds')
    expect(locate('.return-info')).to_contain_text('Refunded')
    page.reload()
    expect(locate('.return-info')).to_contain_text('Refunded')
    route('payments')
    click('.record summary')
    expect(locate('.record').first).to_contain_text('Refunded')
    click('.tools .account')
    click('[data-guest=dashboard]')
    click('[data-period="30"]')
    expect(locate('.dashboard progress')).to_have_count(4)
    page.keyboard.press('Escape')
    route('shop/Running')
    page.select_option('#colour', 'Green')
    page.fill('#ceiling', '5000')
    expect(locate('#shop .card').first).to_contain_text('Green')
    click('#shop .card-link')
    click('#panel [data-size="9"]')
    click('#panel [data-action=add]')
    expect(locate('.pair .mini')).to_have_count(2)
    page.keyboard.press('Escape')
    click('#guest-entry')
    click('[data-guest=reset]')
    expect(locate('.bag b')).to_have_text('0')
    expect(locate('#guest-entry')).to_have_text('Guest access')
    assert not errors, errors
    assert not posts, posts
    print(f'Passed at {width}px', flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'))
        for width in (1280, 390, 320):
            exercise(browser, width)
        browser.close()
