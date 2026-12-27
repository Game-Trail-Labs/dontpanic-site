(function () {
    'use strict';

    const measurementId = 'G-KNSSRLJZL7';
    const path = location.pathname;
    const featurePaths = [
        '/panic-attack-app/', '/breathing-exercises/', '/grounding-exercises/',
        '/fear-ladder/', '/guided-recovery/', '/apple-watch/', '/anxiety-journal/'
    ];
    const featurePath = path.replace(/index\.html$/, '').replace(/\/?$/, '/');
    const safePath = path === '/' || path === '/index.html' ? '/'
        : path.startsWith('/blog/') || path === '/blog' ? '/blog/'
        : featurePaths.includes(featurePath) ? '/features/'
        : ['/support.html', '/privacy.html', '/terms.html'].includes(path) ? path
        : '/other/';
    const pageLocation = 'https://dont-panic-app.com' + safePath;
    const referrer = document.createElement('a');
    referrer.href = document.referrer || '/';
    const searchEngines = [
        'www.google.com', 'google.com', 'www.google.co.uk', 'www.google.ca',
        'www.google.com.au', 'www.bing.com', 'search.yahoo.com',
        'duckduckgo.com', 'search.brave.com', 'www.ecosia.org'
    ];
    const safeReferrer = searchEngines.includes(referrer.hostname)
        ? 'https://' + referrer.hostname + '/' : '';

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
        page_location: pageLocation,
        page_referrer: safeReferrer,
        page_title: "Don't Panic",
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });

    if (location.hostname === 'dont-panic-app.com' || location.hostname === 'www.dont-panic-app.com') {
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
        document.head.appendChild(tag);
    }

    document.addEventListener('click', function (event) {
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!link) return;
        const destination = new URL(link.href);
        if (destination.hostname !== 'apps.apple.com' ||
            destination.pathname !== '/app/apple-store/id6759459982') return;

        let cta;
        if (link.closest('nav')) cta = 'navigation';
        else if (link.closest('footer')) cta = 'footer';
        else if (link.closest('.hero')) cta = 'hero';
        else if (link.closest('.social-proof')) cta = 'social_proof';
        else if (link.closest('.pricing-free')) cta = 'pricing_free';
        else if (link.closest('.pricing-premium')) cta = 'pricing_premium';
        else if (link.closest('.article-cta')) cta = 'article';
        else if (link.closest('.feature-download')) cta = 'feature';
        else if (link.closest('.cta')) cta = 'final_cta';
        else return;

        window.gtag('event', 'app_store_download_click', {
            send_to: measurementId,
            page_path: safePath,
            page_location: pageLocation,
            page_referrer: safeReferrer,
            page_title: "Don't Panic",
            cta_location: cta,
            cta_id: cta + '_app_store'
        });
    });
}());
