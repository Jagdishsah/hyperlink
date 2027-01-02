"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const helpers = require("../script.js");
const source = fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
const catalogue = require("../catalogue.json");
const records = catalogue.cards.map((c, order)=>({
  id:c.id,category:c.category,owner:c.owner,state:c.status,title:c.title,order,
  search:[c.title,c.description,c.kind,c.url,c.owner,...c.aliases.map(a=>a.url)].join(" ")
}));
const options={categories:["all",...catalogue.categories.map(c=>c.id)],owners:["all",...catalogue.accounts.map(a=>a.id)],states:["all",...new Set(records.map(c=>c.state))]};
const origin="https://url.jagdishsah.com.np/";

test("shareable filter state round trips, preserving unrelated URL data", () => {
  const state={...helpers.defaults,q:"  nepse broker  ",category:"nepse",owner:"dayasah",state:"Opened",sort:"az",view:"list",saved:true};
  const url=helpers.filterUrl(origin+"?utm=example#explore",state);
  assert.equal(url.searchParams.get("utm"),"example");
  assert.equal(url.hash,"#explore");
  assert.equal(url.searchParams.has("saved"),false);
  assert.deepEqual(helpers.readFilters(url.href,options),{...state,q:"nepse broker",saved:false});
  assert.deepEqual(helpers.readFilters(origin+"?cat=bogus&owner=bad&state=bad&sort=weird&view=weird",options),helpers.defaults);
  assert.equal(helpers.filterUrl(url.href,helpers.defaults).href,origin+"?utm=example#explore");
});

test("search supports multiple words, addresses and combined category/profile/status", () => {
  const run=filters=>records.filter(c=>helpers.matches(c,{...helpers.defaults,...filters},new Set()));
  assert.ok(run({q:"broker nepse"}).some(c=>c.id==="broker-flow"));
  assert.deepEqual(run({q:"my-finance-omega"}).map(c=>c.id),["my-finance"]);
  assert.deepEqual(run({q:"canteen",category:"apps",owner:"jagdishsah126"}).map(c=>c.id),["canteen","canteen-admin"]);
  assert.deepEqual(run({q:"canteen",owner:"dayasah"}),[]);
  assert.ok(run({state:"Preview"}).every(c=>c.state==="Preview"));
});

test("favorites are validated and local-only; random discovery is constrained to visible results", () => {
  const ids=new Set(records.map(c=>c.id));
  const saved=helpers.restoreFavorites('["canteen","unknown","canteen",4]',ids);
  assert.deepEqual([...saved],["canteen"]);
  assert.deepEqual([...helpers.restoreFavorites("{broken",ids)],[]);
  const only=records.filter(c=>helpers.matches(c,{...helpers.defaults,saved:true},saved));
  assert.equal(helpers.chooseCard(only,null,()=>0).id,"canteen");
  assert.equal(helpers.chooseCard([],null),null);
  const pair=records.slice(0,2);
  assert.notEqual(helpers.chooseCard(pair,pair[0].id,()=>0).id,pair[0].id);
});

test("alphabetical sorting is reversible and stable in catalogue order", () => {
  const sample=records.filter(c=>c.category==="apps");
  const sorted=[...sample].sort((a,b)=>helpers.compareCards(a,b,"az"));
  assert.deepEqual([...sorted].sort((a,b)=>helpers.compareCards(a,b,"default")),sample);
  assert.deepEqual([...sorted].sort((a,b)=>helpers.compareCards(a,b,"za")),sorted.reverse());
});

function fixture(href=origin,storage={}) {
  const els=new Map(), classes=new WeakMap();
  let current=new URL(href), active=null, copied=null;
  const handlers={};
  function element(data={}) {
    const e={dataset:data,hidden:true,textContent:"",value:"",disabled:false,children:[],attrs:{},events:{},
      classList:{toggle(k,on){const s=classes.get(e)||new Set();if(on)s.add(k);else s.delete(k);classes.set(e,s);},contains(k){return classes.get(e)?.has(k)||false;}},
      addEventListener(k,fn){e.events[k]=fn;},
      setAttribute(k,v){e.attrs[k]=v;},getAttribute(k){return e.attrs[k];},removeAttribute(k){delete e.attrs[k];},
      focus(){active=e;},blur(){active=null;},select(){},scrollIntoView(){e.scrolled=true;},
      appendChild(node){e.children=e.children.filter(n=>n!==node);e.children.push(node);},
      fire(k,event={}){return e.events[k]?.(event);}
    };
    return e;
  }
  for(const id of ["q","status","empty","feedback","owner","state","sort","saved-only","saved-count","explore","discover","hero-discover","share-view","reset","empty-reset","accounts","explorer-controls","search-box"]) els.set(id,element());
  const domCards=records.map(c=>{
    const node=element({id:c.id,cat:c.category,owner:c.owner,state:c.state,title:c.title,search:c.search});
    const save=element(),link=element();
    node.querySelector=sel=>sel===".card__save"?save:link;
    return {record:c,node,save,link};
  });
  const groups=catalogue.categories.map(cat=>{
    const g=element({cat:cat.id}), badge=element(), grid=element();
    g.querySelector=sel=>sel===".grid"?grid:badge;
    g.badge=badge;
    els.set(cat.id,g);
    return g;
  });
  const chips=options.categories.map(category=>{
    const chip=element({category}), count=element();
    chip.querySelector=()=>count;
    chip.count=count;
    return chip;
  });
  const views=["grid","list"].map(view=>element({view}));
  const nav=groups.map(g=>{const link=element();link.setAttribute("href","#"+g.dataset.cat);return link;});
  const lists={".group":groups,".nav a":nav,"[data-category]":chips,"[data-view]":views,".card":domCards.map(c=>c.node)};
  const document={getElementById:id=>els.get(id),querySelectorAll:selector=>lists[selector]||[],addEventListener(k,fn){handlers[k]=fn;},get activeElement(){return active;}};
  const context=vm.createContext({document,URL,URLSearchParams,console,
    location:{get href(){return current.href;},get protocol(){return current.protocol;}},
    history:{replaceState(_,__,url){current=new URL(url);}},
    localStorage:{getItem:key=>storage[key]||null,setItem:(key,value)=>{storage[key]=value;}},
    navigator:{clipboard:{async writeText(text){copied=text;}}},
    window:{matchMedia:()=>({matches:true}),addEventListener(k,fn){handlers[k]=fn;}}
  });
  vm.runInContext(source,context);
  const by=id=>domCards.find(c=>c.record.id===id);
  return {els,groups,chips,views,domCards,by,visible:()=>domCards.filter(c=>!c.node.hidden).map(c=>c.record.id),url:()=>current,copied:()=>copied,active:()=>active,storage,handlers};
}

test("actual page-controller script handles search, owner/category filters, reset and live counts", () => {
  const f=fixture();
  assert.equal(f.visible().length,40);
  assert.equal(f.els.get("explorer-controls").hidden,false);
  assert.equal(f.els.get("status").textContent,"Showing 40 of 40 destinations");
  f.els.get("q").value="canteen";f.els.get("q").fire("input");
  assert.deepEqual(f.visible(),["canteen","canteen-admin"]);
  assert.equal(f.url().searchParams.get("q"),"canteen");
  f.els.get("owner").value="dayasah";f.els.get("owner").fire("change");
  assert.equal(f.visible().length,0);
  assert.equal(f.els.get("empty").hidden,false);
  f.els.get("empty-reset").fire("click");
  assert.equal(f.visible().length,40);
  assert.equal(f.url().search,"");
  f.chips.find(c=>c.dataset.category==="nepse").fire("click");
  assert.equal(f.visible().length,8);
  assert.equal(f.groups.find(g=>g.dataset.cat==="nepse").badge.textContent,8);
});

test("page-controller bookmarks persist, list view, deep links and surprise work together", async () => {
  const storage={};
  const f=fixture(origin+"?cat=apps&view=list",storage);
  assert.equal(f.visible().length,6);
  assert.equal(f.els.get("explore").classList.contains("list-view"),true);
  f.by("canteen").save.fire("click");
  assert.equal(f.by("canteen").save.attrs["aria-pressed"],"true");
  f.els.get("saved-only").fire("click");
  assert.deepEqual(f.visible(),["canteen"]);
  f.els.get("discover").fire("click");
  assert.equal(f.by("canteen").node.scrolled,true);
  assert.equal(f.active(),f.by("canteen").link);
  await f.els.get("share-view").fire("click");
  assert.equal(new URL(f.copied()).searchParams.get("cat"),"apps");
  assert.equal(new URL(f.copied()).searchParams.has("saved"),false);
  const reload=fixture(origin,storage);
  assert.equal(reload.by("canteen").save.attrs["aria-pressed"],"true");
  reload.els.get("saved-only").fire("click");
  reload.by("canteen").save.fire("click");
  assert.equal(reload.visible().length,0);
  assert.equal(reload.els.get("saved-count").textContent,0);
});

test("study library can be found, saved and shared using its public URL", () => {
  const f = fixture();
  f.chips.find(c=>c.dataset.category==="study").fire("click");
  f.els.get("q").value="BCT library"; f.els.get("q").fire("input");
  assert.deepEqual(f.visible(),["bct-library"]);
  f.by("bct-library").save.fire("click");
  assert.equal(f.by("bct-library").save.attrs["aria-pressed"],"true");
  const restored=fixture(f.url().href, f.storage);
  assert.deepEqual(restored.visible(),["bct-library"]);
  assert.equal(restored.by("bct-library").save.attrs["aria-pressed"],"true");
});
