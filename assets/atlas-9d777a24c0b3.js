/* Progressive enhancement. Every project and alternate link is static HTML. */
(function () {
    "use strict";

    const defaults = Object.freeze({ q: "", category: "all", owner: "all", state: "all", sort: "default", view: "grid", saved: false });
    const normalized = value => String(value || "").trim().toLowerCase();
    function valid(value, allowed, fallback) { return allowed.includes(value) ? value : fallback; }

    function readFilters(href, options) {
        const query = new URL(href).searchParams;
        return {
            q: String(query.get("q") || "").slice(0, 160),
            category: valid(query.get("cat"), options.categories, "all"),
            owner: valid(query.get("owner"), options.owners, "all"),
            state: valid(query.get("state"), options.states, "all"),
            sort: valid(query.get("sort"), ["default", "az", "za"], "default"),
            view: valid(query.get("view"), ["grid", "list"], "grid"),
            saved: false
        };
    }

    function filterUrl(href, state) {
        const url = new URL(href);
        const fields = { q: "q", category: "cat", owner: "owner", state: "state", sort: "sort", view: "view" };
        for (const [key, parameter] of Object.entries(fields)) {
            const value = key === "q" ? state[key].trim().slice(0, 160) : state[key];
            if (!value || value === defaults[key]) url.searchParams.delete(parameter);
            else url.searchParams.set(parameter, value);
        }
        return url;
    }

    function matches(card, filters, favorites, ignoreCategory = false) {
        if (!ignoreCategory && filters.category !== "all" && card.category !== filters.category) return false;
        if (filters.owner !== "all" && card.owner !== filters.owner) return false;
        if (filters.state !== "all" && card.state !== filters.state) return false;
        if (filters.saved && !favorites.has(card.id)) return false;
        const haystack = normalized(card.search);
        const words = normalized(filters.q).split(/\s+/).filter(Boolean);
        return words.every(word => haystack.includes(word));
    }

    function compareCards(a, b, sort) {
        if (sort === "default") return a.order - b.order;
        const comparison = a.title.localeCompare(b.title, "en", { sensitivity: "base" });
        return (sort === "za" ? -comparison : comparison) || a.order - b.order;
    }

    function restoreFavorites(raw, ids) {
        try {
            const list = JSON.parse(raw || "[]");
            return new Set(Array.isArray(list) ? list.filter(id => typeof id === "string" && ids.has(id)) : []);
        } catch { return new Set(); }
    }

    function chooseCard(visible, lastId, random = Math.random) {
        const candidates = visible.length > 1 ? visible.filter(c => c.id !== lastId) : visible;
        return candidates.length ? candidates[Math.floor(random() * candidates.length)] : null;
    }

    const helpers = { defaults, readFilters, filterUrl, matches, compareCards, restoreFavorites, chooseCard };
    if (typeof module === "object" && module.exports) module.exports = helpers;
    if (typeof document === "undefined") return;

    const el = id => document.getElementById(id);
    const input = el("q"), status = el("status"), empty = el("empty"), feedback = el("feedback");
    const groups = [...document.querySelectorAll(".group")];
    const navLinks = [...document.querySelectorAll(".nav a")];
    const chips = [...document.querySelectorAll("[data-category]")];
    const views = [...document.querySelectorAll("[data-view]")];
    const cards = [...document.querySelectorAll(".card")].map((node, order) => ({
        node, order, id: node.dataset.id, category: node.dataset.cat, owner: node.dataset.owner,
        state: node.dataset.state, title: node.dataset.title, search: node.dataset.search,
        save: node.querySelector(".card__save"), link: node.querySelector(".card__link")
    }));
    if (!input || !status || !cards.length) return;
    const ids = new Set(cards.map(c => c.id));
    const options = {
        categories: ["all", ...new Set(cards.map(c => c.category))],
        owners: ["all", ...new Set(cards.map(c => c.owner))],
        states: ["all", ...new Set(cards.map(c => c.state))]
    };
    const storageKey = "project-atlas.saved.v1";
    let favorites;
    try { favorites = restoreFavorites(localStorage.getItem(storageKey), ids); }
    catch { favorites = new Set(); }
    let filters = readFilters(location.href, options), visible = [], lastId = null, renderedSort = "default";

    function announce(message) { feedback.textContent = message; }
    function syncUrl() {
        if (location.protocol === "file:") return;
        try { history.replaceState(null, "", filterUrl(location.href, filters)); } catch {}
    }

    function syncControls() {
        if (input.value !== filters.q) input.value = filters.q;
        el("owner").value = filters.owner;
        el("state").value = filters.state;
        el("sort").value = filters.sort;
        chips.forEach(chip => chip.setAttribute("aria-pressed", String(chip.dataset.category === filters.category)));
        views.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === filters.view)));
        el("saved-only").setAttribute("aria-pressed", String(filters.saved));
        el("saved-count").textContent = favorites.size;
        el("explore").classList.toggle("list-view", filters.view === "list");
        cards.forEach(card => {
            const saved = favorites.has(card.id);
            card.save.textContent = saved ? "★" : "☆";
            card.save.setAttribute("aria-label", (saved ? "Remove saved " : "Save ") + card.title);
            card.save.setAttribute("aria-pressed", String(saved));
        });
    }

    function apply({ updateUrl = true } = {}) {
        visible = cards.filter(card => matches(card, filters, favorites));
        const visibleIds = new Set(visible.map(card => card.id));
        cards.forEach(card => { card.node.hidden = !visibleIds.has(card.id); });
        groups.forEach(group => {
            const children = cards.filter(c => c.category === group.dataset.cat);
            const count = children.filter(c => visibleIds.has(c.id)).length;
            if (renderedSort !== filters.sort) {
                const grid = group.querySelector(".grid");
                [...children].sort((a,b) => compareCards(a,b,filters.sort)).forEach(c => grid.appendChild(c.node));
            }
            group.querySelector(".group__count").textContent = count;
            group.hidden = count === 0;
        });
        renderedSort = filters.sort;
        chips.forEach(chip => {
            const available = cards.filter(c => matches(c,filters,favorites,true) &&
                (chip.dataset.category === "all" || c.category === chip.dataset.category)).length;
            chip.querySelector("span").textContent = available;
        });
        syncControls();
        status.textContent = "Showing " + visible.length + " of " + cards.length + " destinations" + (filters.saved ? " · Saved only" : "");
        empty.hidden = visible.length !== 0;
        el("discover").disabled = visible.length === 0;
        el("hero-discover").disabled = visible.length === 0;
        if (updateUrl) syncUrl();
    }

    function reset() {
        filters = { ...defaults };
        announce("Filters reset.");
        apply();
    }

    function change(key, value) {
        filters[key] = value;
        announce("");
        apply();
    }

    function toggleSaved(card) {
        const saved = favorites.has(card.id);
        if (saved) favorites.delete(card.id);
        else favorites.add(card.id);
        let persistent = true;
        try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); }
        catch { persistent = false; }
        announce((saved ? "Removed from saved: " : "Saved: ") + card.title + (persistent ? "" : " (this session only)."));
        apply();
        if (card.node.hidden) el("saved-only").focus();
    }

    function surprise() {
        const card = chooseCard(visible,lastId);
        if (!card) return;
        cards.forEach(c => c.node.classList.toggle("is-spotlight", c.id === card.id));
        lastId = card.id;
        announce("Discovered: " + card.title + ". Press Enter on the focused link to open.");
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        card.link.focus({ preventScroll: true });
    }

    async function share() {
        const url = filterUrl(location.href, filters);
        url.hash = "explore";
        if (location.protocol === "file:") { announce("Open the published atlas to share a public link."); return; }
        try {
            if (!navigator.clipboard) throw Error("Clipboard unavailable");
            await navigator.clipboard.writeText(url.href);
            announce(filters.saved ? "Copied filters. Saved projects stay on this device." : "Filtered link copied.");
        } catch {
            announce("Copy the current address from your browser. Filters are already in the URL.");
        }
    }

    input.addEventListener("input", event => {
        if (!event.isComposing) change("q", input.value.slice(0,160));
    });
    input.addEventListener("compositionend", () => change("q", input.value.slice(0,160)));
    input.addEventListener("keydown", event => {
        if (event.key === "Escape") { change("q", ""); input.blur(); }
    });
    document.addEventListener("keydown", event => {
        const target = document.activeElement;
        const typing = target && (["INPUT","TEXTAREA","SELECT"].includes(target.tagName) || target.isContentEditable);
        if (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault(); input.focus(); input.select();
        }
    });
    chips.forEach(chip => chip.addEventListener("click", () => change("category", chip.dataset.category)));
    views.forEach(button => button.addEventListener("click", () => change("view", button.dataset.view)));
    for (const key of ["owner", "state", "sort"]) el(key).addEventListener("change", () => change(key,el(key).value));
    el("saved-only").addEventListener("click", () => change("saved", !filters.saved));
    el("discover").addEventListener("click", surprise);
    el("hero-discover").addEventListener("click", surprise);
    el("share-view").addEventListener("click", share);
    el("reset").addEventListener("click", reset);
    el("empty-reset").addEventListener("click", reset);
    cards.forEach(card => {
        card.save.addEventListener("click", () => toggleSaved(card));
    });
    navLinks.forEach(link => link.addEventListener("click", () => {
        const target = document.getElementById(link.getAttribute("href").slice(1));
        if (target && target.hidden && target.dataset.cat) {
            filters = { ...defaults, category: target.dataset.cat, view: filters.view };
            apply();
        }
    }));
    window.addEventListener("popstate", () => {
        filters = readFilters(location.href,options);
        apply({ updateUrl: false });
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) navLinks.forEach(link => {
                    const active = link.getAttribute("href") === "#" + entry.target.id;
                    link.classList.toggle("is-active", active);
                    if (active) link.setAttribute("aria-current", "location");
                    else link.removeAttribute("aria-current");
                });
            });
        }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });
        navLinks.forEach(link => {
            const target = document.getElementById(link.getAttribute("href").slice(1));
            if (target) observer.observe(target);
        });
    }

    apply({ updateUrl: false });
    el("explorer-controls").hidden = false;
    el("hero-discover").hidden = false;
    el("search-box").hidden = false;
    cards.forEach(card => { card.save.hidden = false; });
})();
