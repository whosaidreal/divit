"use strict";



const R = new URL("./", document.currentScript.src).href;
const INDIR = "../indir.html";
const UA = navigator.userAgent, TELEFON = /iPhone|iPad|Android/.test(UA) || UA.includes("Macintosh") && navigator.maxTouchPoints > 1;
const $ = v1 => document.querySelector(v1);
const sakla = {
oku(v2, v3) { try { return JSON.parse(localStorage.getItem("divit." + v2)) ?? v3; } catch { return v3; } },
yaz(v2, v3) { try { localStorage.setItem("divit." + v2, JSON.stringify(v3)); } catch {   } },
};
let T, dil, sayfa, calisan = null;
const acik = {};

function tr(v4, v3 = {}) {
let v5 = T.sozluk[v4] ?? v4;
if (Array.isArray(v5)) v5 = v5[v3.count === 1 ? 0 : 1];
return v5.replace(/\{(\w+)\}/g, (v6, v7) => v3[v7] ?? v6);
}
function el(v8, v9, ...va) {
const [v7, ...vb] = v8.split("."), vc = document.createElement(v7);
if (vb.length) vc.className = vb.join(" ");
for (const [v2, v3] of Object.entries(v9 || {})) v2 in vc ? vc[v2] = v3 : vc.setAttribute(v2, v3);
vc.append(...va.flat(Infinity).filter(vd => vd != null && vd !== false));
return vc;
}
const boyut = ve => ve >= 1048576 ? (ve / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(ve / 1024)) + " KB";
const uzanti = v7 => (/\.[^.]+$/.exec(v7.toLowerCase()) || [""])[0];
const gorsel = v7 => `${R}gorsel/${v7}.webp`;
async function tablo(vf) {
const vg = await fetch(`${R}tablo_${vf}.json`);
if (!vg.ok) throw new Error(vg.status);
return vg.json();
}


const ISLER = ["calistir", "paketle", "oku"], ONCE = [...ISLER, "plan", "sayfa_sayisi"];
const birakildi = () => new DOMException("", "AbortError");
const motor = {
no: 0, sira: [], suren: null, dosyalar: new Map(), hazir: false, hata: "",
ac() {
this.w?.terminate();
const vh = this.w = new Worker(R + "isci.js", {type: "module"});
[this.hazir, this.hata, this.suren] = [false, "", null];
vh.onmessage = ({data: v6}) => { if (vh === this.w) this.ileti(v6); };
vh.onerror = vi => { if (vh === this.w) this.hazir ? this.ileti({hata: vi.message, yeniden: true}) : this.acilmadi("INMEDI"); };
altYaz(0);
vh.postMessage({tur: "kur", dil});
yaziTipleri.yolla();
vh.postMessage({tur: "dosya", dosyalar: [...this.dosyalar].map(([vj, vk]) => ({yol: vj, dosya: vk}))});
},
ileti(v6) {
if (v6.tur === "olay") return olay(v6);
if (v6.tur === "yazitipi") return yaziTipleri.ver(v6);
if (v6.tur === "yukleme" && !v6.parca) return altYaz(v6.oran);
if (v6.tur === "yukleme") return v6.parca !== "heif" && calisan?.ilerle({biten: v6.oran, toplam: 1, metin: v6.parca === "foto" ?
tr("Fotoğraf düzeltme motoru indiriliyor… (yalnız ilk seferde)") : tr("OCR motoru indiriliyor… (yalnız ilk seferde)")});
if (v6.tur === "olmadi") return this.acilmadi(v6.hata);
if (v6.tur === "hazir") {
this.hazir = true;
altYaz(1);
sayfa?.planYaz?.();
return this.yurut();
}
const v1 = this.suren;
this.suren = null;
if (v6.yeniden) this.ac();
"hata" in v6 ? v1?.olmadi(new Error(v6.hata)) : v1.tamam(v6.sonuc);
this.yurut();
},
acilmadi(vl) {
this.w.terminate();
this.hata = vl;
altYaz(-1);
console.error(vl);
pencere({baslik: tr("Divit açılamadı"), cesit: "hata"}, vl === "INMEDI" ? hataYazisi(vl) :
tr("Tarayıcınızı güncelleyin ya da başka bir tarayıcı (Chrome, Edge, Firefox, Safari) deneyin."),
el("button.dugme.yesil", {onclick: () => { this.ac(); $("#pencere").close(); }}, tr("Yeniden Dene")))
.then(() => { if (this.hata) { this.durdur(); calisan?.birak(); } });
},
yurut() {
if (!this.hazir || this.suren || !this.sira.length) return;
[this.suren] = this.sira.splice(Math.max(0, this.sira.findIndex(vd => ONCE.includes(vd.ad))), 1);
this.w.postMessage({tur: "cagir", ad: this.suren.ad, arg: this.suren.arg});
},
cagir(v7, ...vm) {
return new Promise((vn, vo) => { this.sira.push({ad: v7, arg: vm, tamam: vn, olmadi: vo}); this.yurut(); });
},
birak(vp) {
const [vq, vr] = [[], []];
for (const vd of this.sira) (vp(vd) ? vr : vq).push(vd);
this.sira = vq;
for (const vd of vr) vd.olmadi(birakildi());
},
yolla(vj, vk) {
this.dosyalar.set(vj, vk);
this.w.postMessage({tur: "dosya", dosyalar: [{yol: vj, dosya: vk}]});
},
ekle(vk) {
const vj = `/giris/${++this.no}/${vk.name.replace(/[\/\\:*?"<>|]/g, "_")}`;
this.yolla(vj, vk);
return vj;
},
cikar(vj) {
this.dosyalar.delete(vj);
this.birak(vd => vd.arg.flat().includes(vj));
},
durdur() {
this.birak(vd => ISLER.includes(vd.ad));
if (ISLER.includes(this.suren?.ad)) this.ac();
},

async yenisi(vf) {
if (vf.tutamac) {
const vs = Object.assign(await vf.tutamac.getFile(), {tutamac: vf.tutamac});
return vs.size === vf.size && vs.lastModified === vf.lastModified ? null : vs;
}
if (!UA.includes("Firefox/")) return vf.slice(0, 1).arrayBuffer().then(() => null);
let ve = 0;
for (const vt = vf.stream().getReader(); ;) {
const {done: vu, value: vv} = await vt.read();
if (vu) break;
ve += vv.length;
}
return ve === vf.size ? null : new Response(vf.stream()).blob();
},
async tazele(v1) {
let vw = false;
for (const vd of v1.satirlar) {
let vs;
try { vs = await this.yenisi(this.dosyalar.get(vd.yol)); } catch {
throw new Error(tr("“{ad}” eklendikten sonra değişmiş, taşınmış ya da silinmiş. Dosyayı yeniden ekleyin.", {ad: vd.ad}));
}
if (!vs) continue;
this.yolla(vd.yol, vs);
vd.boy = vs.size;
v1.yenilendi(vd.yol);
vw = true;
}
return vw;
},
};


const yaziTipleri = {
async al(vx) {
if (!window.queryLocalFonts) return;
const {state: vy} = await navigator.permissions.query({name: "local-fonts"}).catch(() => ({}));
if (vy === "granted" || vx && vy === "prompt") await (this.istek ??= this.iste(vy === "prompt"));
},
async iste(vz) {
if (vz) calisan?.ilerle({metin: tr("Tarayıcı yazı tiplerinizi sorarsa “İzin ver”i seçin: çıktı, belgenizle birebir aynı görünür.")});
try {
this.liste = new Map((await queryLocalFonts()).map(vs => [vs.postscriptName, vs]));
this.yolla();
} catch { this.istek = null; }
if (vz) calisan?.ilerle({metin: tr("Hazırlanıyor...")});
},
yolla() {
if (this.liste) motor.w.postMessage({tur: "yazitipleri", liste: [...this.liste.values()].map(vs => [vs.fullName, vs.family, vs.postscriptName])});
},
async ver({ad: v7, kutu: v10}) {
let v11;
try {
v11 = new Uint8Array(await (await this.liste.get(v7).blob()).arrayBuffer());
if (v10?.byteLength < 8 + v11.length) v10.grow(8 + v11.length);
} catch { v11 = new Uint8Array(0); }
if (!v10) return motor.w.postMessage({tur: "yazitipi", veri: v11}, [v11.buffer]);
const v12 = new Int32Array(v10, 0, 2);
new Uint8Array(v10, 8).set(v11);
v12[1] = v11.length;
Atomics.store(v12, 0, 1);
Atomics.notify(v12, 0);
},
};
function olay(v6) {
const v1 = calisan || sayfa;
if (v6.olay === "ilerleme") return calisan?.ilerle(v6);
if (v6.olay === "ileti") { if (calisan) calisan.ileti = v6; return; }
if (v6.olay === "durum") return calisan?.durumYaz(v6.sira, v6.metin);
if (v6.olay === "incele") return v1.goster?.(v6);
for (const vd of Object.values(acik)) vd.dosyaOlayi?.(v6);
}


function acilir(v1, v7, v13, v14) {
const v15 = el("select.secim", {onchange: () => v1.ayarla(v7, v15.selectedIndex), ariaLabel: v13},
v14.map(vd => el("option", null, vd)));
v15.selectedIndex = Math.min(v1.ayar[v7] ?? 0, v14.length - 1);
return {e: el("label.etiketli", null, v13, v15), deger: () => v14[v15.selectedIndex]};
}
function anahtar(v1, v7, v4) {
const v2 = el("input", {type: "checkbox", checked: !!v1.ayar[v7], onchange: () => v1.ayarla(v7, v2.checked)});
return {e: el("label.anahtar", null, v2, el("i"), el("span", null, v4)), deger: () => v2.checked, kutu: v2};
}
function secici(v1, v7, v14) {
const vc = el("div.secici", {role: "group"}, v14.map((vd, v16) => el("button", {type: "button", onclick: () => {
v1.ayarla(v7, v16); v17();
}}, vd)));
const v17 = () => [...vc.children].forEach((vf, v16) => {
vf.classList.toggle("secili", v16 === (v1.ayar[v7] ?? 0)); vf.ariaPressed = v16 === (v1.ayar[v7] ?? 0);
});
v17();
return {e: vc, deger: () => v1.ayar[v7] ?? 0};
}
function yazi(v1, v7, v18, vb = "") {
const v2 = el("input.alan" + vb, {value: v1.ayar[v7] ?? "", placeholder: v18, ariaLabel: v18, autocomplete: "off",
oninput: () => v1.ayarla(v7, v2.value)});
return {e: v2, deger: () => v2.value};
}


class Sayfa {
kur(v7, v19 = {}) {
this.ad = v7;
this.ayar = {...v19, ...sakla.oku(`ayar.${v7}`, {})};
for (const v2 of this.unutulan ?? []) this.ayar[v2] = v19[v2];
this.satirlar = [];
this.oge = {};
this.e = el("section.sayfa", null, el("div.govde", null,
el("div.ust", null, el("button.geri", {onclick: () => git("home"), ariaLabel: tr("Ana Sayfa")}, "‹"), el("h1", null, this.baslik),
this.ayrinti && el("button.bilgi-dugme", {onclick: () => pencere(this.baslik, this.ayrinti), ariaLabel: tr("Bilgi")}, "i")),
el("p.aciklama", null, this.aciklama), this.govde(), this.ayarlar()), this.serit());
this.yenile();
return this;
}
ayarla(v2, v3) {
this.ayar[v2] = v3;
const v1a = {...this.ayar};
for (const vd of this.unutulan ?? []) delete v1a[vd];
sakla.yaz(`ayar.${this.ad}`, v1a);
this.yenile();
}
degerler() { return Object.fromEntries(Object.entries(this.oge).map(([v2, vi]) => [v2, vi.deger()])); }
yenile() { this.d_baslat.textContent = this.baslatYazi(); this.d_temizle.hidden = calisan === this || !this.satirlar.length; }
baslatYazi() { return ""; }


async sec() {
if (!TELEFON && window.showOpenFilePicker) {
try {
const v5 = await showOpenFilePicker({multiple: !!this.cok, types: [{description: tr("Dosyalar"), accept: {"application/octet-stream": this.uzantilar}}]});
return this.ekle(await Promise.all(v5.map(async vd => Object.assign(await vd.getFile(), {tutamac: vd}))));
} catch (vc) { if (vc.name === "AbortError") return; }
}
const v1b = el("input", {type: "file", multiple: !!this.cok, onchange: () => this.ekle([...v1b.files]),
accept: TELEFON ? "" : this.uzantilar.join(",")});
v1b.click();
}
ekle(v1c) {
if (calisan === this) return;
const v1d = v1c.filter(vf => this.uzantilar.includes(uzanti(vf.name)));
if (!v1d.length) return v1c.length && pencere(tr("Uygun Değil"), this.uygunDegil());
if (!this.cok) this.temizle();
const v1e = v1d.slice(0, this.cok ? undefined : 1).map(vf => (
{yol: motor.ekle(vf), ad: vf.name, boy: vf.size, tur: T.turler[uzanti(vf.name)] || "img", ozellik: tr("inceleniyor…")}));
this.satirlar.push(...v1e);
this.eklendi(v1e.map(vd => vd.yol));
this.yenile();
}
eklendi(v1f) {
for (const vj of v1f) motor.cagir("ozellikler", this.ad, [vj]).catch(vc =>
vc.name === "AbortError" || this.dosyaOlayi({olay: "ozellik", yol: vj, metin: "⚠ " + hataYazisi(vc.message).split("\n")[0]}));
}
yenilendi(vj) { this.eklendi([vj]); }
uygunDegil() { return tr("Lütfen PDF dosyası bırakın."); }
bos(v1g, v1h) {
return el("button.bos", {type: "button", onclick: () => this.sec()}, el("img", {src: bosResim(v1g), alt: ""}),
el("strong", null, v1h), el("span", null, tr("veya buraya tıklayıp seçin")));
}
temizle() {
for (const vd of this.satirlar) motor.cikar(vd.yol);
this.satirlar = [];
this.yenile();
}


serit() {
this.d_baslat = el("button.dugme.buyuk.yesil", {onclick: () => this.basla()});
this.d_temizle = el("button.dugme.buyuk", {onclick: () => this.temizle()}, tr("Temizle"));
this.d_durdur = el("button.dugme.buyuk", {hidden: true, onclick: () => { motor.durdur(); this.birak(); }}, "■  " + tr("Durdur"));
this.p_yazi = el("p");
this.p_dolu = el("b");
this.p = el("div.ilerleme", {hidden: true}, this.p_yazi, el("div.cubuk", null, this.p_dolu));
return el("div.alt-serit", null, this.p, this.d_baslat, this.d_durdur, this.d_temizle);
}
mesgul(v1i) {
calisan = v1i ? this : null;
this.p.hidden = this.d_durdur.hidden = !v1i;
this.d_baslat.hidden = this.d_temizle.hidden = v1i;
this.e.querySelectorAll(".kart").forEach(v2 => v2.inert = v1i);
if (v1i) return this.ilerle({biten: 0, toplam: 0, metin: motor.hazir ? tr("Hazırlanıyor...") : tr("Divit hazırlanıyor…")});
this.yenile();
if (sayfa === this) this.d_baslat.focus({preventScroll: true});
acik.split?.resimle();
}
ilerle({biten: v1j, toplam: v1k, metin: v4}) {
if (v4) this.p_yazi.textContent = v4;
this.p_dolu.style.width = v1k ? 100 * v1j / v1k + "%" : 0;
this.p_dolu.parentNode.classList.toggle("suren", !v1j);
}
durumYaz() {}
async basla(v1l = {}) {
if (!this.satirlar.length) return this.sec();
if (calisan) return pencere(tr("Bilgi"), tr("Başka bir iş sürüyor. O bitince bunu başlatabilirsiniz."));
if (motor.hata) motor.ac();
this.ileti = null;
this.satirlar.forEach((v1m, v16) => this.durumYaz(v16, ""));
const v1n = new Promise((v1m, vo) => { this.birak = () => vo(birakildi()); }), v1o = v1 => Promise.race([v1n, v1]);
let v1p;
this.mesgul(true);
try {
if (this.satirlar.some(vd => !["pdf", "img"].includes(vd.tur)) || ["DOCX", "UDF", "XLSX", "PPTX"].includes(this.kod))
await v1o(yaziTipleri.al(true));
await v1o(motor.tazele(this));
const v1q = await v1o(motor.cagir("calistir", this.ad, this.satirlar.map(vd => vd.yol), {...this.degerler(), ...v1l}));
if (v1q.length) this.ilerle({metin: tr("Hazırlanıyor...")});
const v1r = v1q.length > 1 ? await v1o(motor.cagir("paketle")) : v1q[0];
const vk = v1r && await v1o(motor.cagir("oku", v1r.yol));
v1p = () => this.ileti && sonuc(this.ileti, v1q, v1r, vk);
} catch (vc) {
if (vc.name === "AbortError") v1p = () => this.satirlar.forEach((v1m, v16) => this.durumYaz(v16, tr("Durduruldu")));
else {
const vs = await motor.tazele(this).catch(v1s => v1s);
v1p = () => vs === true ? this.basla(v1l) : pencere({baslik: tr("Hata"), cesit: "hata"}, hataYazisi((vs || vc).message));
}
}
this.mesgul(false);
return v1p();
}
}


class ListeSayfasi extends Sayfa {
cok = true;
govde() {
this.liste = el("ol.liste");
this.say = el("span.say");
this.arac = el("div.arac", null, el("button.dugme.mavi", {onclick: () => this.sec()}, "+  " + tr("Ekle")),
el("button.dugme", {onclick: () => { this.satirlar.sort((v1a, v11) => v1a.ad.localeCompare(v11.ad, dil, {numeric: true})); this.yenile(); }},
tr("A–Z Sırala")), this.say);
this.b = this.bos(this.ad, this.bosYazi);
return el("div.kart.liste-kart", null, this.arac, this.b, this.liste);
}
yenile() {
const ve = this.satirlar.length;
this.b.hidden = !!ve;
this.liste.hidden = this.arac.hidden = !ve;
this.say.textContent = tr("{count} dosya", {count: ve}) + " · " + boyut(this.satirlar.reduce((v5, vd) => v5 + vd.boy, 0));
this.liste.replaceChildren(...this.satirlar.map(vd => vd.e ??= this.satir(vd)));
super.yenile();
}
satir(vd) {
vd.k_resim = el("span.resim", null, el("span.rozet", {style: "background:" + (T.rozet[vd.tur] || "#7A7A80")}, uzanti(vd.ad).slice(1).toUpperCase()));
vd.k_ozellik = el("span.ozellik", null, vd.ozellik);
const v1t = el("span.tut", {title: tr("Sıralamak için sürükleyin")}, "⠿");
const vc = el("li", {tabIndex: 0}, v1t, vd.k_resim, el("span.ad", {title: vd.ad}, vd.ad), vd.k_ozellik,
el("button.sil", {title: tr("Listeden çıkar"), ariaLabel: tr("Listeden çıkar"), onclick: () => this.cikar(vd)}, "✕"));
v1t.onpointerdown = vi => this.surukle(vi, vd, vc, v1t);
vc.onkeydown = vi => {
const v16 = this.satirlar.indexOf(vd), v1e = v16 + ({ArrowUp: -1, ArrowDown: 1}[vi.key] || 0);
if (vi.key === "Delete") this.cikar(vd);
else if (vi.altKey && v1e !== v16 && this.satirlar[v1e]) { this.tasi(v16, v1e); vc.focus(); vi.preventDefault(); }
};
return vc;
}
cikar(vd) { motor.cikar(vd.yol); this.satirlar.splice(this.satirlar.indexOf(vd), 1); this.yenile(); }
tasi(v16, v1u) { this.satirlar.splice(v1u, 0, ...this.satirlar.splice(v16, 1)); this.yenile(); }
surukle(vi, vd, vc, v1t) {
vi.preventDefault();
vc.classList.add("tasinan");
v1t.setPointerCapture(vi.pointerId);
v1t.onpointermove = v1s => {
const v1v = [...this.liste.children].findIndex(v1w => { const v2 = v1w.getBoundingClientRect(); return v1s.clientY < v2.bottom; });
const v16 = this.satirlar.indexOf(vd), v1u = v1v < 0 ? this.satirlar.length - 1 : v1v;
if (v16 !== v1u) { this.tasi(v16, v1u); v1t.setPointerCapture(v1s.pointerId); }
};
v1t.onpointerup = v1t.onpointercancel = () => { v1t.onpointermove = null; vc.classList.remove("tasinan"); };
}
dosyaOlayi(v6) {
const vd = this.satirlar.find(v1 => v1.yol === v6.yol);
if (!vd) return;
if (v6.olay === "ozellik") {
vd.ozellik = /^\d+$/.test(v6.metin) ? tr("{count} sayfa", {count: +v6.metin}) : v6.metin;
this.ozellikYaz(vd);
}
if (v6.olay === "kucuk") vd.k_resim.replaceChildren(el("img", {src: "data:image/png;base64," + v6.resim, alt: ""}));
}
durumYaz(v16, v4) { const vd = this.satirlar[v16]; if (vd) { vd.durum = v4; this.ozellikYaz(vd); } }
ozellikYaz(vd) { vd.k_ozellik.textContent = vd.k_ozellik.title = vd.durum || vd.ozellik; }
gorunur(v1x) { for (const [v2, v3] of Object.entries(v1x)) this.oge[v2].e.hidden = !v3; }
}

class Donustur extends ListeSayfasi {
unutulan = ["_ocr_secim", "duzelt", "ilk", "son"];
baslik = tr("Her Şeyi Dönüştür");
aciklama = T.donustur.aciklama;
ayrinti = T.donustur.ayrinti;
uzantilar = T.donustur.uzantilar;
bosYazi = tr("PDF, Word, Excel, PowerPoint, UDF, EPUB, EYP, metin ya da görüntü dosyalarını buraya sürükleyin");
ayarlar() {
const v1y = T.donustur, vi = this.oge;
vi.bicim = acilir(this, "bicim", tr("Çıktı:"), v1y.bicimler.map(v11 => v11[1]));
vi.tek = secici(this, "tek", v1y.tek);
vi.kalite = acilir(this, "kalite", tr("Kalite:"), v1y.kalite);
vi.boyut = acilir(this, "boyut", tr("Boyut:"), v1y.boyut);
vi.olcek = yazi(this, "olcek", tr("Ölçek:") + " " + tr("Boş = DPI"));
vi.dpi = acilir(this, "dpi", tr("Çözünürlük:"), v1y.dpi);
vi.gri = anahtar(this, "gri", tr("Gri ton"));
vi.sayfa_kipi = acilir(this, "sayfa_kipi", tr("Görüntü sayfası:"), v1y.sayfa_kipi);
vi.duzen = anahtar(this, "duzen", tr("Sayfa düzenini koru"));
vi.ilk = yazi(this, "ilk", tr("İlk"), ".dar");
vi.son = yazi(this, "son", tr("Son"), ".dar");
this.aralik = el("span.etiketli", null, tr("PDF sayfaları:"), vi.ilk.e, "–", vi.son.e);
vi.kucult = anahtar(this, "kucult", tr("Boyutu küçült"));
vi.eyp_ac = anahtar(this, "eyp_ac", tr("EYP'yi sadece aç (klasöre çıkar)"));
vi._ocr_secim = anahtar(this, "_ocr_secim", tr("OCR (metin tanıma)"));
vi.ocr_kip = acilir(this, "ocr_kip", "", v1y.ocr_kip);
duzeltmeKur(this);
vi.meta = anahtar(this, "meta", tr("Fotoğraf bilgilerini koru (çekim tarihi, kamera, konum); kapalıyken hepsi silinir"));
this.plan = el("p.plan");
this.not = el("p.not");
this.ocrSatiri = el("div.ayarlar", null, vi._ocr_secim.e, vi.ocr_kip.e);
return el("div.kart", null, el("div.ayarlar", null, vi.bicim.e, vi.tek.e, vi.kalite.e, vi.boyut.e, vi.olcek.e, vi.dpi.e, vi.gri.e,
vi.sayfa_kipi.e, vi.duzen.e, this.aralik, vi.kucult.e, vi.eyp_ac.e), this.ocrSatiri, this.duzeltSatiri, el("div.ayarlar", null, vi.meta.e), this.plan, this.not);
}
degerler() { return {...super.degerler(), ...(this.satirlar.length === 1 && {tek: 0})}; }
get kod() { return T.donustur.bicimler[this.ayar.bicim ?? 0][0]; }
yenile() {
const v1z = this.kod, v20 = new Set(this.satirlar.map(vd => vd.tur)), v3 = (...v2) => v2.some(vd => v20.has(vd)), ve = this.satirlar.length;
const v21 = T.metinli.includes(v1z), v22 = !v21, v23 = v1z.startsWith("TIFF"), v24 = v3("img"), v25 = ["pdf", "docx", "udf", "xlsx", "pkg", "epub", "pptx"];
const v26 = ve > 0 && this.ayar.eyp_ac && v20.size === 1 && v3("pkg"), v27 = v21 && !v26 && (!ve || v3("pdf", "img", "pkg"));
const v28 = v1z === "TXT" || (v21 && this.ayar._ocr_secim);
this.gorunur({bicim: !v26, tek: T.cok_dosya.includes(v1z) && !v26 && ve !== 1, kalite: T.kayipli.includes(v1z), boyut: v22 && !v23, olcek: v23,
dpi: v22 && v3(...v25, "txt"), gri: v22 && v3(...v25), sayfa_kipi: v1z === "PDF" && v24, duzen: v1z === "TXT", kucult: v1z === "UDF",
eyp_ac: v3("pkg"), _ocr_secim: v27, ocr_kip: v27 && v28 && v1z === "PDF" && (!ve || v3("pdf", "pkg")), meta: v22 && v24});
this.oge._ocr_secim.kutu.checked = v28;
this.oge._ocr_secim.kutu.disabled = v1z === "TXT";
this.aralik.hidden = !(v3("pdf") && v1z !== "PDF");
this.duzeltSatiri.hidden = !(v21 && v24);
duzeltmeGoster(this);
this.not.textContent = v26 ? "" : T.donustur.bicimler[this.ayar.bicim ?? 0][2];
super.yenile();
this.planYaz();
}
async planYaz() {
if (!motor.hazir) return;
const v29 = this.sira = (this.sira || 0) + 1, vf = this.degerler(), v1z = this.kod, v24 = this.satirlar.some(vd => vd.tur === "img");
const v4 = await motor.cagir("plan", {paths: this.satirlar.map(vd => vd.yol), fmt: v1z, combine: vf.tek === 0, ocr: v1z === "TXT" || (T.metinli.includes(v1z) && vf._ocr_secim),
redo: T.donustur.ocr_kip.indexOf(vf.ocr_kip) === 1, fix: vf.duzelt && v24, shrink: v1z === "UDF" && vf.kucult, pkg_open: vf.eyp_ac}).catch(() => "");
if (v29 === this.sira) this.plan.textContent = v4;
}
baslatYazi() { return this.satirlar.length ? tr("Dönüştür") : tr("Dosya Seç"); }
uygunDegil() {
return tr("Lütfen PDF, görüntü (jpg, png, heic, webp, tiff…), TXT, Word (docx), Excel (xlsx, xls), PowerPoint (pptx, ppt), UDF, EPUB ya da EYP seçin.");
}
}

function duzeltmeKur(v1) {
const vi = v1.oge;
vi.duzelt = anahtar(v1, "duzelt", T.ocr.duzelt);
vi.duzelt.deger = () => !!v1.ayar.duzelt && !v1.duzeltSatiri.hidden;
vi.gorunum = secici(v1, "gorunum", T.ocr.gorunum);
vi.bol = anahtar(v1, "bol", T.ocr.bol);
v1.duzeltAyari = el("span.ayarlar", null, el("span.etiketli", null, tr("Görünüm:"), vi.gorunum.e), vi.bol.e);
v1.duzeltSatiri = el("div.ayarlar", null, vi.duzelt.e, v1.duzeltAyari);
}
function duzeltmeGoster(v1) { v1.duzeltAyari.hidden = !v1.ayar.duzelt; }

class Ocr extends ListeSayfasi {
baslik = tr("Aranabilir PDF (OCR)");
aciklama = T.ocr.aciklama;
ayrinti = T.ocr.ayrinti;
uzantilar = T.ocr.uzantilar;
bosYazi = tr("PDF'leri ya da görüntüleri buraya sürükleyin");
ayarlar() {
const vi = this.oge;
vi.sayfa_kipi = acilir(this, "sayfa_kipi", tr("Görüntü sayfa boyutu:"), T.ocr.sayfa_kipi);
vi.hizli = anahtar(this, "hizli", T.ocr.hizli);
vi.cozunurluk = acilir(this, "cozunurluk", "", T.ocr.cozunurluk);
duzeltmeKur(this);
return el("div.kart", null, el("div.ayarlar", null, vi.sayfa_kipi.e, vi.hizli.e, vi.cozunurluk.e), this.duzeltSatiri);
}
ekle(vf) {
if (vf.some(vd => T.ocr.yalniz_duzelt.includes(uzanti(vd.name)))) { this.oge.duzelt.kutu.checked = true; this.ayarla("duzelt", true); }
super.ekle(vf);
}
yenile() {
const v24 = this.satirlar.some(vd => vd.tur === "img");
this.gorunur({sayfa_kipi: v24 && !this.ayar.duzelt, cozunurluk: this.ayar.hizli});
this.duzeltSatiri.hidden = !v24;
duzeltmeGoster(this);
super.yenile();
}
baslatYazi() { return this.satirlar.length ? tr("Aranabilir PDF Yap") : tr("Dosya Seç"); }
uygunDegil() { return tr("Lütfen PDF ya da görüntü (jpg, png, heic, webp, tiff, gif…) seçin."); }
}

class Sikistir extends ListeSayfasi {
uzantilar = [".pdf"];
baslik = tr("Sıkıştır / Optimize Et");
aciklama = tr("PDF'lerinizi seçtiğiniz seviyede küçültür. Asıl dosyalara dokunulmaz.");
ayrinti = T.compress.ayrinti;
bosYazi = tr("PDF dosyalarını buraya sürükleyin");
ayarlar() {
const vi = this.oge;
vi.seviye = acilir(this, "seviye", tr("Seviye:"), T.compress.seviye.map(vd => vd[0]));
vi.gri = anahtar(this, "gri", tr("Siyah Beyaz (Gri Ton)"));
vi.cozunurluk = acilir(this, "cozunurluk", tr("Çözünürlük:"), T.compress.cozunurluk);
vi.kitap = anahtar(this, "kitap", T.compress.kitap);
vi.ocr = anahtar(this, "ocr", tr("Önce OCR yap (taranmış sayfalar aranabilir olur)"));
vi.kopyala = {deger: () => false};
this.not = el("p.not");
return el("div.kart", null, el("div.ayarlar", null, vi.seviye.e, vi.gri.e, vi.cozunurluk.e, vi.kitap.e), el("div.ayarlar", null, vi.ocr.e), this.not);
}
get seviye() { return T.compress.seviye[this.ayar.seviye ?? 0]; }
yenile() {
const v20 = this.seviye[1], v2a = v20 === "fastview";
this.gorunur({gri: !v2a && v20 !== "lossless", cozunurluk: v2a, kitap: v2a});
this.not.textContent = this.seviye[2];
super.yenile();
}
baslatYazi() { return this.satirlar.length ? this.seviye[3] || tr("PDF'leri Sıkıştır") : tr("Dosya Seç"); }
}

class Birlestir extends ListeSayfasi {
uzantilar = [".pdf"];
baslik = tr("PDF Birleştirme (kayıpsız)");
aciklama = tr("PDF'leri listedeki sırayla tek dosyada birleştirir; sıralamak için satırı tutup sürükleyin.");
bosYazi = tr("PDF dosyalarını buraya sürükleyin");
ayarlar() {
this.oge.yer_imi = anahtar(this, "yer_imi", tr("Her dosyaya yer imi ekle"));
return el("div.kart", null, el("div.ayarlar", null, this.oge.yer_imi.e));
}
baslatYazi() { return this.satirlar.length ? tr("PDF'leri Birleştir") : tr("Dosya Seç"); }
}


class TekSayfa extends Sayfa {
uzantilar = [".pdf"];
govde() {
this.b = this.bos(this.ad, this.bosYazi);
this.k_ad = el("span.ad");
this.kaynak = el("div.kart.kaynak", null, this.k_ad, el("button.dugme", {onclick: () => this.sec()}, tr("Başka Dosya")));
this.bosKart = el("div.kart.liste-kart", null, this.b);
return [this.bosKart, this.kaynak];
}
yenile() {
const vd = this.satirlar[0];
this.bosKart.hidden = !!vd;
this.kaynak.hidden = !vd;
this.k_ad.textContent = vd ? `${vd.ad}  ·  ${boyut(vd.boy)}` + (vd.sayfa ? "  ·  " + tr("{count} sayfa", {count: vd.sayfa}) : "") : "";
super.yenile();
}
eklendi() {}
yenilendi() {}
}

class Bol extends TekSayfa {
unutulan = ["sekme", "secim", "araliklar", "birlestir", "tum", "dilimle", "boyutla"];
baslik = tr("PDF Bölme (kayıpsız)");
aciklama = tr("Sayfaları seçerek ya da aralık girerek PDF'i böler; PDF'i aşağıdaki alana sürükleyin.");
bosYazi = tr("Bölünecek PDF'i buraya sürükleyin");
secili = new Set();
gorunen = new Set();
get sayfaSayisi() { return this.satirlar[0]?.sayfa || 0; }
ayarlar() {
const vi = this.oge;
vi.sekme = secici(this, "sekme", [tr("Aralık Seç"), tr("Sayfa Seç")]);
vi.secim = yazi(this, "secim", tr("Seçilen sayfalar") + " (1-3, 8)");
vi.secim.e.oninput = () => { this.oku(vi.secim.e.value); this.ayarla("secim", vi.secim.e.value); this.boya(); };
vi.araliklar = {deger: () => this.ayar.araliklar.map(v1a => [...v1a])};
vi.birlestir = anahtar(this, "birlestir", tr("Aralıkların hepsini tek PDF'de birleştir"));
vi.tum = anahtar(this, "tum", tr("Tüm sayfaları ayrı PDF yap"));
vi.dilimle = anahtar(this, "dilimle", tr("Sayfaları şu aralıkla ayır:"));
vi.dilim = yazi(this, "dilim", "2", ".dar");
vi.boyutla = anahtar(this, "boyutla", tr("Şu boyutta dosyalara ayır:"));
vi.boyut = yazi(this, "boyut", "10", ".dar");
for (const v2 of ["tum", "dilimle", "boyutla"])
vi[v2].kutu.onchange = () => {
for (const vf of ["tum", "dilimle", "boyutla"]) if (vf !== v2) this.ayar[vf] = vi[vf].kutu.checked = false;
this.ayarla(v2, vi[v2].kutu.checked);
};
this.izgara = el("div.kart.izgara");
this.gozcu = new IntersectionObserver(v1b => {
for (const vd of v1b) this.gorunen[vd.isIntersecting ? "add" : "delete"](vd.target);
this.resimle();
}, {rootMargin: "300px"});
this.satirAlani = el("div.araliklar");
this.araliklar = el("div.kart", null, this.satirAlani, el("div.ayarlar", {style: "margin-top:10px"}, vi.birlestir.e), el("div.ayarlar", null, vi.tum.e,
el("span.etiketli", null, vi.dilimle.e, vi.dilim.e, tr("sayfa")), el("span.etiketli", null, vi.boyutla.e, vi.boyut.e, "MB")));
this.secimKart = el("div.kart", null, el("div.ayarlar", null, vi.secim.e));
this.d_kalan = el("button.dugme.buyuk.mavi", {onclick: () => this.kalanlar()}, tr("Seçilmeyenleri Birleştir"));
return [el("div.ayarlar", null, vi.sekme.e), this.izgara, this.secimKart, this.araliklar];
}
serit() { const v1 = super.serit(); v1.insertBefore(this.d_kalan, this.d_durdur); return v1; }
async eklendi([vj]) {
this.secili.clear();
this.ayar.secim = this.oge.secim.e.value = "";
this.ayar.araliklar = [["", ""]];
this.satirlariKur();
return this.yenilendi(vj);
}
async yenilendi(vj) {
this.gozcu.disconnect();
this.gorunen.clear();
this.izgara.replaceChildren();
try {
const ve = await motor.cagir("sayfa_sayisi", vj), vd = this.satirlar[0];
if (vd?.yol !== vj) return;
vd.sayfa = ve;
this.izgara.replaceChildren(...Array.from({length: ve}, (v1m, v16) => {
const v2 = el("button", {type: "button", onclick: () => this.tikla(v16 + 1)}, el("span.kagit"), String(v16 + 1));
v2.no = v16 + 1; this.gozcu.observe(v2); return v2;
}));
this.yenile();
} catch (vc) { if (vc.name !== "AbortError") { pencere({baslik: tr("Hata"), cesit: "hata"}, hataYazisi(vc.message)); this.temizle(); } }
}
async resimle() {
const [v2] = [...this.gorunen].sort((v1a, v11) => v1a.no - v11.no), vj = this.satirlar[0]?.yol;
if (!v2 || !vj || this.cizen || calisan) return;
this.cizen = true;
const v2b = await motor.cagir("sayfa_resmi", vj, v2.no, 236).catch(() => "");
this.cizen = false;
this.gozcu.unobserve(v2);
this.gorunen.delete(v2);
if (v2b) v2.firstChild.replaceChildren(el("img", {src: "data:image/png;base64," + v2b, alt: ""}));
this.resimle();
}
tikla(v2c) {
if (this.ayar.sekme !== 1) return;
this.secili.has(v2c) ? this.secili.delete(v2c) : this.secili.add(v2c);
const v1 = [...this.secili].sort((v1a, v11) => v1a - v11), v1b = [];
for (const ve of v1) v1b.length && v1b.at(-1)[1] === ve - 1 ? v1b.at(-1)[1] = ve : v1b.push([ve, ve]);
this.ayar.secim = this.oge.secim.e.value = v1b.map(([v1a, v11]) => v1a === v11 ? v1a : `${v1a}-${v11}`).join(", ");
this.boya();
}
oku(v4) {
this.secili.clear();
for (const v2d of v4.split(/[,;\s]+/)) {
const v6 = /^(\d+)(?:-(\d+))?$/.exec(v2d);
if (v6) for (let v1a = Math.min(v6[1], v6[2] ?? v6[1]), v11 = Math.min(Math.max(v6[1], v6[2] ?? v6[1]), this.sayfaSayisi); v1a <= v11; v1a++) this.secili.add(v1a);
}
}
boya() {
const v1a = this.ayar, v2e = v1a.sekme === 1 ? this.secili : new Set();
if (v1a.sekme !== 1 && !v1a.tum && !v1a.dilimle && !v1a.boyutla) for (const [v16, v1] of v1a.araliklar || []) for (let ve = +v16 || 0; ve && ve <= Math.min(+v1 || +v16, this.sayfaSayisi); ve++) v2e.add(ve);
for (const v2 of this.izgara.children) v2.classList.toggle("secili", v2e.has(v2.no));
}
yenile() {
const v2f = this.ayar.sekme === 1, v2g = !!this.satirlar.length, v2h = this.ayar.tum || this.ayar.dilimle || this.ayar.boyutla;
this.oge.sekme.e.parentNode.hidden = this.izgara.hidden = !v2g;
this.secimKart.hidden = !v2g || !v2f;
this.araliklar.hidden = !v2g || v2f;
this.d_kalan.hidden = !v2g || !v2f || calisan === this;
this.satirAlani.inert = this.oge.birlestir.kutu.disabled = !!v2h;
this.satirAlani.style.opacity = v2h ? .5 : "";
this.ayar.araliklar ??= [["", ""]];
if (this.satirAlani.children.length !== this.ayar.araliklar.length + 1) this.satirlariKur();
this.boya();
super.yenile();
}
satirlariKur() {
const v10 = (v1a, v16, v18) => el("input.alan", {value: v1a[v16], placeholder: v18, ariaLabel: v18, inputMode: "numeric", oninput: vi => { v1a[v16] = vi.target.value.trim(); this.boya(); }});
this.satirAlani.replaceChildren(...this.ayar.araliklar.map(v1a => el("span.etiketli", null, v10(v1a, 0, tr("İlk")), "–", v10(v1a, 1, tr("Son")),
this.ayar.araliklar.length > 1 && el("button.sil", {ariaLabel: tr("Listeden çıkar"), onclick: () => { this.ayar.araliklar.splice(this.ayar.araliklar.indexOf(v1a), 1); this.satirlariKur(); this.boya(); }}, "✕"))),
el("button.dugme", {onclick: () => { this.ayar.araliklar.push(["", ""]); this.satirlariKur(); }}, "+  " + tr("Aralık Ekle")));
}
kalanlar() { this.basla({_kalan: true}); }
mesgul(v1i) { super.mesgul(v1i); this.d_kalan.hidden = v1i || this.ayar.sekme !== 1; }
baslatYazi() {
if (!this.satirlar.length) return tr("PDF Seç");
return this.ayar.sekme === 1 ? tr("Seçilen Sayfaları Tek PDF Yap") : tr("PDF'i Böl");
}
}

class Sifre extends TekSayfa {
unutulan = ["sifre"];
baslik = tr("PDF Şifre / Kısıtlama Kaldır (kayıpsız)");
aciklama = tr("Kopyalama, yazdırma ve düzenleme kısıtlamalarını kaldırır; açılış şifresi varsa kutuya girin.");
bosYazi = tr("PDF dosyasını buraya sürükleyin");
ayarlar() {
const vi = this.oge.sifre = yazi(this, "sifre", tr("Şifre..."));
vi.e.type = "password";
vi.e.autocomplete = "off";
return this.kart = el("div.kart", null, el("p.not", {style: "margin:0 0 8px"}, tr("Mevcut şifre (yalnız açılış şifresi varsa girin; kısıtlama için boş bırakın):")), vi.e);
}
yenile() { this.kart.hidden = !this.satirlar.length; super.yenile(); }
baslatYazi() { return this.satirlar.length ? tr("Şifreyi Kaldır") : tr("PDF Seç"); }
}

class Incele extends TekSayfa {
uzantilar = T.info.uzantilar;
baslik = tr("Dosya İncele");
aciklama = tr("UDF, Word, Excel, PowerPoint, PDF, e-kitap ve EYP dosyalarını açıp gösterir; PDF'te fontların gömülü olup olmadığını denetler.");
bosYazi = T.info.sec;
ayarlar() {
this.resimler = el("div.onizleme");
this.bilgiler = el("div.bilgiler");
this.alan = el("div.kart.incele", null, this.resimler, this.bilgiler);
return this.alan;
}
yenile() { this.alan.hidden = !this.satirlar.length; super.yenile(); this.d_baslat.hidden = !!this.satirlar.length; this.d_temizle.hidden = true; }
mesgul(v1i) { super.mesgul(v1i); this.d_baslat.hidden = this.d_temizle.hidden = true; }
baslatYazi() { return tr("Dosya Seç"); }
uygunDegil() { return T.info.sec; }
eklendi() { setTimeout(() => this.basla()); }
async basla() {
if (!this.satirlar.length) return this.sec();
this.resimler.replaceChildren();
this.bilgiler.replaceChildren();
await super.basla();
if (!this.bilgiler.firstChild) this.temizle();
}
async goster(v6) {
const vj = this.satirlar[0]?.yol;
this.bilgiler.replaceChildren(...[v6.karar && el("p.karar." + (v6.renk || "TEXT"), null, v6.karar), el("pre", null, v6.metin),
v6.fontlar.length && el("table", null, el("thead", null, el("tr", null, (v6.fontlar[0].hucreler.length > 2 ?
["Font", tr("Tür"), tr("Gömülü"), tr("Alt Küme"), "Unicode"] : ["Font", tr("Durum")]).map(v1s => el("th", null, v1s)))),
el("tbody", null, v6.fontlar.map(v2i => el("tr." + (v2i.renk || "x"), null, v2i.hucreler.map(v1s => el("td", null, v1s))))))].filter(Boolean));
for (let ve = 1; v6.pdf && ve <= Math.min(v6.sayfa, 20) && this.satirlar[0]?.yol === vj; ve++) {
const v2b = await motor.cagir("sayfa_resmi", v6.pdf, ve, 900).catch(() => "");
if (v2b && this.satirlar[0]?.yol === vj)
this.resimler.append(el("img", {src: "data:image/png;base64," + v2b, alt: tr("Sayfa {n} / {toplam}", {n: ve, toplam: v6.sayfa})}));
}
}
}

const SAYFALAR = {
donustur: () => new Donustur().kur("donustur", {tek: 0, kalite: 1, meta: true, duzen: true, bol: true, kucult: true, eyp_ac: true}),
ocr: () => new Ocr().kur("ocr", {hizli: true, bol: true}),
compress: () => new Sikistir().kur("compress"),
merge: () => new Birlestir().kur("merge", {yer_imi: true}),
split: () => new Bol().kur("split", {sekme: 1, dilim: "2", boyut: "10", secim: "", araliklar: [["", ""]]}),
unlock: () => new Sifre().kur("unlock", {sifre: ""}),
info: () => new Incele().kur("info"),
};


const ISARET = {tamam: ["GREEN", "✓"], uyari: ["ORANGE", "!"], hata: ["RED", "✕"]};

function pencere(v2j, v4, ...v1l) {
const v2d = $("#pencere"), [v2k, v2l] = ISARET[v2j.cesit] || [], v2m = vd => vd.classList.contains("dugme");
v2d.ariaLabel = v2j = v2j.baslik ?? v2j;
const vf = el("button.dugme" + (v1l.length ? "" : ".mavi"), {onclick: () => v2d.close()}, tr("Kapat"));
v2d.replaceChildren(el("div", null, el("h2", null, v2l && el("span." + v2k, null, v2l + " "), v2j),
el("p", null, v4.replace(/\/giris\/\d+\//g, "")), v1l.filter(vd => !v2m(vd)), el("div.pencere-dugmeler", null, vf, v1l.filter(v2m))));
v2d.onclick = vi => { if (vi.target === v2d) v2d.close(); };
if (!v2d.open) v2d.showModal();
vf.focus({preventScroll: true});
return new Promise(v2n => v2d.addEventListener("close", v2n, {once: true}));
}

function hataYazisi(vl) {
if (vl === "INMEDI") return tr("İndirme yarıda kaldı. İnternet bağlantınızı denetleyip yeniden deneyin; olmazsa sayfayı yenileyin.");
return /MemoryError|out of memory/i.test(vl) ? tr("Bu dosya tarayıcı için çok büyük. Divit'in bilgisayar sürümü bu işi rahatça yapar.") : vl;
}
function kaydet(vk, v7) {
const v1a = el("a", {href: URL.createObjectURL(vk), download: v7});
v1a.click();
setTimeout(() => URL.revokeObjectURL(v1a.href), 60000);
}
function sonuc(v6, v1q, v1r, vk) {
if (!v1q.length) return pencere(v6, v6.metin);
const v7 = vf => vf.ad.split("/").pop();
kaydet(vk, v7(v1r));
return pencere(v6, v6.metin + "\n\n" + tr("İndirildi: {ad}", {ad: v7(v1r)}),
...(v1q.length > 1 ? [el("ul.ciktilar", null, v1q.slice(0, 200).map(vf => el("li", null, el("span.ad", {title: vf.ad}, v7(vf)), boyut(vf.boyut),
el("button.dugme", {onclick: async () => kaydet(await motor.cagir("oku", vf.yol), v7(vf))}, tr("İndir")))))] : []),
el("button.dugme.yesil", {onclick: () => kaydet(vk, v7(v1r))}, tr("Yeniden İndir")));
}


const bosResim = v7 => gorsel(`${tema()}_bos_${{unlock: "compress", info: "donustur"}[v7] || v7}` + (v7 === "split" && dil !== "tr" ? "_" + dil : ""));
const tema = () => document.body.classList.contains("retro") ? "retro" : "modern";
function altYaz(v2o) {
$("#alt").replaceChildren(el("b", null, "Divit " + T.surum), v2o === 1 ? el("span.GREEN", null, "● " + tr("Hazır")) :
v2o < 0 ? el("span.RED", null, tr("Divit açılamadı")) : el("span", null, tr("Divit hazırlanıyor…") + " " + tr("%{oran}", {oran: Math.round(100 * v2o)})),
el("span.kilit", null, "🔒 " + tr("Dosyalarınız cihazınızdan çıkmaz")), el("a", {href: R + "lisanslar.txt", target: "_blank"}, tr("Lisanslar")));
}
function ana() {
const v5 = tema(), v2p = v5 === "retro" ? ["retro_kitap", "retro_bina"] : ["modern_kivrim", "modern_bina"];
return {e: el("section.sayfa.ana", null, el("img.sus.sus-ust", {src: gorsel(v2p[1]), alt: ""}), el("img.sus.sus-alt", {src: gorsel(v2p[0]), alt: ""}),
el("h1", null, tr("Hoş Geldiniz")), el("p.soru", null, tr("Ne yapmak istersiniz?")),
T.kutular.map(([v2j, v2q], v16) => [el("div.bolum", null, el("img", {src: gorsel(`${v5}_bolum_${["donustur", "duzenle", "araclar"][v16]}`), alt: ""}), v2j),
el("div.kutular", null, v2q.map(([v7, v4]) => {
const [[v2r, v2s], [v2t, v2u]] = T.renkler[v7], v2v = !SAYFALAR[v7], v2w = Math.max(...v4.split("\n").map(v1 => v1.length));
return el("button.kutu" + (v2v ? ".yok" : ""), {style: `--r1:${v2r};--r2:${v2s};--m1:${v2t};--m2:${v2u};--oran:${Math.min(1, 14.5 / v2w)}`, onclick: () => git(v7)},
el("img", {src: gorsel(`${v5}_ikon_${v7}`), alt: ""}), el("span", null, v4), v2v && el("small", null, tr("programda")));
}))]))};
}
function cerceve() {
const v2x = (v14, v2y, v15) => el("div.secici", null, v14.map(([v2, v7]) => el("button" + (v2 === v2y ? ".secili" : ""), {onclick: () => v15(v2)}, v7)));
$("#yan").replaceChildren(el("button.logo", {onclick: () => git("home"), ariaLabel: tr("Ana Sayfa")}, el("img", {src: gorsel(tema() + "_logo"), alt: "Divit"})),
el("nav", null, T.gruplar.map(([v2j, v2z]) => [v2j && el("div.grup", null, v2j), v2z.map(([v7, v4]) =>
el("button.oge" + (v7 !== "home" && !SAYFALAR[v7] ? ".yok" : ""), {onclick: () => git(v7), "data-sayfa": v7}, el("span.simge", {style: "background:" + T.simge[v7]},
v7 === "home" ? "⌂" : el("img", {src: gorsel("modern_ikon_" + v7), alt: ""})), v4))])),
el("div.gorunum", null, v2x([["modern", "Modern"], ["retro", "Retro"]], tema(), v2 => { sakla.yaz("tema", v2); temaKur(v2); }),
v2x([["tr", "TR"], ["en", "EN"], ["de", "DE"]], dil, dilSec)));
}
async function dilSec(v2) {
try { await tablo(v2); } catch { return pencere({baslik: tr("Dil"), cesit: "hata"}, hataYazisi("INMEDI")); }
sakla.yaz("dil", v2);
location.reload();
}
function temaKur(v2) {
document.body.classList.replace(tema(), v2);
cerceve();
for (const v1 of Object.values(acik)) { const v30 = v1.b?.querySelector("img"); if (v30) v30.src = bosResim(v1.ad); }
git(location.hash.slice(1) || "home", true);
}
function git(v7, v31) {
if (v7 !== "home" && !SAYFALAR[v7]) {
if (!sayfa) git("home", true);
const vf = el("a.dugme.mavi", {href: INDIR, style: "text-decoration:none"}, tr("Divit'i İndir"));
return T.gruplar.flat(2).some(vd => Array.isArray(vd) && vd[0] === v7) ? pencere(T.gruplar.flatMap(v1b => v1b[1]).find(vd => vd[0] === v7)[1],
v7 === "udf" ? tr("Bu araç tarayıcıda çalışmaz: belge düzenleme Divit'in Windows sürümünde, e-imza Windows ve iPhone sürümünde var.") :
tr("Bu araç tarayıcıda çalışmaz; Divit'in Windows ve iPhone sürümünde var."), vf) : git("home");
}
if (!v31 && location.hash.slice(1) !== v7) { location.hash = v7; return; }
sayfa = v7 === "home" ? ana() : acik[v7] ??= SAYFALAR[v7]();
document.body.classList.toggle("ana-sayfa", v7 === "home");
$("#icerik").replaceChildren(sayfa.e);
document.querySelectorAll(".oge").forEach(vi => vi.classList.toggle("secili", vi.dataset.sayfa === v7));
sayfa.planYaz?.();
}


(async () => {
const [v2] = [sakla.oku("dil"), (navigator.language || "en").slice(0, 2)].filter(vd => ["tr", "en", "de"].includes(vd));
dil = document.documentElement.lang = v2 || "en";
const v32 = navigator.serviceWorker;
if (v32) {
if (!v32.controller) v32.oncontrollerchange = () => {
if (motor.dosyalar.size) return;
motor.w?.terminate();
location.reload();
};
v32.register("onbellek.js?s=" + R.split("/").at(-2)).catch(() => {});
}
try { T = await tablo(dil); } catch { $("#inmedi").hidden = false; return; }
document.body.classList.replace("modern", sakla.oku("tema", "modern"));
document.title = "Divit · " + tr("tarayıcıda");
cerceve();
motor.ac();
yaziTipleri.al();
git(location.hash.slice(1) || "home", true);
document.body.classList.remove("yukleniyor");
window.onhashchange = () => git(location.hash.slice(1) || "home", true);
for (const vf of ["tr", "en", "de"]) if (vf !== dil) tablo(vf).catch(() => {});
let v33 = 0;
document.ondragenter = vi => { vi.preventDefault(); v33++; document.body.classList.add("suruk"); };
document.ondragleave = () => { if (!--v33) document.body.classList.remove("suruk"); };
document.ondragover = vi => vi.preventDefault();
document.ondrop = async vi => {
vi.preventDefault(); v33 = 0; document.body.classList.remove("suruk");
const vf = await Promise.all([...vi.dataTransfer.items].filter(vd => vd.kind === "file").map(async vd => {
const vk = vd.getAsFile(), v5 = await vd.getAsFileSystemHandle?.().catch(() => null);
return v5?.kind === "file" ? Object.assign(vk, {tutamac: v5}) : vk;
}));
if (!vf.length) return;
if (sayfa.ekle) return sayfa.ekle(vf);
window.addEventListener("hashchange", () => sayfa.ekle(vf), {once: true});
git("donustur");
};
document.onkeydown = vi => {
if (!(vi.ctrlKey || vi.metaKey) || vi.key.toLowerCase() !== "o" || !sayfa.sec || calisan === sayfa || $("#pencere").open) return;
vi.preventDefault();
sayfa.sec();
};
window.onbeforeunload = vi => { if (calisan) vi.preventDefault(); };
})();
