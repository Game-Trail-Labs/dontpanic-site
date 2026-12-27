/* Website analytics are permanently disabled.
 * This file remains at the old script URL solely to remove legacy local state.
 * No analytics tag, event sender, collection, or consent UI is included. */
(function () {
    'use strict';

    const OBSOLETE_CHOICE_KEY = 'dontpanic.website.analytics-choice.v1';

    function isLegacyAnalyticsCookie(name) {
        return /^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gac_|_gcl_|_dc_gtm_|__utm[a-z]$|AMP_TOKEN$)/.test(name);
    }

    function expireAnalyticsCookies(doc, loc) {
        try {
            const names = new Set(['_ga', '_ga_KNSSRLJZL7', '_gid', '_gat']);
            doc.cookie.split(';').forEach((cookie) => {
                const name = cookie.trim().split('=')[0];
                if (isLegacyAnalyticsCookie(name)) names.add(name);
            });

            // Historic GA cookies were first-party/root-path. Also clear
            // visible legacy cookies on current, ordinary ancestor paths.
            const paths = new Set(['/']);
            if (/^\/[a-z0-9/_\-.]*$/i.test(loc.pathname)) {
                let path = '';
                loc.pathname.split('/').filter(Boolean).forEach((part) => {
                    path += '/' + part;
                    paths.add(path);
                    paths.add(path + '/');
                });
            }
            const domains = [''];
            if (loc.hostname === 'dont-panic-app.com' || loc.hostname === 'www.dont-panic-app.com') {
                domains.push('; Domain=dont-panic-app.com', '; Domain=' + loc.hostname);
            }
            for (const name of names) {
                for (const cookiePath of paths) {
                    for (const domain of new Set(domains)) {
                        doc.cookie = name + '=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=' +
                            cookiePath + domain + '; SameSite=Lax' +
                            (loc.protocol === 'https:' ? '; Secure' : '');
                    }
                }
            }
        } catch (_) {
            // Browsers may deny cookie access. Analytics remains absent.
        }
    }

    function cleanupLegacyState(doc, loc, storage) {
        // Remove only the obsolete, local review-branch preference, never
        // clear unrelated state or set a new analytics preference.
        try { storage.removeItem(OBSOLETE_CHOICE_KEY); } catch (_) {}
        expireAnalyticsCookies(doc, loc);
    }

    if (typeof module === 'object' && module.exports) {
        // Dependency-free regression tests; no browser globals or transport.
        module.exports = { cleanupLegacyState, expireAnalyticsCookies, isLegacyAnalyticsCookie, OBSOLETE_CHOICE_KEY };
    } else {
        // Defense in depth for the old ID; the primary control is total
        // absence of any Google script loader or analytics sender.
        window['ga-disable-G-KNSSRLJZL7'] = true;
        let storage;
        try { storage = window.localStorage; } catch (_) { storage = null; }
        cleanupLegacyState(document, location, storage);
    }
}());
