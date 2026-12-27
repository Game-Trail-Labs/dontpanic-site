'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
    createController, expireAnalyticsCookies, isLegacyAnalyticsCookie,
    CHOICE_KEY, APP_STORE_URL, DOWNLOAD_EVENT
} = require('../analytics.js');

function fixture({ initial = null, releaseApproved = false, transport = true } = {}) {
    let value = initial;
    let cleared = 0;
    const events = [];
    const storage = {
        getItem: (key) => key === CHOICE_KEY ? value : null,
        setItem: (key, next) => { assert.equal(key, CHOICE_KEY); value = next; },
        removeItem: (key) => { assert.equal(key, CHOICE_KEY); value = null; }
    };
    const create = () => createController({
        storage,
        clearCookies: () => { cleared++; },
        releaseApproved,
        transport: transport ? (...args) => events.push(args) : null
    });
    return { storage, create, events, cleared: () => cleared };
}

test('default missing choice does not transmit even with an isolated test transport', () => {
    const f = fixture({ releaseApproved: true });
    const c = f.create();
    assert.deepEqual(c.snapshot(), { choice: null, persisted: false, enabled: false });
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(f.events.length, 0);
    assert.equal(f.cleared(), 1);
});

test('hard release hold overrides accepted choice and is persistent across pages', () => {
    const f = fixture();
    const c = f.create();
    assert.deepEqual(c.choose('accepted'), { choice: 'accepted', persisted: true, enabled: false });
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(f.create().snapshot().enabled, false);
    assert.equal(f.events.length, 0);
});

test('even an approved gate and accepted choice cannot transmit without a transport', () => {
    const f = fixture({ initial: 'accepted', releaseApproved: true, transport: false });
    assert.equal(f.create().recordDownload(APP_STORE_URL), false);
    assert.equal(f.events.length, 0);
});

test('only isolated opt-in test adapter receives one fixed event name, no visitor data', () => {
    const f = fixture({ releaseApproved: true });
    const c = f.create();
    c.choose('accepted');
    assert.equal(c.recordDownload(APP_STORE_URL), true);
    assert.deepEqual(f.events, [[DOWNLOAD_EVENT]]);
    for (const url of [
        'https://example.com/?health=private',
        'https://apps.apple.com/app/apple-store/id6759459982?pt=128463980&ct=website&mt=8&private=1',
        'https://apps.apple.com/app/apple-store/id6759459982?pt=128463980&ct=instagram&mt=8',
        'https://apps.apple.com/app/apple-store/id123456789?pt=128463980&ct=website&mt=8',
        null
    ]) {
        assert.equal(c.recordDownload(url), false);
    }
    assert.equal(f.events.length, 1);
});

test('withdrawal persists, reloaded controller refuses tracking, clearing cookies', () => {
    const f = fixture({ initial: 'accepted', releaseApproved: true });
    const c = f.create();
    assert.equal(c.snapshot().enabled, true);
    c.choose('declined');
    assert.equal(c.snapshot().enabled, false);
    assert.equal(f.create().snapshot().choice, 'declined');
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(f.events.length, 0);
    assert.ok(f.cleared() >= 1);
});

test('storage changes invalidate previously accepted consent across tabs', () => {
    const f = fixture({ initial: 'accepted', releaseApproved: true });
    const c = f.create();
    f.storage.setItem(CHOICE_KEY, 'declined');
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(c.sync().choice, 'declined');
    assert.equal(f.events.length, 0);
});

test('blocked storage fails closed even after attempted acceptance', () => {
    const storage = {
        getItem() { throw new Error('blocked'); },
        setItem() { throw new Error('blocked'); }
    };
    const events = [];
    const c = createController({ storage, clearCookies() {}, releaseApproved: true, transport: (...a) => events.push(a) });
    assert.equal(c.choose('accepted').persisted, false);
    assert.equal(c.snapshot().enabled, false);
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(events.length, 0);
});

test('failed withdrawal never restores stale accepted choice in current session', () => {
    const storage = {
        getItem() { return 'accepted'; },
        setItem() { throw new Error('blocked'); },
        removeItem() { throw new Error('blocked'); }
    };
    const events = [];
    const c = createController({ storage, clearCookies() {}, releaseApproved: true, transport: (...a) => events.push(a) });
    assert.equal(c.snapshot().enabled, true);
    c.choose('declined');
    assert.equal(c.recordDownload(APP_STORE_URL), false);
    assert.equal(c.sync().choice, 'declined');
    assert.equal(c.snapshot().enabled, false);
    assert.equal(events.length, 0);
});

test('invalid or stale stored values do not constitute affirmative consent', () => {
    for (const initial of ['true', 'maybe', '', 'granted', '[object Object]']) {
        const f = fixture({ initial, releaseApproved: true });
        const c = f.create();
        assert.equal(c.snapshot().choice, null);
        assert.equal(c.recordDownload(APP_STORE_URL), false);
    }
});

test('cleanup targets only first-party Google analytics/ad-cookie names', () => {
    const written = [];
    const doc = {
        get cookie() { return '_ga=abc; _ga_KNSSRLJZL7=abc; _gid=abc; _gcl_au=abc; app_prefs=keep; session=keep; _game=keep'; },
        set cookie(value) { written.push(value); }
    };
    expireAnalyticsCookies(doc, { pathname: '/blog/example/', hostname: 'www.dont-panic-app.com', protocol: 'https:' });
    assert.ok(written.length > 0);
    assert.ok(written.some(v => v.startsWith('_ga=;') && v.includes('Path=/; Domain=dont-panic-app.com')));
    assert.ok(written.some(v => v.startsWith('_gcl_au=;')));
    assert.ok(written.every(v => v.includes('Max-Age=0') && v.includes('Expires=Thu, 01 Jan 1970')));
    assert.ok(written.every(v => isLegacyAnalyticsCookie(v.split('=')[0])));
    assert.equal(written.some(v => /^(app_prefs|session|_game)=/.test(v)), false);
});
