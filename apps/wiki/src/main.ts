import "./style.css";
import { footer, header } from "./chrome.ts";
import { category, loadWiki, seasonStamp, wiki } from "./data.ts";
import { html } from "./html.ts";
import { pageTitle, pathParts, resolvePage, search, searchUrl } from "./page.ts";
import { mountSounds, stopSound } from "./sound.ts";
import { href, image } from "./ui.ts";
import { countVisit, mountVisits } from "./visits.ts";

const main = document.getElementById("main")!;

function bindToggle(name: string) {
    const button = document.querySelector<HTMLButtonElement>(`[data-${name}]`)!;
    const root = document.documentElement;
    button.ariaPressed = String(root.classList.contains(name));
    button.addEventListener("click", () => {
        const on = root.classList.toggle(name);
        button.ariaPressed = String(on);
        try {
            localStorage.setItem(`wiki-${name}`, on ? "1" : "0");
        } catch {}
    });
}

function renderChrome() {
    for (const [id, content] of [["header", header], ["footer", footer]] as const) {
        const root = document.getElementById(id)!;
        if (!root.childElementCount) root.innerHTML = content().value;
    }
    bindToggle("night");
    bindToggle("wide");

    const form = document.querySelector<HTMLFormElement>(".search")!;
    const input = form.querySelector("input")!;
    const box = form.querySelector<HTMLElement>(".suggestions")!;
    const close = () => (box.hidden = true);
    input.addEventListener("input", () => {
        const found = search(input.value).slice(0, 8);
        box.hidden = !found.length;
        box.innerHTML = html`${found.map((e) => html`<a href="${href(e)}">${image(e, 28)}<span>${e.name}</span><small>${category(e.cat).name}</small></a>`)}`.value;
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        close();
        if (input.value.trim()) void navigate(searchUrl(input.value.trim()));
    });
    form.addEventListener("focusout", (event) => {
        if (!form.contains(event.relatedTarget as Node | null)) close();
    });
    form.addEventListener("keydown", (event) => event.key === "Escape" && close());
    box.addEventListener("mousedown", (event) => event.preventDefault());
    document.addEventListener("click", (event) => {
        document.querySelectorAll<HTMLDetailsElement>(".menu details[open]").forEach((menu) => {
            if (!menu.contains(event.target as Node)) menu.open = false;
        });
    });
}

const samePage = (a: string, b: string) => pathParts(a).join("/") === pathParts(b).join("/");

let navigation = 0;

async function route() {
    const current = ++navigation;
    const { pathname, search: query, hash } = location;
    if (pathParts(pathname)[0] === "random") {
        const entry = wiki.entries[Math.floor(Math.random() * wiki.entries.length)];
        history.replaceState(null, "", href(entry));
        return route();
    }
    const page = resolvePage(pathname, new URLSearchParams(query));
    if (current !== navigation) return;
    const isBuilt = main.dataset.built !== undefined && samePage(main.dataset.built, pathname) && !query && main.dataset.seasons === seasonStamp();
    stopSound();
    delete main.dataset.built;
    document.title = pageTitle(page);
    if (!isBuilt) main.innerHTML = page.body.value;
    main.querySelectorAll<HTMLElement>("[data-until]").forEach((note) => (note.hidden = Date.now() >= Date.parse(note.dataset.until!)));
    document.querySelectorAll<HTMLDetailsElement>(".menu details").forEach((menu) => (menu.open = false));
    document.querySelector<HTMLElement>(".suggestions")!.hidden = true;
    page.mount?.(main);
    if (!page.hidden) countVisit(pathParts(pathname).map((part) => `/${part}`).join("") + "/", page.title || "Main page");
    const y: number | undefined = history.state?.y;
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (y !== undefined) scrollTo(0, y);
    else if (target) target.scrollIntoView();
    else if (!isBuilt) scrollTo(0, 0);
}

let scrollTimer: ReturnType<typeof setTimeout> | undefined;
const saveScroll = () => {
    clearTimeout(scrollTimer);
    history.replaceState({ y: scrollY }, "");
};

function navigate(url: string) {
    saveScroll();
    if (url !== location.pathname + location.search + location.hash) history.pushState(null, "", url);
    else history.replaceState(null, "");
    return route();
}

function mountRouter() {
    history.scrollRestoration = "manual";
    addEventListener("scroll", () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(saveScroll, 200);
    }, { passive: true });
    addEventListener("popstate", () => {
        clearTimeout(scrollTimer);
        void route();
    });
    document.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
        if (!link || link.target || link.download || link.origin !== location.origin || /\.\w+$/.test(link.pathname)) return;
        event.preventDefault();
        void navigate(link.pathname + link.search + link.hash);
    });
}

document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (link && link.origin !== location.origin) {
        link.target = "_blank";
        link.rel = "noopener";
    }
}, true);

document.querySelector(".skip")!.addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
});

try {
    await loadWiki();
    renderChrome();
    mountRouter();
    mountSounds();
    mountVisits();
    await route();
} catch (error) {
    console.error(error);
    if (main.dataset.built === undefined) main.innerHTML = `<main class="page"><h1>The wiki could not be loaded</h1><p>Check your connection and reload the page.</p></main>`;
}
