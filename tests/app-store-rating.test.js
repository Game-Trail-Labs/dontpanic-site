'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseLookup, applyRating } = require('../scripts/update-app-store-rating.js');

const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const lookup = (fields) => ({ resultCount: 1, results: [{ trackId: 6759459982, ...fields }] });

test('parses a valid US App Store lookup', () => {
    assert.deepEqual(parseLookup(lookup({ averageUserRating: 4.66667, userRatingCount: 31 })), { average: 4.7, count: 31 });
});

test('rejects missing or implausible lookup data so stale values are never overwritten', () => {
    assert.throws(() => parseLookup({ resultCount: 0, results: [] }));
    assert.throws(() => parseLookup(lookup({ userRatingCount: 12 })));
    assert.throws(() => parseLookup(lookup({ averageUserRating: 5, userRatingCount: 0 })));
    assert.throws(() => parseLookup(lookup({ averageUserRating: 7, userRatingCount: 12 })));
});

test('updates the visible strip and aggregateRating JSON-LD together', () => {
    const out = applyRating(index, { average: 4.6, count: 1234 });
    assert.match(out, /&#9733;&#9733;&#9733;&#9733;&#9733;<\/span>\s*<strong>4\.6 out of 5<\/strong>/);
    assert.match(out, /1,234 App Store ratings<\/span>/);
    assert.match(out, /"ratingValue": "4\.6",\s*"ratingCount": 1234,/);
    assert.equal(applyRating(out, { average: 4.6, count: 1234 }), out);
});

test('uses singular wording and empty stars when appropriate', () => {
    const out = applyRating(index, { average: 3.2, count: 1 });
    assert.match(out, /&#9733;&#9733;&#9733;&#9734;&#9734;/);
    assert.match(out, /1 App Store rating<\/span>/);
});

test('shipped homepage strip matches its structured data', () => {
    const shown = index.match(/<strong>(\d\.\d) out of 5<\/strong>\s*<span class="proof-count">.*?([\d,]+) App Store rating/s);
    const ld = index.match(/"ratingValue": "([^"]+)",\s*"ratingCount": (\d+)/);
    assert.ok(shown && ld);
    assert.equal(shown[1], ld[1]);
    assert.equal(shown[2].replace(/,/g, ''), ld[2]);
});
