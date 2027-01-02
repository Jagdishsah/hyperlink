"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validate, generate, assetData } = require("../tools/build-catalogue.js");
const catalogue = JSON.parse(fs.readFileSync(path.join(__dirname,"../catalogue.json"),"utf8"));
const html = fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const cards = catalogue.cards;

test("generated HTML is current, with deterministic counts and no missing tokens", () => {
  assert.equal(generate(),html);
  assert.equal(cards.length,40);
  assert.equal(validate(catalogue),47);
  assert.equal((html.match(/<article class="card"/g)||[]).length,40);
  assert.match(html,/47<\/b><span>checked addresses/);
  assert.doesNotMatch(html,/\{\{[A-Z]+\}\}/);
});

test("all 47 discovered addresses are unique and usable without JavaScript", () => {
  const decode = v => v.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  const hrefs = new Set([...html.matchAll(/href="([^"]+)"/g)].map(m=>decode(m[1])));
  for(const card of cards) {
    assert.ok(hrefs.has(card.localHref||card.url), card.id);
    for(const alias of card.aliases) assert.ok(hrefs.has(alias.url),alias.url);
    if(card.source) assert.ok(hrefs.has(card.source),card.source);
  }
  assert.ok(hrefs.has("Calculator.html"));
  assert.ok(!hrefs.has("https://to-do-mu-teal.vercel.app/"));
  assert.ok(!hrefs.has("https://home.jagdishsah.com.np/"));
  assert.ok(!hrefs.has("https://yourzara.github.io/Project-Zara/"));
  assert.ok(![...hrefs].some(u=>u.includes("github.com/jagdishsah126/ChatGPT")), "Private source link must not be published");
  assert.ok(hrefs.has("https://jagdishsah126.github.io/ChatGPT/"));
});

test("category and account counts derive from catalogue rather than hand-maintained numbers", () => {
  for (const cat of catalogue.categories) {
    const count = cards.filter(c=>c.category===cat.id).length;
    assert.ok(html.includes('data-category="'+cat.id+'" aria-pressed="false">'));
    assert.match(html,new RegExp('id="'+cat.id+'" data-cat="'+cat.id+'".*?<span class="group__count">'+count+'</span>'));
  }
  for (const acc of catalogue.accounts) {
    const count = cards.filter(c=>c.owner===acc.id).length;
    assert.ok(html.includes('@'+acc.name+'</span>'));
    assert.ok(html.includes(count+' listed destinations ↗'));
  }
});

test("validator rejects duplicate destinations and unknown classification", () => {
  const duplicate = structuredClone(catalogue);
  duplicate.cards[1].url=duplicate.cards[0].url;
  assert.throws(()=>validate(duplicate),/Duplicate address/);
  const invalid = structuredClone(catalogue);
  invalid.cards[0].owner="unverified";
  assert.throws(()=>validate(invalid),/Unknown classification/);
});

test("generated HTML is safe for external navigation", () => {
  for(const match of html.matchAll(/<a[^>]*target="_blank"[^>]*>/g)) assert.match(match[0],/rel="noopener"/);
  assert.doesNotMatch(html,/href="javascript:/i);
  assert.doesNotMatch(html,/https:\/\/github.com\/jagdish-sah(?:["/])/i);
});

test("content-hashed CSS and JavaScript are present, referenced, and identical to tested source", () => {
  const assets=assetData();
  for(const key of ["CSS","JS"]) {
    const {file,bytes}=assets[key];
    assert.match(file,/^assets\/atlas-[a-f0-9]{12}\.(css|js)$/);
    assert.ok(html.includes('"'+file+'"'));
    assert.ok(fs.readFileSync(path.join(__dirname,"..",file)).equals(bytes));
  }
  assert.doesNotMatch(html,/<script[^>]*src="script\.js"/);
  assert.doesNotMatch(html,/<link[^>]*href="index\.css"/);
});

test("study library is a public destination without a private repository link", () => {
  const library = cards.find(c => c.id === "bct-library");
  assert.equal(library.url, "https://jagdishsah126.github.io/My_Study/");
  assert.equal(library.category, "study");
  assert.equal(library.source, undefined);
  assert.doesNotMatch(html, /github\.com\/jagdishsah126\/My_Study/i);
  assert.ok(html.includes('href="' + library.url + '"'));
  const hub = cards.find(c => c.id === "temp-host");
  assert.equal(hub.url, "https://temp.myzara.us.ci/");
  assert.match(hub.description, /public downloads/);
  assert.match(html, /study library and TempHost rechecked 2 Jan 2027/);
});
