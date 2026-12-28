import type { CosmeticEntry } from "@traprush-wiki/types";
import { find, inCategory } from "../data.ts";
import { html, Raw } from "../html.ts";
import { article, href, image } from "../ui.ts";

const UNITS = 24;
const HAT = { w: 20, h: 18, sink: 3 };
const GLASSES = { w: 14, h: 6, eyes: 2 };
const part = (value: number) => `${(value / UNITS) * 100}%`;

interface Outfit {
    skin: CosmeticEntry;
    hat?: CosmeticEntry;
    glasses?: CosmeticEntry;
}

const wornBy = ({ skin, hat, glasses }: Outfit) => [skin, glasses, hat].filter((e) => e !== undefined);

export function model({ skin, hat, glasses }: Outfit): Raw {
    const { head, eyes, eyesX } = skin.skin!;
    const layer = (e: CosmeticEntry, x: number, y: number, w: number, h: number) =>
        html`<img class="pixel" src="/${e.img}" alt="" style="left:${part(x)};top:${part(y)};width:${part(w)};height:${part(h)}" />`;
    return html`<div class="stage skins"><div class="model" role="img" aria-label="${wornBy({ skin, hat, glasses }).map((e) => e.name).join(", ")}">
            <img class="pixel" src="/${skin.img}" alt="" style="inset:0;width:100%;height:100%" />
            ${glasses && layer(glasses, UNITS / 2 + eyesX - GLASSES.w / 2, eyes - GLASSES.eyes, GLASSES.w, GLASSES.h)}
            ${hat && layer(hat, UNITS / 2 - HAT.w / 2, head + HAT.sink - HAT.h, HAT.w, HAT.h)}</div></div>`;
}

const figure = (outfit: Outfit) => html`${model(outfit)}<p>${wornBy(outfit).map((e, i) => html`${i > 0 && " + "}<a href="${href(e)}">${e.name}</a>`)}</p>`;

const choices = (name: string, title: string, entries: CosmeticEntry[], chosen?: CosmeticEntry) => html`<fieldset><legend>${title}</legend><div>
    ${name !== "skin" && html`<label title="None"><input type="radio" name="${name}" value="" ${!chosen && html`checked`} /><span>None</span></label>`}
    ${entries.map((e) => html`<label title="${e.name}"><input type="radio" name="${name}" value="${e.id}" aria-label="${e.name}" ${e === chosen && html`checked`} />${image(e, 48)}</label>`)}</div></fieldset>`;

const start = (): Outfit => ({ skin: find("skin-sprig") as CosmeticEntry, hat: find("hat-wizard-hat") as CosmeticEntry });

export function dressingRoom(): Raw {
    const outfit = start();
    return article("Dressing Room", [["Cosmetics", "/cosmetics/"], ["Dressing Room", "/dressing-room/"]], "Try on any skin, hat and glasses together. The address keeps your outfit, so you can share it.",
        html`<form class="dressing"><div data-model>${figure(outfit)}</div><button type="button" data-shuffle>Surprise me</button>
            <div class="choices">${choices("skin", "Skin", inCategory("skins"), outfit.skin)}${choices("hat", "Hat", inCategory("hats"), outfit.hat)}${choices("glasses", "Glasses", inCategory("glasses"), outfit.glasses)}</div></form>`);
}

export function mountDressingRoom(root: HTMLElement) {
    const form = root.querySelector<HTMLFormElement>(".dressing")!;
    const model = form.querySelector("[data-model]")!;
    const pick = (cat: "skins" | "hats" | "glasses", id: FormDataEntryValue | null) => inCategory(cat).find((e) => e.id === id);
    const show = (save: boolean) => {
        const data = new FormData(form);
        const outfit = { skin: pick("skins", data.get("skin"))!, hat: pick("hats", data.get("hat")), glasses: pick("glasses", data.get("glasses")) };
        model.innerHTML = figure(outfit).value;
        if (!save) return;
        const query = new URLSearchParams(Object.entries(outfit).flatMap(([name, e]) => (e ? [[name, e.id]] : [])));
        history.replaceState(history.state, "", `/dressing-room/?${query}`);
    };
    const select = (name: string, id: string) => {
        for (const input of form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)) input.checked = input.value === id;
    };
    const query = new URLSearchParams(location.search);
    if (query.size) {
        if (pick("skins", query.get("skin"))) select("skin", query.get("skin")!);
        select("hat", pick("hats", query.get("hat"))?.id ?? "");
        select("glasses", pick("glasses", query.get("glasses"))?.id ?? "");
    }
    show(false);
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("change", () => show(true));
    form.querySelector("[data-shuffle]")!.addEventListener("click", () => {
        for (const name of ["skin", "hat", "glasses"]) {
            const inputs = [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
            inputs[Math.floor(Math.random() * inputs.length)].checked = true;
        }
        show(true);
    });
}
