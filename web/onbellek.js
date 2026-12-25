



const KOK = new URL("./", self.location).href, SURUM = new URL(self.location).searchParams.get("s");
const depo = v1 => "divit-" + (/^r\/([^/]+)\//.exec(v1.slice(KOK.length))?.[1] ?? "sayfa");
const koy = (v2, v3) => caches.open(depo(v2.url)).then(v4 => v4.put(v2, v3)).catch(() => {});
self.addEventListener("install", v5 => {
const v6 = new Request(KOK, {cache: "no-cache"});
v5.waitUntil(fetch(v6).then(v3 => v3.ok && koy(v6, v3)).catch(() => {}));
});
self.addEventListener("activate", v5 => v5.waitUntil((async () => {
for (const v7 of await caches.keys()) if (v7.startsWith("divit-") && v7 !== "divit-" + SURUM && v7 !== depo(KOK)) await caches.delete(v7);
await self.clients.claim();
})()));
self.addEventListener("fetch", v5 => {
const {method: v8, url: v9} = v5.request;
if (v8 !== "GET" || !v9.startsWith(KOK) || /\.(zip|wasm|onnx)$/.test(v9)) return;
const va = () => caches.match(v5.request).catch(() => null);
const vb = async () => {
const v3 = await fetch(v5.request);
if (v3.ok) v5.waitUntil(koy(v5.request, v3.clone()));
return v3;
};
const vc = async () => {
if (v9.startsWith(KOK + "r/")) return await va() ?? vb();
try { return await vb(); } catch (vd) { const v3 = await va(); if (v3) return v3; throw vd; }
};
v5.respondWith(vc().then(v3 => {
const ve = new Headers(v3.headers);
for (const [v7, vf] of [["Opener", "same-origin"], ["Embedder", "require-corp"], ["Resource", "same-origin"]]) ve.set(`Cross-Origin-${v7}-Policy`, vf);
return new Response(v3.body, {status: v3.status, statusText: v3.statusText, headers: ve});
}));
});
