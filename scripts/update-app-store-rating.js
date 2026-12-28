'use strict';

const fs = require('node:fs');
const path = require('node:path');

const APP_ID = 6759459982;
const LOOKUP_URL = `https://itunes.apple.com/lookup?id=${APP_ID}&country=us`;
const INDEX_PATH = path.join(__dirname, '..', 'index.html');
const START = '<!-- app-store-rating:start -->';
const END = '<!-- app-store-rating:end -->';

function parseLookup(data) {
    const results = data && Array.isArray(data.results) ? data.results : [];
    const app = results.find(r => r.trackId === APP_ID);
    if (!app) throw new Error('App not found in App Store lookup response');
    const average = app.averageUserRating;
    const count = app.userRatingCount;
    if (typeof average !== 'number' || average < 1 || average > 5) throw new Error(`Invalid average rating: ${average}`);
    if (!Number.isInteger(count) || count < 1) throw new Error(`Invalid rating count: ${count}`);
    return { average: Math.round(average * 10) / 10, count };
}

function renderStrip({ average, count }) {
    const filled = Math.round(average);
    const stars = '&#9733;'.repeat(filled) + '&#9734;'.repeat(5 - filled);
    const label = `${count.toLocaleString('en-US')} App Store rating${count === 1 ? '' : 's'}`;
    return `${START}
            <span class="proof-stars" aria-hidden="true">${stars}</span>
            <strong>${average.toFixed(1)} out of 5</strong>
            <span class="proof-count"><span aria-hidden="true">&middot; </span>${label}</span>
            ${END}`;
}

function applyRating(html, rating) {
    const a = html.indexOf(START);
    const b = html.indexOf(END);
    if (a === -1 || b === -1 || b < a) throw new Error('Rating markers not found in index.html');
    let out = html.slice(0, a) + renderStrip(rating) + html.slice(b + END.length);

    const ld = /("aggregateRating":\s*\{[^}]*?"ratingValue":\s*")[^"]*(",[^}]*?"ratingCount":\s*)\d+/;
    if (!ld.test(out)) throw new Error('aggregateRating JSON-LD not found in index.html');
    return out.replace(ld, `$1${rating.average.toFixed(1)}$2${rating.count}`);
}

async function main() {
    const res = await fetch(LOOKUP_URL, { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`App Store lookup failed: HTTP ${res.status}`);
    const rating = parseLookup(await res.json());
    const html = fs.readFileSync(INDEX_PATH, 'utf8');
    const updated = applyRating(html, rating);
    if (updated !== html) fs.writeFileSync(INDEX_PATH, updated);
    console.log(`US App Store rating: ${rating.average.toFixed(1)} (${rating.count} ratings)${updated === html ? ', unchanged' : ', updated index.html'}`);
}

if (require.main === module) {
    main().catch(err => { console.error(err.message); process.exitCode = 1; });
}

module.exports = { parseLookup, renderStrip, applyRating, LOOKUP_URL };
