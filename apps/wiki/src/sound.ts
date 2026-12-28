import type { NamedSound } from "@traprush-wiki/types";
import { html, Raw } from "./html.ts";

export const player = ({ label, src, seconds }: NamedSound, owner = ""): Raw =>
    html`<button type="button" class="sound" data-sound="/${src}" data-length="${seconds} s" aria-label="Play ${owner && `${owner}: `}${label}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path class="play-icon" d="M6 4h4v2h3v2h3v2h3v4h-3v2h-3v2h-3v2H6z" /><path class="stop-icon" d="M5 5h14v14H5z" /></svg>
        <span role="status">${seconds} s</span><i><i></i></i></button>`;

export const sounds = (list: NamedSound[], owner = ""): Raw =>
    html`<ul class="sounds">${list.map((s) => html`<li><b>${s.label}</b>${player(s, owner)}</li>`)}</ul>`;

let stop: (() => void) | undefined;

function play(button: HTMLButtonElement) {
    const audio = new Audio(button.dataset.sound);
    const text = button.querySelector("span")!;
    const bar = button.querySelector<HTMLElement>("i > i")!;
    let progress: Animation | undefined;
    let done = false;
    const finish = (message = button.dataset.length!) => {
        if (done) return;
        done = true;
        audio.pause();
        progress?.cancel();
        button.classList.remove("playing");
        text.textContent = message;
        if (stop === finishNow) stop = undefined;
    };
    const finishNow = () => finish();
    stop = finishNow;
    text.textContent = button.dataset.length!;
    button.classList.add("playing");
    audio.addEventListener("playing", () => {
        if (!done) progress = bar.animate([{ width: "0" }, { width: "100%" }], { duration: audio.duration * 1000, fill: "forwards" });
    });
    audio.addEventListener("ended", finishNow);
    audio.play().catch((error: DOMException) => {
        if (done) return;
        console.error(error);
        finish(error.name === "NotAllowedError" ? "Blocked" : "Could not play");
    });
}

export const stopSound = () => stop?.();

export function mountSounds() {
    document.addEventListener("click", (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>(".sound");
        if (!button) return;
        const wasPlaying = button.classList.contains("playing");
        stopSound();
        if (!wasPlaying) play(button);
    });
}
