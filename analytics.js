/* Website privacy preferences. No analytics tag or network transport is
 * included in this release. This cannot be overridden by a URL or browser flag. */
(function () {
    'use strict';

    // A fresh policy review, approved data transport, and fresh consent are
    // required before changing this constant or the preference schema.
    const ANALYTICS_RELEASE_APPROVED = false;
    const CHOICE_KEY = 'dontpanic.website.analytics-choice.v1';
    const APP_STORE_URL = 'https://apps.apple.com/app/apple-store/id6759459982?pt=128463980&ct=website&mt=8';
    const DOWNLOAD_EVENT = 'app_store_download_click';
    const choices = ['accepted', 'declined'];
    const isChoice = (value) => choices.includes(value);

    function createController({ storage, clearCookies, releaseApproved = false, transport = null }) {
        let choice = null;
        let persisted = false;
        let writeFailed = false;

        function readChoice() {
            // Never restore an older accepted choice after a failed local
            // withdrawal. Only a successful explicit choice resets this latch.
            if (writeFailed) return;
            try {
                const saved = storage.getItem(CHOICE_KEY);
                choice = isChoice(saved) ? saved : null;
                persisted = choice !== null;
            } catch (_) {
                choice = null;
                persisted = false;
            }
        }

        function enabled() {
            return releaseApproved === true && !writeFailed && persisted && choice === 'accepted' &&
                typeof transport === 'function';
        }

        function snapshot() {
            return { choice, persisted, enabled: enabled() };
        }

        function stopIfDisabled() {
            if (!enabled()) clearCookies();
        }

        function sync() {
            readChoice();
            stopIfDisabled();
            return snapshot();
        }

        function choose(next) {
            if (!isChoice(next)) throw new Error('Invalid preference');
            choice = next;
            try {
                storage.setItem(CHOICE_KEY, next);
                persisted = storage.getItem(CHOICE_KEY) === next;
            } catch (_) {
                persisted = false;
            }
            writeFailed = !persisted;
            if (writeFailed) {
                // Best effort removal of stale consent, if storage allows it.
                try { storage.removeItem(CHOICE_KEY); } catch (_) {}
            }
            stopIfDisabled();
            return snapshot();
        }

        function recordDownload(href) {
            // Fail closed even if a previous preference was accepted.
            // Read the current choice to avoid stale consent across tabs.
            if (!releaseApproved || typeof transport !== 'function') return false;
            readChoice();
            if (!enabled()) return false;
            if (href !== APP_STORE_URL) return false;
            // The optional event contract contains only the fixed event name:
            // no URL, page, health/feature context, referrer, input, or ID.
            transport(DOWNLOAD_EVENT);
            return true;
        }

        sync();
        return { choose, sync, snapshot, recordDownload };
    }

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

            // Google Analytics historically used root-path, first-party cookies.
            // Also expire visible analytics cookies on current ancestor paths.
            const paths = new Set(['/']);
            let path = '';
            loc.pathname.split('/').filter(Boolean).forEach((part) => {
                path += '/' + part;
                paths.add(path);
                paths.add(path + '/');
            });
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
            // Storage/cookie access can be blocked. Tracking stays off.
        }
    }

    function initialize() {
        // Defense in depth: this disables the legacy measurement ID, but the
        // primary control is that neither gtag nor a GA transport is loaded.
        window['ga-disable-G-KNSSRLJZL7'] = true;

        let storage;
        try { storage = window.localStorage; } catch (_) { storage = null; }
        const controller = createController({
            storage,
            clearCookies: () => expireAnalyticsCookies(document, location),
            releaseApproved: ANALYTICS_RELEASE_APPROVED,
            transport: null
        });

        const panel = document.createElement('aside');
        panel.id = 'website-privacy-preferences';
        panel.className = 'privacy-panel';
        panel.setAttribute('aria-labelledby', 'website-privacy-heading');
        panel.setAttribute('role', 'region');
        panel.setAttribute('hidden', '');
        // Fixed site-authored text only; never insert visitor-supplied values.
        panel.innerHTML = `
            <div class="privacy-panel-copy">
                <h2 id="website-privacy-heading" tabindex="-1">Your privacy choices</h2>
                <p>Optional website analytics are off by default. They remain disabled on this version of the site, even if you accept.</p>
                <p class="privacy-panel-note">Your choice stays on this device. You can change it any time. We will ask again before activating analytics. <a href="/privacy.html#website-analytics">Privacy Policy</a>.</p>
                <p class="privacy-panel-status" role="status"></p>
            </div>
            <div class="privacy-panel-actions">
                <button type="button" data-privacy-choice="accepted">Accept analytics</button>
                <button type="button" data-privacy-choice="declined">Decline analytics</button>
            </div>
            <button type="button" class="privacy-panel-close" aria-label="Close privacy preferences" hidden>Close</button>
        `;
        document.body.appendChild(panel);

        const heading = panel.querySelector('h2');
        const status = panel.querySelector('[role="status"]');
        const close = panel.querySelector('.privacy-panel-close');
        const triggers = Array.from(document.querySelectorAll('[data-privacy-preferences]'));
        let openedFrom = null;

        function renderStatus(state) {
            if (state.choice && !state.persisted) {
                status.textContent = "Your choice could not be saved. Analytics remains off.";
            } else if (state.choice === 'accepted') {
                status.textContent = 'Current choice: accepted. Analytics remains off.';
            } else if (state.choice === 'declined') {
                status.textContent = 'Current choice: declined.';
            } else {
                status.textContent = '';
            }
            close.hidden = state.choice === null;
        }

        function setOpen(open, focus) {
            panel.hidden = !open;
            triggers.forEach((trigger) => trigger.setAttribute('aria-expanded', String(open)));
            if (open && focus) heading.focus();
            if (!open && openedFrom) {
                openedFrom.focus();
                openedFrom = null;
            }
        }

        function choose(next) {
            const state = controller.choose(next);
            renderStatus(state);
            // If persistence is blocked, keep the user-informed panel open;
            // Close is available and tracking stays off.
            if (state.persisted) setOpen(false, false);
        }

        triggers.forEach((trigger) => {
            trigger.hidden = false;
            trigger.addEventListener('click', () => {
                openedFrom = trigger;
                renderStatus(controller.sync());
                setOpen(true, true);
            });
        });
        panel.querySelectorAll('[data-privacy-choice]').forEach((button) => {
            button.addEventListener('click', () => choose(button.dataset.privacyChoice));
        });
        close.addEventListener('click', () => setOpen(false, false));
        panel.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && controller.snapshot().choice !== null) {
                event.preventDefault();
                setOpen(false, false);
            }
        });

        window.addEventListener('storage', (event) => {
            if (event.key !== CHOICE_KEY && event.key !== null) return;
            const state = controller.sync();
            renderStatus(state);
            if (!state.choice) setOpen(true, false);
        });
        // Recheck when navigating back into this tab from the browser cache.
        window.addEventListener('pageshow', () => {
            const state = controller.sync();
            renderStatus(state);
            if (!state.choice) setOpen(true, false);
        });

        document.addEventListener('click', (event) => {
            if (!controller.snapshot().enabled) return;
            const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
            if (link) controller.recordDownload(link.href);
        });

        const state = controller.snapshot();
        renderStatus(state);
        setOpen(!state.choice, false);
    }

    // CommonJS export is for isolated local tests only. There is no browser
    // global, URL flag, production analytics endpoint, or production transport.
    if (typeof module === 'object' && module.exports) {
        module.exports = { createController, expireAnalyticsCookies, isLegacyAnalyticsCookie, CHOICE_KEY, APP_STORE_URL, DOWNLOAD_EVENT };
    } else {
        initialize();
    }
}());
