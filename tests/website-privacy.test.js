'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {
    cleanupLegacyState, expireAnalyticsCookies, isLegacyAnalyticsCookie, OBSOLETE_CHOICE_KEY
} = require('../analytics.js');

const source = fs.readFileSync(require.resolve('../analytics.js'), 'utf8');
const location = {
    pathname: '/blog/example/',
    hostname: 'www.dont-panic-app.com',
    protocol: 'https:'
};
function fakeDocument(cookie = '') {
    const expirationWrites = [];
    const document = {
        get cookie() { return cookie; },
        set cookie(value) { expirationWrites.push(value); }
    };
    return { document, expirationWrites };
}

test('cleanup targets only legacy first-party analytics/ad cookie names and expires them', () => {
    const {document, expirationWrites} = fakeDocument('_ga=abc; _ga_KNSSRLJZL7=abc; _gid=abc; _gcl_au=abc; app_prefs=keep; session=keep; _game=keep');
    expireAnalyticsCookies(document, location);
    assert.ok(expirationWrites.length > 0);
    assert.ok(expirationWrites.some(v => v.startsWith('_ga=;') && v.includes('Path=/; Domain=dont-panic-app.com')));
    assert.ok(expirationWrites.some(v => v.startsWith('_gcl_au=;')));
    assert.ok(expirationWrites.every(v => v.includes('Max-Age=0') && v.includes('Expires=Thu, 01 Jan 1970')));
    assert.ok(expirationWrites.every(v => isLegacyAnalyticsCookie(v.split('=')[0])));
    assert.equal(expirationWrites.some(v => /^(app_prefs|session|_game)=/.test(v)), false);
});

test('only obsolete analytics preference is removed; unrelated device state is preserved', () => {
    const state = new Map([[OBSOLETE_CHOICE_KEY, 'accepted'], ['app_prefs', 'keep']]);
    const {document} = fakeDocument();
    cleanupLegacyState(document, location, { removeItem: key => state.delete(key) });
    assert.equal(state.has(OBSOLETE_CHOICE_KEY), false);
    assert.equal(state.get('app_prefs'), 'keep');
});

test('both previously accepted and declined choices are obsolete', () => {
    for (const value of ['accepted', 'declined']) {
        const state = new Map([[OBSOLETE_CHOICE_KEY, value]]);
        cleanupLegacyState(fakeDocument().document, location, { removeItem: key => state.delete(key) });
        assert.equal(state.has(OBSOLETE_CHOICE_KEY), false);
    }
});

test('blocked storage and cookie access never cause fallback tracking', () => {
    const storage = { removeItem() { throw new Error('blocked'); } };
    const document = { get cookie() { throw new Error('blocked'); } };
    assert.doesNotThrow(() => cleanupLegacyState(document, location, storage));
});

test('unusual visitor paths are not copied into cookie attributes', () => {
    const {document, expirationWrites} = fakeDocument('_ga=abc');
    expireAnalyticsCookies(document, {...location, pathname: '/test; strange?private'});
    assert.ok(expirationWrites.length > 0);
    assert.ok(expirationWrites.every(v => v.includes('Path=/') && !v.includes('strange')));
});

test('browser bootstrap removes legacy state, disables old GA ID, and creates no tags, UI, events, or network requests', () => {
    const state = new Map([[OBSOLETE_CHOICE_KEY, 'accepted'], ['unrelated', 'keep']]);
    const {document, expirationWrites} = fakeDocument('_ga=abc');
    // Throw if the former or any new tracking/bootstrap path tries to run.
    for (const action of ['createElement','addEventListener','querySelector']) {
        document[action] = () => { throw new Error('Unexpected DOM action: ' + action); };
    }
    const window = { localStorage: { removeItem: key => state.delete(key) } };
    const forbidden = () => { throw new Error('Unexpected network call'); };
    vm.runInNewContext(source, { document, location, window, fetch: forbidden, XMLHttpRequest: forbidden, navigator: {sendBeacon: forbidden} });
    assert.equal(window['ga-disable-G-KNSSRLJZL7'], true);
    assert.equal(state.has(OBSOLETE_CHOICE_KEY), false);
    assert.equal(state.get('unrelated'), 'keep');
    assert.ok(expirationWrites.length > 0);
    assert.equal(window.gtag, undefined);
    assert.equal(window.dataLayer, undefined);
});

test('shipping source contains no analytics network endpoint, event sender, or consent UI', () => {
    assert.doesNotMatch(source, /googletagmanager\.com|google-analytics\.com|sendBeacon\(|XMLHttpRequest\(|fetch\(|app_store_download_click|createController|data-privacy-choice|localStorage\.setItem/);
});
