

const R = new URL("./", self.location).href, SURUM = R.split("/").at(-2);

const IZLEK = self.crossOriginIsolated ? Math.max(1, Math.min(8, navigator.hardwareConcurrency >> 1)) : 1;

const HIZLI = WebAssembly.validate(Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 15, 1, 13, 0,
65, 1, 253, 15, 65, 2, 253, 15, 253, 128, 2, 11));
const MOTOR = ["ocrmotor.wasm", "ocrmotor_sade.wasm"];
const yolla = (v1, v2) => self.postMessage({tur: v1, ...v2});
let py, api, cagir, dikis, ocr, ayar, liste;



async function getir([v3, v4]) {
const v5 = await self.caches?.open("divit-" + SURUM).catch(() => null);
const v6 = await v5?.match(R + v3), v7 = v6 ?? await fetch(R + v3), v8 = [], v9 = v7.body.getReader();
for (let va; !(va = await v9.read()).done;) { v8.push(va.value); ilerle(va.value.length); }
const vb = new Blob(v8);
if (vb.size !== v4) throw new TypeError(v3);
if (!v6) v5?.put(R + v3, new Response(vb)).catch(() => {});
return new Uint8Array(await vb.arrayBuffer());
}
let gelen = 0, toplam = 1, parca;
const ilerle = vc => yolla("yukleme", {oran: Math.min(.99, (gelen += vc) / toplam), parca});

const inerse = vd => vd.catch(ve => { throw ve instanceof TypeError ? new Error("INMEDI") : ve; });



let yaziGeldi;
async function parcaAl(v3) {
if (v3 === "yeniden") return;
if (v3.startsWith("yazitipi:")) {
yolla("yazitipi", {ad: v3 = v3.slice(9)});
py.FS.writeFile(`/yazitipi_pc/${v3}.ttf`, await new Promise(vf => yaziGeldi = vf));
return cagir("yazitipi_geldi", JSON.stringify([v3]));
}
const vg = Object.entries(liste.parcalar[v3]).filter(([vi]) => vi !== MOTOR[+HIZLI]), vh = vg.map(([vi]) => vi);
[gelen, toplam, parca] = [0, vg.reduce((vc, [, vb]) => vc + vb, 0), v3];
const vj = await inerse(Promise.all(vg.map(getir)));
if (v3 === "heif") {
py.unpackArchive(vj[0], "zip", {extractDir: "/"});
return py.runPython("import pillow_heif; pillow_heif.register_heif_opener(); pillow_heif.options.DECODE_THREADS = 0");
}
ocr ??= py.pyimport("ocrmotoru");
const vk = vj[vh.indexOf(MOTOR[+!HIZLI])];
if (vk) ayriModul(vk);

const vl = ocr.M ?? await (await inerse(import(R + "ocrmotor.mjs"))).default(ayar = {wasmBinary: vk, wasmMemory: bellek(), izlek: IZLEK});
if (!ocr.M) vl.FS.mkdir("/m");
vh.forEach((vi, vm) => vi.endsWith(".onnx") && vl.FS.writeFile("/m/" + vi, vj[vm], {canOwn: true}));
ocr.M = vl;
}



const BEKLER = self.crossOriginIsolated && "grow" in SharedArrayBuffer.prototype;
let kutu, durum;
function yaziBekle(v3) {
kutu ??= new SharedArrayBuffer(8, {maxByteLength: 2 ** 28});
durum ??= new Int32Array(kutu, 0, 2);
Atomics.store(durum, 0, 0);
yolla("yazitipi", {ad: v3, kutu});
Atomics.wait(durum, 0, 0);
py.FS.writeFile(`/yazitipi_pc/${v3}.ttf`, new Uint8Array(kutu, 8, durum[1]).slice());
}



function ayriModul(vk) {
const {userAgent: vn} = navigator, vo = Worker.prototype.postMessage;
if (!vn.includes("AppleWebKit/") || vn.includes("Chrome/")) return;
Worker.prototype.postMessage = function (vp, ...v2) {
if (vp?.cmd === "load") vp.wasmModule = new WebAssembly.Module(vk);
return vo.call(this, vp, ...v2);
};
}


function bellek() {
for (const vq of [65536, 32768, 16384]) {
try { return new WebAssembly.Memory({initial: 1024, maximum: vq, shared: true}); } catch {   }
}
}

async function kur(vr) {
const [vs, vj] = await inerse((async () => {
const v7 = await fetch(R + "liste.json");
if (!v7.ok) throw new TypeError("liste.json");
liste = await v7.json();
toplam = Object.values(liste.dosyalar).reduce((vi, vb) => vi + vb);
const [va, , ...vt] = await Promise.all([import(R + "pyodide/pyodide.mjs"), import(R + "pyodide/pyodide.asm.mjs"),
...Object.entries(liste.dosyalar).map(getir)]);
return [va, Object.fromEntries(Object.keys(liste.dosyalar).map((v3, vm) => [R + v3, vt[vm]]))];
})());
const {fetch: vu} = self;
self.fetch = (vi, ...v2) => vj[vi] ? Promise.resolve(new Response(vj[vi], {headers: {"content-type": "application/wasm"}})) : vu(vi, ...v2);
py = await vs.loadPyodide({indexURL: R + "pyodide/"});
self.fetch = vu;
for (const v3 of ["motor.zip", "yazitipi.zip"]) py.unpackArchive(vj[R + v3], "zip", {extractDir: "/"});
py.runPython("import sys; sys.path[:0] = ['/divit/web', '/divit', '/paketler']");
[api, dikis] = [py.pyimport("api"), py.pyimport("dikis")];
api.bildir = vp => yolla("olay", JSON.parse(vp));
if (BEKLER) dikis.bekle = yaziBekle;
cagir = api.cagir;
cagir("kur", JSON.stringify([vr, bolge(vr)]));
}


function bolge(vr) {
const vv = navigator.languages.find(vt => vt.startsWith(vr)) ?? vr;
const parca = (v8, v1) => v8.find(va => va.type === v1)?.value ?? "";
const vw = (vx, v1, ...vy) => parca(new Intl.DateTimeFormat(vv, vx).formatToParts(new Date(...vy)), v1);
const vz = new Intl.NumberFormat(vv, {useGrouping: true, minimumFractionDigits: 1}).formatToParts(1234567.5);
const v10 = new Intl.DateTimeFormat(vv, {dateStyle: "short"}).formatToParts(new Date(2024, 2, 5));
const vb = {0x0E: parca(vz, "decimal"), 0x0F: parca(vz, "group"), 0x1D: parca(v10, "literal").trim() || "/",
0x1F: v10.map(va => va.type === "year" ? "yyyy" : ({day: "d", month: "M"})[va.type]?.repeat(va.value.length) ?? va.value).join(""),
0x28: vw({hour: "numeric", hour12: true}, "dayPeriod", 2024, 0, 1, 9), 0x29: vw({hour: "numeric", hour12: true}, "dayPeriod", 2024, 0, 1, 21)};
for (let vm = 0; vm < 7; vm++) {
vb[0x2A + vm] = vw({weekday: "long"}, "weekday", 2024, 0, 1 + vm);
vb[0x31 + vm] = vw({weekday: "short"}, "weekday", 2024, 0, 1 + vm);
}
for (let vm = 0; vm < 12; vm++) {
vb[0x38 + vm] = vw({month: "long"}, "month", 2024, vm, 1);
vb[0x44 + vm] = vw({month: "short"}, "month", 2024, vm, 1);
}
return vb;
}
const isler = {
yazitipi({veri: v11}) { yaziGeldi(v11); },
yazitipleri({liste: v12}) { cagir("yazitipleri", JSON.stringify([v12])); },
dosya({dosyalar: vg}) {
for (const {yol: v13, dosya: v14} of vg) {
const vm = v13.lastIndexOf("/"), v15 = v13.slice(0, vm);
py.FS.analyzePath(v15).exists ? py.FS.unmount(v15) : py.FS.mkdirTree(v15);
py.FS.mount(py.FS.filesystems.WORKERFS, {blobs: [{name: v13.slice(vm + 1), data: v14}]}, v15);
}
},
async cagir({ad: v3, arg: v16}) {
try {
if (v3 === "oku") return yolla("yanit", {sonuc: new Blob([py.FS.readFile(v16[0])])});
let vf;
while ((vf = JSON.parse(cagir(v3, JSON.stringify(v16))))?.gerek) await parcaAl(vf.gerek);
yolla("yanit", vf?.hata ? {hata: vf.hata} : {sonuc: vf});
} catch (ve) {
const v17 = String(ve.message || ve).trim().split("\n").at(-1);
let v18 = !/abort|memory/i.test(v17);
try { v18 &&= py.runPython("1") === 1; } catch { v18 = false; }
yolla("yanit", {hata: v17, yeniden: !v18});
}
},
};
let hazir;
self.onmessage = async ({data: vp}) => {
if (vp.tur === "kur") {
hazir = kur(vp.dil).then(() => { yolla("hazir"); return true; }, ve => yolla("olmadi", {hata: String(ve.message || ve)}));
return;
}
if (await hazir) isler[vp.tur](vp);
};
