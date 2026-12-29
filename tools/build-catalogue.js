"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const slug = value => typeof value === "string" && /^[a-z][a-z0-9-]*$/.test(value);
function validate(catalogue) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(catalogue.checkedOn)) throw Error("Invalid snapshot date");
  const categories = new Set(catalogue.categories.map(x => x.id));
  const accounts = new Set(catalogue.accounts.map(x => x.id));
  if (categories.size !== catalogue.categories.length || accounts.size !== catalogue.accounts.length) throw Error("Duplicate category or account");
  const ids = new Set(), addresses = new Set();
  for (const card of catalogue.cards) {
    if (!slug(card.id) || ids.has(card.id)) throw Error("Invalid or duplicate card ID: " + card.id);
    ids.add(card.id);
    if (!categories.has(card.category) || !accounts.has(card.owner)) throw Error("Unknown classification: " + card.id);
    if (!card.title || !card.description || !card.kind || !card.status || !Array.isArray(card.aliases)) throw Error("Incomplete card: " + card.id);
    for (const raw of [card.url, ...card.aliases.map(a => a.url)]) {
      const url = new URL(raw);
      if (url.protocol !== "https:" || url.username || url.password || url.hash) throw Error("Expected public HTTPS address: " + raw);
      if (addresses.has(url.href)) throw Error("Duplicate address: " + url.href);
      addresses.add(url.href);
    }
    if (card.source && !card.source.startsWith("https://github.com/")) throw Error("Invalid source: " + card.id);
    if (card.localHref && !/^[\w-]+\.html$/.test(card.localHref)) throw Error("Invalid local path: " + card.id);
    if (card.aliases.some(a => !a.label)) throw Error("Missing alias label: " + card.id);
  }
  return addresses.size;
}
function assetData() {
  return Object.fromEntries(["index.css","script.js"].map((source,i)=>{
    const bytes=fs.readFileSync(path.join(root,source));
    const hash=crypto.createHash("sha256").update(bytes).digest("hex").slice(0,12);
    const ext=path.extname(source);
    return [i===0?"CSS":"JS",{file:"assets/atlas-"+hash+ext,bytes}];
  }));
}
function render(catalogue, template, assets=assetData()) {
  const addresses = validate(catalogue);
  const owners = new Map(catalogue.accounts.map(a => [a.id, a.name]));
  const short = {hubs:"Hubs",apps:"Apps",nepse:"NEPSE",occasions:"Occasions",lab:"Lab",study:"Study"};
  const host = raw => { const u = new URL(raw); return u.host + (u.pathname === "/" ? "" : u.pathname); };
  const external = (url, label, cls="") => '<a' + (cls ? ' class="'+escape(cls)+'"' : '') + ' href="'+escape(url)+'" target="_blank" rel="noopener">'+escape(label)+'</a>';
  function renderCard(c) {
    const alias = c.aliases.length ? '<details class="card__aliases"><summary>'+c.aliases.length+' alternate address'+(c.aliases.length===1?'':'es')+'</summary><ul>'+c.aliases.map(a=>'<li>'+external(a.url,host(a.url))+'<small>'+escape(a.label)+'</small></li>').join('')+'</ul></details>' : '';
    const own = owners.get(c.owner);
    const searchable = [c.title,c.description,c.kind,c.status,own,c.category,c.url,c.source||"",...c.aliases.flatMap(a=>[a.label,a.url])].join(" ");
    const title = c.localHref ? '<a class="card__link" href="'+escape(c.localHref)+'">'+escape(c.title)+'</a>' : external(c.url,c.title,"card__link");
    return '<article class="card" id="project-'+escape(c.id)+'" data-id="'+escape(c.id)+'" data-cat="'+escape(c.category)+'" data-owner="'+escape(c.owner)+'" data-state="'+escape(c.status)+'" data-title="'+escape(c.title)+'" data-search="'+escape(searchable)+'">\n'
      +'<div class="card__top"><span class="card__tag">'+escape(c.kind)+'</span><span class="card__badge'+(c.status==="Local demo"?' card__badge--local':'')+'">'+escape(c.status)+'</span></div>\n'
      +'<h3 class="card__title">'+title+'<span class="card__arrow" aria-hidden="true">↗</span></h3>\n'
      +'<p class="card__route">'+escape(host(c.url))+'</p><p class="card__desc">'+escape(c.description)+'</p>'+alias+'\n'
      +'<footer class="card__foot"><span>@'+escape(own)+'</span><div class="card__actions">'+(c.source?external(c.source,"source","card__src"):'<span class="card__source-note">site only</span>')+'<button class="card__save" type="button" aria-label="Save '+escape(c.title)+'" aria-pressed="false" title="Save this destination" hidden>☆</button></div></footer></article>';
  }
  const values = {
    TOTAL: catalogue.cards.length, ADDRESSES: addresses, ACCOUNTS: catalogue.accounts.length,
    CSS: escape(assets.CSS.file), JS: escape(assets.JS.file),
    DATE: new Date(catalogue.checkedOn+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}),
    NAV: catalogue.categories.map(c=>'<a href="#'+c.id+'">'+escape(short[c.id]||c.name)+'</a>').join(""),
    CHIPS: catalogue.categories.map(c=>'<button type="button" data-category="'+c.id+'" aria-pressed="false">'+escape(short[c.id]||c.name)+' <span>'+catalogue.cards.filter(p=>p.category===c.id).length+'</span></button>').join(""),
    OWNERS: catalogue.accounts.map(a=>'<option value="'+a.id+'">@'+escape(a.name)+'</option>').join(""),
    STATES: [...new Set(catalogue.cards.map(c=>c.status))].map(s=>'<option value="'+escape(s)+'">'+escape(s)+'</option>').join(""),
    GROUPS: catalogue.categories.map(cat=>{
      const cards=catalogue.cards.filter(c=>c.category===cat.id);
      return '<section class="group" id="'+cat.id+'" data-cat="'+cat.id+'"><header class="group__head"><h2>'+escape(cat.name)+'</h2><span class="group__count">'+cards.length+'</span><p class="group__note">'+escape(cat.note)+'</p></header><div class="grid">'+cards.map(renderCard).join("\n")+'</div></section>';
    }).join("\n"),
    PROFILES: catalogue.accounts.map(a=>'<a class="profile" href="https://github.com/'+escape(a.name)+'" target="_blank" rel="noopener"><span class="profile__handle">@'+escape(a.name)+'</span><span class="profile__role">'+escape(a.role)+'</span><span class="profile__meta">'+catalogue.cards.filter(c=>c.owner===a.id).length+' listed destinations ↗</span></a>').join("\n")
  };
  return template.replace(/\{\{([A-Z]+)\}\}/g,(_,key)=>Object.hasOwn(values,key)?String(values[key]):(()=>{throw Error("Unknown template token "+key)})());
}
function generate(assets=assetData()) {
  const data=JSON.parse(fs.readFileSync(path.join(root,"catalogue.json"),"utf8"));
  const template=fs.readFileSync(path.join(root,"index.template.html"),"utf8");
  return render(data,template,assets);
}
if(require.main===module) {
  const assets=assetData(), expected=generate(assets), target=path.join(root,"index.html");
  if(process.argv.includes("--check")) {
    const assetsCurrent=Object.values(assets).every(({file,bytes})=>{
      const target=path.join(root,file);
      return fs.existsSync(target)&&fs.readFileSync(target).equals(bytes);
    });
    if(fs.readFileSync(target,"utf8")!==expected||!assetsCurrent) {
      console.error("Run node tools/build-catalogue.js to regenerate index.html and versioned assets");
      process.exitCode=1;
    } else console.log("Generated index and versioned assets match catalogue and source.");
  } else {
    fs.mkdirSync(path.join(root,"assets"),{recursive:true});
    for(const {file,bytes} of Object.values(assets)) fs.writeFileSync(path.join(root,file),bytes);
    fs.writeFileSync(target,expected);
    console.log("Generated project atlas with versioned assets.");
  }
}
module.exports={validate,render,generate,assetData};
