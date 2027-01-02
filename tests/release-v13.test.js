'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const pagePath = url => { const p = new URL(url).pathname; return p.endsWith('/') ? p.slice(1)+'index.html' : p.slice(1); };
const pages = sitemap.map(url=>({url,file:pagePath(url),html:read(pagePath(url))}));
const visible = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');

test('v1.3 inventory and prices are precise and free/Premium distinctions remain visible',()=>{
 const html=visible(read('index.html'));
 for(const claim of ['3 Guided Recovery programs with 155 recovery activities','25 anxiety situations in total (Public Speaking is free; 24 additional Premium guides)','52 CBT-inspired lessons','11 guided audio meditations','10 breathing exercises','19 grounding techniques','5 guided journal templates','250 affirmations','25 panic facts','463 trivia questions','All 4 games','$6.99','$49.99','No subscription is needed for the Panic Button','free features remain available indefinitely']) assert.ok(html.includes(claim),claim);
 assert.match(html,/Panic Mode and box breathing on Apple Watch/i);
 assert.match(html,/Premium adds 4-7-8 Breathing, Calming Breath, Panic Facts and 5-4-3-2-1 Grounding/);
 assert.match(visible(read('anxiety-journal/index.html')),/Free-form journaling is free. All 5 guided journal templates are Premium/);
});

test('Apple trial is optional, eligibility-dependent and auto-renewing; no stale automatic-access promises',()=>{
 for(const p of ['index.html','terms.html','privacy.html','support.html']){
   const html=visible(read(p));
   assert.match(html,/14-day (?:Apple-managed )?free trial/i,p);
   assert.match(html,/eligible|eligibility/i,p);
   assert.match(html,/renew/i,p);
   assert.match(html,/existing complimentary access .{0,50}original expir/i,p);
 }
 for(const {file,html} of pages){
   assert.doesNotMatch(visible(html),/no payment information required|no automatic charges|receive 14 days of premium access starting|your 14 days begin|498 trivia questions|the website uses Google Analytics/i,file);
 }
});

test('privacy and support accurately explain optional sync, deletion, feedback and disabled analytics',()=>{
 for(const p of ['privacy.html','support.html','terms.html']){
   const html=visible(read(p));
   assert.match(html,/off by default for new users/i,p);
   assert.match(html,/private CloudKit|private iCloud/i,p);
   assert.match(html,/deletion.{0,140}pending|pending.{0,140}deletion/i,p);
   assert.match(html,/update.{0,100}(?:all|every) device/i,p);
   assert.match(html,/older versions may re-upload/i,p);
 }
 for(const p of ['privacy.html','support.html']){
  const html=visible(read(p));
  assert.match(html,/Google Analytics (?:is|has been|and website analytics collection are) disabled/i,p);
  assert.match(html,/book covers are generated on(?:-| )device|book covers are generated on your device/i,p);
  assert.match(html,/app version\/build and iOS version/i,p);
 }
});

test('all 17 sitemap pages use correct canonical URLs, valid JSON-LD, and unchanged campaign parameters',()=>{
 assert.equal(pages.length,17);
 assert.equal(new Set(pages.map(p=>p.url)).size,17);
 let campaignCount=0;
 for(const {url,file,html} of pages){
  assert.ok(html.includes('rel="canonical" href="'+url+'"'),file);
  for(const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
   const data=JSON.parse(m[1]);assert.equal(data['@context'],'https://schema.org',file);
  }
  for(const m of html.matchAll(/href="(https:\/\/apps\.apple\.com\/[^"]+)"/g)){
    const target = new URL(m[1].replaceAll('&amp;','&'));
    assert.match(target.pathname,/id6759459982/);
    assert.equal(target.searchParams.get('pt'),'128463980');
    assert.equal(target.searchParams.get('ct'),'website');
    assert.equal(target.searchParams.get('mt'),'8');
    campaignCount++;
  }
  assert.match(html,/analytics\.js\?v=disabled-1/,file);
 }
 assert.ok(campaignCount>=59);
 const app=JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(x=>x['@type']==='SoftwareApplication');
 assert.equal(app.offers.price,'0');
 assert.match(app.offers.description,/Free download.*optional Premium/i);
});
