"""End-to-end browser tests for the booking journey (English and Spanish,
phone and desktop). Needs: mock services (:9999), wrangler dev (:8787), the
test build served on :8080 (live API) and :8081 (preview mode).
Run: python3 api/test/e2e.py"""
import asyncio, json, os, re, urllib.request
from playwright.async_api import async_playwright

LIVE, PREVIEW, MOCK = 'http://localhost:8080', 'http://localhost:8081', 'http://127.0.0.1:9999'
AXE = open('/home/claude/discrete-logic-systems/api/node_modules/axe-core/axe.min.js').read()
results = []
visitors = 0

def mock(path, body=None):
    req = urllib.request.Request(MOCK + path, data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET')
    return json.loads(urllib.request.urlopen(req).read() or b'{}')

def check(name, cond, detail=''):
    results.append(('PASS' if cond else 'FAIL', name, detail))

async def new_page(b, w, h, locale='en-US', tz='America/New_York', bypass=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, locale=locale, timezone_id=tz, bypass_csp=bypass)
    await ctx.add_init_script("localStorage.setItem('dls_cookie_consent','declined')")
    await ctx.route(re.compile(r'googletagmanager|google-analytics'), lambda r: r.abort())
    # Each test visitor gets their own address, so the hourly booking limit
    # applies per visitor as it does in real use.
    global visitors
    visitors += 1
    ip = f'10.1.0.{visitors}'
    async def as_visitor(route):
        await route.continue_(headers={**route.request.headers, 'cf-connecting-ip': ip})
    await ctx.route(re.compile(r'localhost:8787'), as_visitor)
    return ctx, await ctx.new_page()

async def pick_slot(pg, day_index=2, time_index=1):
    await pg.wait_for_selector('#days input')
    await pg.locator('#days input').nth(day_index).check()
    await pg.locator('#times input').nth(time_index).check()
    return await pg.locator('#times input').nth(time_index).get_attribute('value')

async def journey(b, label, w, h, locale, tz, lang_first):
    ctx, pg = await new_page(b, w, h, locale, tz)
    base = LIVE + ('/es' if lang_first == 'es' else '')
    # 1. Find a service from the home page
    await pg.goto(base + '/index.html')
    if w < 800:
        await pg.click('#menu-btn')
    await pg.click('#site-nav a[href="services.html"]')
    check(f'{label}: services page reached from menu', pg.url.endswith('services.html'))
    # 2. Check its exact price
    await pg.click('a[href="pricing.html#architecture-fee"]')
    fee = await pg.locator('#architecture-fee .amount').inner_text()
    ret = await pg.locator('#monthly-retainer .amount').inner_text()
    check(f'{label}: exact prices shown', '800' in fee and '175' in ret, f'{fee!r} {ret!r}')
    # 3. Choose a time and fill the form
    await pg.goto(base + '/book.html')
    slot = await pick_slot(pg)
    await pg.fill('#name', 'Zoë Müller-Peña')
    await pg.select_option('#cc', 'GB')
    await pg.fill('#phone', '07400 123456')
    await pg.select_option('#companyType', 'law_firm')
    # 4. Switch language mid-form: entries must survive
    other = 'Español' if lang_first == 'en' else 'English'
    if w < 800:
        await pg.click('.header-lang a:has-text("%s")' % other)
    else:
        await pg.click('.header-lang a:has-text("%s")' % other)
    await pg.wait_for_selector('#days input:checked')
    kept = (await pg.input_value('#name'), await pg.input_value('#cc'), await pg.input_value('#phone'), await pg.input_value('#companyType'),
            await pg.locator('#times input:checked').get_attribute('value'))
    check(f'{label}: language switch keeps page and form entries', pg.url.endswith('book.html') and kept == ('Zoë Müller-Peña', 'GB', '07400 123456', 'law_firm', slot), str(kept))
    html_lang = await pg.get_attribute('html', 'lang')
    # 5. Complete the booking
    sms_before = len(mock('/__log')['sms'])
    await pg.click('#submit-btn')
    await pg.wait_for_selector('#confirm-panel:not([hidden])', timeout=10000)
    title = await pg.inner_text('#confirm-title')
    dl = await pg.inner_text('#confirm-details')
    expected_title = 'Su llamada quedó agendada' if html_lang == 'es' else 'Your call is booked'
    check(f'{label}: confirmation shown in {html_lang} after success', title == expected_title, title)
    check(f'{label}: confirmation has date, time and time zone', all(x in dl for x in (['Fecha', 'Hora', 'Zona horaria'] if html_lang == 'es' else ['Date', 'Time', 'Time zone'])) and tz.replace('_', ' ') in dl, dl.replace('\n', ' | '))
    link = await pg.input_value('#manage-link')
    check(f'{label}: reschedule/cancel link given', '#manage=' in link)
    log = mock('/__log')
    check(f'{label}: owner texted at OWNER_SMS_TO', len(log['sms']) == sms_before + 1 and log['sms'][-1]['to'] == os.environ['OWNER_SMS_TO'] and '+447400123456' in log['sms'][-1]['body'])
    check(f'{label}: owner emailed at federico@discretelogicsystems.com', log['emails'][-1]['to'] == ['federico@discretelogicsystems.com'] and 'Zoë Müller-Peña' in log['emails'][-1]['text'])
    stored = await pg.evaluate("sessionStorage.getItem('dls_booking_draft')")
    check(f'{label}: form draft cleared after booking', stored is None)
    await ctx.close()
    return link

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        mock('/__reset', {})

        link = await journey(b, 'EN phone', 390, 844, 'en-US', 'Europe/London', 'en')
        await journey(b, 'ES desktop', 1440, 900, 'es-ES', 'America/Bogota', 'es')

        # Analytics never sees form data, URLs never carry names or numbers
        ctx, pg = await new_page(b, 390, 844)
        seen = []
        pg.on('request', lambda r: seen.append(r.url))
        await pg.goto(LIVE + '/book.html')
        await pick_slot(pg, 3, 2)
        await pg.fill('#name', 'Ana López'); await pg.fill('#phone', '305 555 0142')
        await pg.select_option('#companyType', 'individual')
        await pg.click('#submit-btn'); await pg.wait_for_timeout(1500)
        check('No name or phone number in any request URL', not any(('L%C3%B3pez' in u or 'López' in u or '5550142' in u or '555%200142' in u) for u in seen))
        await ctx.close()

        # Invalid phone numbers (English and Spanish messages)
        for lang, path, expect in [('en', '/book.html', 'not valid for the country code'), ('es', '/es/book.html', 'no es válido para el código de país')]:
            ctx, pg = await new_page(b, 390, 844)
            await pg.goto(LIVE + path)
            await pick_slot(pg)
            await pg.fill('#name', 'Test'); await pg.select_option('#companyType', 'other')
            await pg.select_option('#cc', 'US'); await pg.fill('#phone', '555 01')
            await pg.click('#submit-btn')
            err = await pg.inner_text('#phone-error')
            focused = await pg.evaluate('document.activeElement.id')
            inv = await pg.get_attribute('#phone', 'aria-invalid')
            check(f'Invalid phone ({lang}): explains how to fix, field marked, summary focused', expect in err and inv == 'true' and focused == 'error-summary', err)
            await ctx.close()

        # Slot taken by someone else while the visitor was choosing
        ctx, pg = await new_page(b, 1440, 900)
        await pg.goto(LIVE + '/book.html')
        slot = await pick_slot(pg, 4, 3)
        req = urllib.request.Request('http://localhost:8787/api/book', method='POST', headers={'content-type': 'application/json', 'origin': LIVE, 'cf-connecting-ip': '10.1.1.1'},
                                     data=json.dumps({'name': 'Other', 'phone': '+13055550111', 'companyType': 'other', 'slot': slot, 'lang': 'en', 'tz': 'America/New_York'}).encode())
        urllib.request.urlopen(req)
        await pg.fill('#name', 'Late Visitor'); await pg.fill('#phone', '305 555 0122'); await pg.select_option('#companyType', 'business')
        await pg.click('#submit-btn'); await pg.wait_for_timeout(1500)
        err = await pg.inner_text('#slot-error')
        still = await pg.locator(f'#times input[value="{slot}"]').count()
        check('Unavailable slot: clear message, slot removed from the list', 'just taken' in err and still == 0, err)
        await ctx.close()

        # Reschedule and cancel through the private link (opened in Spanish)
        ctx, pg = await new_page(b, 390, 844, 'es-ES', 'Europe/London')
        await pg.goto(LIVE + '/es/book.html#manage=' + link.split('#manage=')[1])
        await pg.wait_for_selector('#manage-actions button')
        check('Manage link: private token removed from the address bar', '#manage' not in pg.url)
        await pg.click('#manage-actions button:has-text("Elegir otro horario")')
        await pick_slot(pg, 5, 0)
        await pg.click('#submit-btn')
        await pg.wait_for_selector('#manage-status:has-text("cambió de horario")', timeout=8000)
        check('Reschedule works and owner is alerted', 'rescheduled' in mock('/__log')['sms'][-1]['body'])
        await pg.goto(LIVE + '/book.html')  # switch language: token stays in this tab
        await pg.wait_for_selector('#manage-actions button')
        await pg.click('#manage-actions button:has-text("Cancel this call")')
        await pg.click('#manage-actions button:has-text("Yes, cancel the call")')
        await pg.wait_for_selector('#manage-status:has-text("cancelled")', timeout=8000)
        check('Cancel works (after switching to English) and owner is alerted', 'cancelled' in mock('/__log')['sms'][-1]['body'])
        await ctx.close()

        # Calendar outage: request mode, labeled as pending
        mock('/__control', {'calendarDown': True})
        await asyncio.sleep(62)
        ctx, pg = await new_page(b, 390, 844)
        await pg.goto(LIVE + '/book.html')
        await pg.wait_for_selector('#mode-notice:not([hidden])')
        btn = await pg.inner_text('#submit-btn')
        await pick_slot(pg, 6, 1)
        await pg.fill('#name', 'Outage Test'); await pg.fill('#phone', '305 555 0177'); await pg.select_option('#companyType', 'law_firm')
        await pg.click('#submit-btn')
        await pg.wait_for_selector('#confirm-panel:not([hidden])', timeout=10000)
        title = await pg.inner_text('#confirm-title')
        check('Calendar outage: button says "Request a call" and result is pending', btn == 'Request a call' and title == 'Your request was sent', f'{btn} / {title}')
        await pg.goto(LIVE + '/es/book.html'); await pg.wait_for_selector('#mode-notice:not([hidden])')
        check('Calendar outage (es): "Solicitar una llamada"', (await pg.inner_text('#submit-btn')) == 'Solicitar una llamada')
        # API completely unreachable
        await ctx.route('**/api/**', lambda r: r.abort())
        await pg.goto(LIVE + '/book.html'); await pg.wait_for_timeout(1000)
        check('Booking service down: form hidden, email shown', await pg.locator('#booking-panel').is_hidden() and 'federico@' in await pg.inner_text('#mode-notice'))
        mock('/__control', {'calendarDown': False})
        await ctx.close()

        # Preview mode (no API configured)
        ctx, pg = await new_page(b, 390, 844)
        await pg.goto(PREVIEW + '/book.html')
        await pick_slot(pg)
        await pg.fill('#name', 'Preview'); await pg.fill('#phone', '305 555 0100'); await pg.select_option('#companyType', 'other')
        n_before = len(mock('/__log')['sms'])
        await pg.click('#submit-btn')
        await pg.wait_for_selector('#confirm-panel:not([hidden])')
        check('Preview mode: labeled, nothing sent', 'Preview' in await pg.inner_text('#confirm-title') and len(mock('/__log')['sms']) == n_before)
        await ctx.close()

        # Keyboard-only booking on a phone-sized screen
        ctx, pg = await new_page(b, 390, 844)
        await pg.goto(LIVE + '/book.html')
        await pg.wait_for_selector('#days input')
        await pg.keyboard.press('Tab')  # skip link
        await pg.keyboard.press('Tab')  # wordmark
        await pg.keyboard.press('Tab'); await pg.keyboard.press('Tab')  # English, Español
        f = await pg.evaluate('document.activeElement.textContent')
        await pg.keyboard.press('Tab'); await pg.keyboard.press('Enter')
        menu_open = await pg.get_attribute('#menu-btn', 'aria-expanded')
        await pg.keyboard.press('Escape')
        await pg.focus('#tz'); await pg.keyboard.press('Tab')  # into day radios
        await pg.keyboard.press('ArrowRight')
        await pg.keyboard.press('Tab'); await pg.keyboard.press('ArrowRight')
        t = await pg.locator('#times input:checked').count()
        ring = await pg.evaluate("getComputedStyle(document.activeElement.nextElementSibling).outlineStyle")
        await pg.keyboard.press('Tab'); await pg.keyboard.type('Keyboard Person')
        await pg.keyboard.press('Tab'); await pg.keyboard.press('Tab'); await pg.keyboard.type('3055550199')
        await pg.keyboard.press('Tab'); await pg.keyboard.press('ArrowDown')
        await pg.focus('#submit-btn'); await pg.keyboard.press('Enter')
        await pg.wait_for_selector('#confirm-panel:not([hidden])', timeout=10000)
        check('Keyboard only: language switch, menu, day/time picker and form all work', f.strip() == 'Español' and menu_open == 'true' and t == 1 and ring != 'none', f'{f!r} {menu_open} {t} {ring[:30]}')
        await ctx.close()

        # Missed-call demo: English and Spanish, plus a prefilled link and safe text handling
        for lang, w in [('', 390), ('/es', 1440)]:
            ctx, pg = await new_page(b, w, 844)
            errors, outside = [], []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            await pg.goto(f'{LIVE}{lang}/demo.html#firm=' + '%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E%20Law')
            pg.on('request', lambda r: outside.append(r.url))
            await pg.click('#call')
            await pg.wait_for_selector('#texts:not([hidden])', timeout=9000)
            first = await pg.locator('#log .them').first.inner_text()
            await pg.click('#picks button >> nth=0')
            await pg.fill('#msg', 'A visa question <b>today</b>'); await pg.keyboard.press('Enter')
            cards = await pg.locator('#inbox .mail').count()
            top = await pg.locator('#inbox .mail').first.inner_text()
            await pg.fill('#msg', 'STOP'); await pg.keyboard.press('Enter')
            await pg.fill('#msg', 'hello'); await pg.keyboard.press('Enter')
            silent = await pg.locator('#log p').last.get_attribute('class')
            injected = await pg.locator('#log img, #log b, #inbox .mail img, #dial-name img').count()
            over = await pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            await pg.click('#again'); back = await pg.is_visible('#call')
            check(f'Demo {lang or "/en"}: call, texts, staff emails, STOP and restart', '<img src=x onerror=alert(1)> Law' in first and cards == 3 and '<b>today</b>' in top and 'me' in silent and injected == 0 and over <= 0 and back and not errors and not [u for u in outside if not u.startswith(LIVE)], f'{cards} {silent} {injected} {over} {errors} {outside}')
            await ctx.close()

        # Automated WCAG 2.2 AA scan of every page, both languages, phone and desktop
        problems = []
        for w, h in [(390, 844), (1440, 900)]:
            ctx, pg = await new_page(b, w, h, bypass=True)
            for lang in ['', '/es']:
                for page in ['index', 'services', 'demo', 'pricing', 'faq', 'book', 'privacy', 'terms', 'accessibility']:
                    await pg.goto(f'{LIVE}{lang}/{page}.html'); await pg.wait_for_timeout(300)
                    await pg.add_script_tag(content=AXE)
                    r = await pg.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r => r.violations.map(v => v.id + ':' + v.nodes.length))")
                    if r: problems.append(f'{lang or "/en"}/{page}@{w}: {r}')
            await ctx.close()
        check('axe WCAG 2.2 AA scan: no violations on 36 page views', not problems, '; '.join(problems))
        await b.close()

    for r in results: print(' | '.join(r))
    failed = sum(1 for r in results if r[0] == 'FAIL')
    print(f'\n{len(results) - failed}/{len(results)} passed')

asyncio.run(main())
