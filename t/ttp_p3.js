const ID = '__ID__'; const base = '__BASE__';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const setVal = (el, v) => { const p = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(el, v); ['input','change','blur'].forEach(e => el.dispatchEvent(new Event(e, { bubbles: true }))); };
const fi = () => document.querySelector('#media input[type=file]') || document.querySelector('input[type=file]');
const drop = fs => { const i = fi(); const dt = new DataTransfer(); fs.forEach(f => dt.items.add(f)); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); };
const log = [];
for (let t = 0; t < 30 && !document.querySelector('#listing-title-input'); t++) await sleep(500);
await sleep(1000);
const L = (await (await fetch(base + 'pmap3.json')).json())[ID];
const del = [...document.querySelectorAll('#media button')].find(b => b.innerText.trim() === 'Delete all');
if (del) { del.click(); await sleep(800); const d = [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].find(d => d.offsetParent && d.innerText.includes('Delete all')); if (d) [...d.querySelectorAll('button')].filter(b => b.innerText.trim() === 'Delete all').pop().click(); await sleep(2000); }
log.push('after delete ' + document.querySelectorAll('#media img').length + '/' + document.querySelectorAll('#media video').length);
const files = []; for (let i = 1; i <= 10; i++) { const n = `${ID}-${String(i).padStart(2, '0')}.jpg`; files.push(new File([await (await fetch(base + 'p/' + n)).blob()], n, { type: 'image/jpeg' })); }
drop(files); for (let t = 0; t < 50; t++) { await sleep(1000); if (document.querySelectorAll('#media img').length >= 10) break; } await sleep(2000);
drop([new File([await (await fetch(base + 'p/' + ID + '-video.mp4')).blob()], ID + '-video.mp4', { type: 'video/mp4' })]);
for (let t = 0; t < 50; t++) { await sleep(1000); if (document.querySelectorAll('#media video').length >= 1) break; } await sleep(3000);
log.push('media ' + document.querySelectorAll('#media img').length + '/' + document.querySelectorAll('#media video').length);
setVal(document.querySelector('#listing-title-input'), L.title);
setVal(document.querySelector('#listing-description-textarea'), L.description);
const ti = document.querySelector('#listing-tags-input'); let tp = ti; for (let i = 0; i < 6; i++) tp = tp.parentElement;
for (let k = 0; k < 30; k++) { const b = [...tp.querySelectorAll('button')].find(b => /^Delete tag/.test(b.getAttribute('aria-label') || '')); if (!b) break; b.click(); await sleep(150); }
await sleep(400);
for (const t of L.tags) { setVal(ti, t); await sleep(120); ti.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true })); await sleep(220); }
await sleep(500);
const tagsNow = [...tp.querySelectorAll('button')].filter(b => /^Delete tag/.test(b.getAttribute('aria-label') || '')).map(b => b.getAttribute('aria-label').replace('Delete tag ', ''));
log.push('tags ' + (JSON.stringify(tagsNow) === JSON.stringify(L.tags)));
const q = document.querySelector('#listing-quantity-input'); if (q) setVal(q, '20');
const ss = document.querySelector('#shop-section-select'); if (ss) { const re = new RegExp(L.sec, 'i'); const o = [...ss.options].find(o => re.test(o.text)); if (o) setVal(ss, o.value); log.push('section ' + ss.options[ss.selectedIndex].text + ' all:' + [...ss.options].map(o => o.text.trim()).join('/')); }
const more = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Show all attributes'); if (more) { more.click(); await sleep(1000); }
const grp = lbl => { const i = [...document.querySelectorAll('input[id^=typeahead-input]')].find(i => (document.querySelector(`label[for="${i.id}"]`)?.innerText || '').startsWith(lbl)); if (!i) return []; let g = i; for (let k = 0; k < 6; k++) { g = g.parentElement; if (g.querySelector('input[id^=typeahead-option]')) break; } return [...g.querySelectorAll('input[id^=typeahead-option]')]; };
const setOnly = async (lbl, names) => { for (const c of grp(lbl)) { const want = names.includes(c.parentElement.textContent.trim()); if (c.checked !== want) { c.click(); await sleep(120); } } return grp(lbl).filter(c => c.checked).map(c => c.parentElement.textContent.trim()); };
log.push('subj ' + (await setOnly('Subject', L.subj)).join('/'));
log.push('room ' + (await setOnly('Room', ['Bedroom', 'Entryway', 'Kitchen & dining', 'Living room', 'Office'])).length);
const selBy = (lbl, val) => { const s = [...document.querySelectorAll('select')].find(s => { let g = s; for (let i = 0; i < 4; i++) g = g.parentElement; return (g.querySelector('label,legend')?.innerText || '').trim().startsWith(lbl); }); if (s) { const o = [...s.options].find(o => o.text === val); if (o) setVal(s, o.value); return s.options[s.selectedIndex].text; } return 'none'; };
log.push('orient ' + selBy('Orientation', 'Vertical') + ' pieces ' + selBy('Number of pieces', '1') + ' framing ' + selBy('Framing', 'Unframed'));
const physical = !/Digital files/.test(document.body.innerText);
const vt = document.body.innerText; log.push('vars ' + /A5 \(14\.8 x 21 cm\)/.test(vt) + ' ' + !/11x14/.test(vt) + ' ' + !/Framed with border/.test(vt));
await sleep(800);
const ok = physical && document.querySelectorAll('#media img').length >= 10 && document.querySelectorAll('#media video').length >= 1 && tagsNow.length === 13 && document.querySelector('#listing-title-input').value === L.title && !/too many selected/.test(document.body.innerText);
log.push('ok ' + ok);
localStorage.setItem('ttp_dl', JSON.stringify({ ID, log, t: Date.now() }));
if (ok) { const b = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Save as draft' || b.innerText.trim() === 'Save draft'); if (b) b.click(); }
return log;
