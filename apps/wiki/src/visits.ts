const COUNTER = "https://namerio2.goatcounter.com";
const SITE = "wiki.traprush.io";

interface Visit {
    path: string;
    title: string;
    referrer: string;
}

declare global {
    interface Window {
        goatcounter?: { no_onload?: boolean; count?: (visit: Visit) => void };
    }
}

const waiting: Visit[] = [];
let last: string | undefined;

export function mountVisits() {
    if (location.hostname !== SITE) return;
    window.goatcounter = { no_onload: true };
    const script = document.createElement("script");
    script.async = true;
    script.dataset.goatcounter = `${COUNTER}/count`;
    script.src = "https://gc.zgo.at/count.js";
    script.addEventListener("load", () => waiting.splice(0).forEach((visit) => window.goatcounter?.count?.(visit)));
    document.head.append(script);
}

export function countVisit(path: string, title: string) {
    if (location.hostname !== SITE || path === last) return;
    const visit = { path, title, referrer: last === undefined ? document.referrer : location.origin + last };
    last = path;
    if (window.goatcounter?.count) window.goatcounter.count(visit);
    else waiting.push(visit);
}
