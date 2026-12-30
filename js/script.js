// name, colour, size, orbit period (Earth years), moons drawn, distance from Sun (million km), fact
const planets = [
  ['Mercury', '#b9b5ae', .022, .24, 0, 58, 'The smallest planet and the closest to the Sun.'],
  ['Venus', '#f0d28a', .030, .616, 0, 108, 'The hottest planet, wrapped in thick clouds.'],
  ['Earth', '#3f8ee8', .048, 1, 1, 150, 'Our home. About 71% of it is covered by water.'],
  ['Mars', '#e0673a', .027, 1.88, 2, 228, 'The red planet. It has the tallest known volcano.'],
  ['Jupiter', '#d9a872', .065, 11.86, 4, 778, 'The largest planet, with a giant long-lived storm.'],
  ['Saturn', '#e6cc8f', .052, 29.46, 3, 1430, 'Famous for its bright rings of ice and rock.'],
  ['Uranus', '#a9e8ea', .042, 84, 2, 2870, 'It spins tipped over on its side.'],
  ['Neptune', '#3a6cf0', .040, 164.8, 1, 4500, 'The farthest planet, with very fast winds.']
].map(([name, color, size, period, moons, dist, fact], i) => ({
  name, color, size, period, dist, fact,
  orbit: .21 + i * .108,
  angle: i * 2.3,
  moons: Array.from({ length: moons }, (_, m) => ({ angle: m * 2, gap: size + (name === 'Earth' ? .034 : .018) + m * .014, trail: [] }))
}));

const bnNames = ['বুধ', 'শুক্র', 'পৃথিবী', 'মঙ্গল', 'বৃহস্পতি', 'শনি', 'ইউরেনাস', 'নেপচুন'];
const bnFacts = [
  'সবচেয়ে ছোট গ্রহ এবং সূর্যের সবচেয়ে কাছে।',
  'সবচেয়ে উত্তপ্ত গ্রহ, ঘন মেঘে ঢাকা।',
  'আমাদের বাসভূমি। এর প্রায় ৭১% পানিতে ঢাকা।',
  'লাল গ্রহ। জানামতে সবচেয়ে উঁচু আগ্নেয়গিরি এখানে।',
  'সবচেয়ে বড় গ্রহ, এখানে দীর্ঘস্থায়ী এক বিশাল ঝড় আছে।',
  'বরফ ও পাথরের উজ্জ্বল বলয়ের জন্য বিখ্যাত।',
  'এটি একদিকে কাত হয়ে ঘোরে।',
  'সবচেয়ে দূরের গ্রহ, এখানে খুব প্রবল বাতাস বয়।'
];
const text = {
  bn: { title: 'সৌরজগৎ', intro: 'কোনো গ্রহ সম্পর্কে জানতে তার ওপর চাপ দিন।', speed: 'গতি', orbits: 'কক্ষপথ', names: 'নাম', trails: 'চাঁদের গতিপথ',
    note: 'আকার ও দূরত্ব প্রকৃত অনুপাতে দেখানো হয়নি।', play: 'চালু করুন', pause: 'থামান', moon: 'চাঁদ', distance: 'সূর্য থেকে দূরত্ব', orbit: 'একবার প্রদক্ষিণ' },
  en: { title: 'Solar System', intro: 'Tap a planet to learn about it.', speed: 'Speed', orbits: 'Orbits', names: 'Names', trails: 'Moon trails',
    note: 'Sizes and distances are not to scale.', play: 'Play', pause: 'Pause', moon: 'Moon', distance: 'Distance from Sun', orbit: 'One orbit' }
};
let lang = 'bn', live = false;
Object.assign(text.bn, { org1: 'কচুয়া কারিগর পাড়া', org2: 'সমাজ কল্যাণ যুব সংঘ' });
Object.assign(text.en, { org1: 'Kachua Karigar Para', org2: 'Samaj Kalyan Jubo Sangha' });
Object.assign(text.bn, { live: 'লাইভ দেখুন', stop: '● লাইভ (বন্ধ করুন)', nowTitle: 'এই মুহূর্তের অবস্থান', sunUp: 'সূর্য মাথার ওপরে', moonUp: 'চাঁদ মাথার ওপরে',
  sunKm: 'সূর্য থেকে পৃথিবী', moonKm: 'পৃথিবী থেকে চাঁদ', lit: 'চাঁদ আলোকিত', time: 'সময়', fromSun: 'সূর্য থেকে (এখন)', fromEarth: 'পৃথিবী থেকে (এখন)', km: 'কিমি', N: 'উত্তর', S: 'দক্ষিণ', E: 'পূর্ব', W: 'পশ্চিম' });
Object.assign(text.en, { live: 'Show live', stop: '● Live (stop)', nowTitle: 'Right now', sunUp: 'Sun is overhead at', moonUp: 'Moon is overhead at',
  sunKm: 'Sun to Earth', moonKm: 'Earth to Moon', lit: 'Moon lit', time: 'Time', fromSun: 'From Sun (now)', fromEarth: 'From Earth (now)', km: 'km', N: 'N', S: 'S', E: 'E', W: 'W' });

function showNow() {
  $('now').hidden = !live;
  if (!live) return;
  const t = text[lang], s = skyNow(), loc = lang === 'bn' ? 'bn-BD' : 'en-US';
  const n = (v, k = 0) => v.toLocaleString(loc, { maximumFractionDigits: k });
  const place = p => `${n(Math.abs(p.lat), 1)}° ${p.lat < 0 ? t.S : t.N}, ${n(Math.abs(p.lon), 1)}° ${p.lon < 0 ? t.W : t.E}`;
  const me = s.planet[selected], earth = s.planet[2];
  const gap = Math.hypot(me.au * cosd(me.lon) - earth.au * cosd(earth.lon), me.au * sind(me.lon) - earth.au * sind(earth.lon));
  const km = au => `${n(au * 14.95978707, 1)} ${lang === 'bn' ? 'কোটি কিমি' : '× 10 million km'}`;
  const rows = [[t.sunUp, place(s.sun)], [t.moonUp, place(s.moon)], [t.sunKm, `${n(s.sunKm)} ${t.km}`], [t.moonKm, `${n(s.moonKm)} ${t.km}`],
    [t.lit, `${n(s.lit)}%`], [`${nameOf(selected)}: ${t.fromSun}`, km(me.au)]];
  if (selected !== 2) rows.push([`${nameOf(selected)}: ${t.fromEarth}`, km(gap)]);
  rows.push([t.time, new Date().toLocaleString(loc)]);
  $('now').innerHTML = `<h2>${t.nowTitle}</h2><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
}

const HOME = { lat: 24.18, lon: 88.97 };   // Lalpur, Natore: change for another place
function showCompass() {
  const bn = lang === 'bn', s = skyNow();
  const n = v => Math.round(v).toLocaleString(bn ? 'bn-BD' : 'en-US');
  const side = bn ? ['উত্তর', 'উত্তর-পূর্ব', 'পূর্ব', 'দক্ষিণ-পূর্ব', 'দক্ষিণ', 'দক্ষিণ-পশ্চিম', 'পশ্চিম', 'উত্তর-পশ্চিম']
    : ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
  const bodies = [
    [bn ? 'সূর্য' : 'Sun', '#ffb627', lookFrom(HOME.lat, HOME.lon, s.sun)],
    [bn ? 'চাঁদ' : 'Moon', '#dfe6f2', lookFrom(HOME.lat, HOME.lon, s.moon, Math.asin(6378.14 / s.moonKm) / RAD)]
  ];
  // Centre of the circle = straight overhead, edge = horizon
  const dots = bodies.map(([name, color, b]) => {
    const r = 90 * (1 - Math.max(b.alt, 0) / 90), x = 150 + r * sind(b.az), y = 120 - r * cosd(b.az);
    return `<g opacity="${b.alt > 0 ? 1 : .4}"><circle cx="${x}" cy="${y}" r="8" fill="${color}"/><text x="${x}" y="${y - 12}" text-anchor="middle">${name}</text></g>`;
  }).join('');
  const lines = bodies.map(([name, , b]) => `<p><b>${name}:</b> ${side[Math.round(b.az / 45) % 8]} (${n(b.az)}°), ${
    b.alt > 0 ? (bn ? `উচ্চতা ${n(b.alt)}°` : `${n(b.alt)}° high`) : (bn ? 'দিগন্তের নিচে' : 'below the horizon')}</p>`).join('');
  $('compass').innerHTML = `<h2>${bn ? 'দিক: লালপুর, নাটোর থেকে' : 'Direction from Lalpur, Natore'}</h2>
    <svg viewBox="0 0 300 240" role="img"><circle cx="150" cy="120" r="90" fill="none" stroke="#34507c"/>
    <path d="M150 30V210M60 120H240" stroke="#34507c"/>
    <text x="150" y="20" text-anchor="middle">${side[0]}</text><text x="150" y="232" text-anchor="middle">${side[4]}</text>
    <text x="248" y="124">${side[2]}</text><text x="52" y="124" text-anchor="end">${side[6]}</text>${dots}</svg>${lines}`;
}

function setLive(on) {
  live = on;
  planets.forEach(p => p.moons.forEach(m => m.trail = []));
  $('play').disabled = $('speed').disabled = on;
  $('live').setAttribute('aria-pressed', on);
  $('live').textContent = text[lang][on ? 'stop' : 'live'];
  showNow();
}
const nameOf = i => lang === 'bn' ? bnNames[i] : planets[i].name;

const $ = id => document.getElementById(id);
const canvas = $('space'), ctx = canvas.getContext('2d');
let zoom = 1, follow = null, view = { x: 0, y: 0 };
let W = 0, R = 0, selected = 2, last = 0;
let playing = true, spin = 0;

function resize() {
  const box = canvas.getBoundingClientRect();
  W = Math.min(box.width, box.height || box.width);
  const dpr = devicePixelRatio || 1;
  canvas.width = canvas.height = W * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  R = W / 2 * .95;
}

function circle(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ball(x, y, r, color) {
  const g = ctx.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r);
  g.addColorStop(0, '#fff');
  g.addColorStop(.35, color);
  g.addColorStop(1, '#10182a');
  circle(x, y, r, g);
}

function ring(x, y, rx, ry, color, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -.35, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Patches that slide across a ball and vanish behind it, so it looks like it is spinning
function surface(x, y, r, turn, color) {
  [[0, -.35, .28], [2.1, .2, .34], [4.2, -.05, .22]].forEach(([start, lat, size]) => {
    const a = start + turn, depth = Math.cos(a);
    if (depth <= 0) return;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(a) * r * .7, y + lat * r, r * size * depth, r * size * .7, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
}

const position = p => [W / 2 + Math.cos(p.angle) * p.orbit * R, W / 2 + Math.sin(p.angle) * p.orbit * R];

function draw(time) {
  const dt = Math.min((time - last) / 1000, .05);
  last = time;
  const step = playing && !live ? dt * $('speed').value : 0;
  const sky = live ? skyNow() : null;
  const c = W / 2;
  ctx.clearRect(0, 0, W, W);
  if (follow !== null) {
    const [fx, fy] = position(planets[follow]);
    view = { x: (fx - c) / R, y: (fy - c) / R };
  }
  ctx.save();
  ctx.translate(c, c);
  ctx.scale(zoom, zoom);
  ctx.translate(-c - view.x * R, -c - view.y * R);

  if ($('orbits').checked) planets.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(c, c, p.orbit * R, 0, Math.PI * 2);
    ctx.strokeStyle = i === selected ? '#ffb627' : 'rgba(255,248,220,.45)';
    ctx.lineWidth = 1 / zoom;
    ctx.stroke();
  });

  const glow = ctx.createRadialGradient(c, c, R * .1, c, c, R * .19);
  glow.addColorStop(0, 'rgba(255,140,0,.9)');
  glow.addColorStop(1, 'rgba(255,90,0,0)');
  circle(c, c, R * .19, glow);
  spin += step * 1.5;
  picture(ctx, PIC.sun, c, c, R * .145, spin * .1);

  planets.forEach((p, i) => {
    // Compressed speeds, so the outer planets still visibly move
    p.angle -= step * .9 / p.period ** .3;
    if (live) p.angle = -sky.planet[i].lon * RAD;
    const [x, y] = position(p), r = p.size * R;

    p.moons.forEach((m, k) => {
      if (live && (p.name !== 'Earth' || k)) return;
      m.angle = live ? -sky.moonLon * RAD : m.angle - step * (2 - k * .3);
      ctx.beginPath();
      ctx.arc(x, y, m.gap * R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(190,215,255,.22)';
      ctx.lineWidth = 1 / zoom;
      ctx.stroke();
      const mx = x + Math.cos(m.angle) * m.gap * R, my = y + Math.sin(m.angle) * m.gap * R;
      if (step) m.trail.push([(mx - c) / R, (my - c) / R]);
      if (m.trail.length > 70) m.trail.shift();
      if ($('trails').checked) {
        ctx.beginPath();
        m.trail.forEach(([tx, ty]) => ctx.lineTo(c + tx * R, c + ty * R));
        ctx.strokeStyle = 'rgba(190,215,255,.4)';
        ctx.lineWidth = 1 / zoom;
        ctx.stroke();
      }
      if (p.name === 'Earth') picture(ctx, PIC.moon, mx, my, Math.max(5, R * .022));
      else circle(mx, my, Math.max(1.5, R * .007), '#dfe6f2');
      if (p.name === 'Earth' && $('names').checked) {
        ctx.fillStyle = '#a9bad6';
        ctx.font = `${11 / zoom}px Sora, "Hind Siliguri", sans-serif`;
        ctx.fillText(text[lang].moon, mx, my - Math.max(5, R * .022) - 4 / zoom);
      }
    });

    if (p.name === 'Earth') picture(ctx, PIC.earth, x, y, r, -spin * .4);
    else {
      ball(x, y, r, p.color);
      surface(x, y, r, p.name === 'Venus' || p.name === 'Uranus' ? -spin : spin, 'rgba(40,20,10,.4)');
    }
    if (p.name === 'Earth') {   // night side faces away from the Sun
      ctx.beginPath();
      ctx.arc(x, y, r, p.angle - Math.PI / 2, p.angle + Math.PI / 2);
      ctx.fillStyle = 'rgba(0,0,25,.6)';
      ctx.fill();
    }
    if (p.name === 'Jupiter') {
      ctx.fillStyle = 'rgba(130,70,35,.55)';
      [-.4, .05, .45].forEach(o => ctx.fillRect(x - r * .85, y + r * o, r * 1.7, r * .16));
    }
    if (p.name === 'Saturn') ring(x, y, r * 1.8, r * .6, '#d8bd85', r * .25);

    if ($('names').checked) {
      ctx.fillStyle = '#eef3fb';
      ctx.font = `${Math.max(10, R * .033) / zoom}px Sora, "Hind Siliguri", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(nameOf(i), zoom > 1 ? x : Math.min(Math.max(x, 25), W - 25), y + r + 13 / zoom);
    }
  });
  ctx.restore();
  requestAnimationFrame(draw);
}

function choose(i) {
  select(i);
  if (zoom > 1) follow = i;
}

function select(i) {
  selected = i;
  if (live) showNow();
  const p = planets[i];
  [...$('list').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const bn = lang === 'bn', t = text[lang];
  const num = n => n.toLocaleString(bn ? 'bn-BD' : 'en');
  const distance = bn ? `${num(p.dist / 10)} কোটি কিমি` : `${num(p.dist)} million km`;
  const orbit = p.period < 1
    ? `${num(Math.round(p.period * 365))} ${bn ? 'দিন' : 'days'}`
    : `${num(p.period)} ${bn ? 'বছর' : p.period === 1 ? 'year' : 'years'}`;
  $('info').innerHTML = `<h2>${nameOf(i)}</h2><p>${bn ? bnFacts[i] : p.fact}</p>
    <dl><dt>${t.distance}</dt><dd>${distance}</dd><dt>${t.orbit}</dt><dd>${orbit}</dd></dl>`;
}

planets.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = p.name;
  b.onclick = () => choose(i);
  $('list').append(b);
});

const label = () => $('play').textContent = text[lang][playing ? 'pause' : 'play'];

function translate() {
  document.documentElement.lang = lang;
  document.title = text[lang].title;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = text[lang][el.dataset.t]);
  [...$('list').children].forEach((b, i) => b.textContent = nameOf(i));
  $('lang').textContent = lang === 'bn' ? 'English' : 'বাংলা';
  select(selected);
  label();
  setLive(live);
  setZoom(zoom);
  showCompass();
}
$('live').onclick = () => setLive(!live);
setInterval(() => { showNow(); showCompass(); }, 1000);
$('lang').onclick = () => { lang = lang === 'bn' ? 'en' : 'bn'; translate(); };
$('play').onclick = () => { playing = !playing; label(); };

// Zoom and move: view is the point at the centre, measured in orbit-radius units from the Sun
function setZoom(z) {
  const next = Math.min(8, Math.max(1, z));
  if (zoom === 1 && next > 1) follow = selected;
  zoom = next;
  if (zoom === 1) { follow = null; view = { x: 0, y: 0 }; }
  canvas.classList.toggle('zoomed', zoom > 1);
  $('level').textContent = zoom.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en', { maximumFractionDigits: 1 }) + '×';
}
$('in').onclick = () => setZoom(zoom * 1.5);
$('out').onclick = () => setZoom(zoom / 1.5);
$('reset').onclick = () => setZoom(1);

const fingers = new Map();
let moved = 0;
canvas.addEventListener('pointerdown', e => {
  if (!fingers.size) moved = 0;
  fingers.set(e.pointerId, e);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  const old = fingers.get(e.pointerId);
  if (!old) return;
  const other = [...fingers.values()].find(f => f.pointerId !== e.pointerId);
  moved += Math.hypot(e.clientX - old.clientX, e.clientY - old.clientY);
  if (other) {   // two fingers: pinch
    const gap = f => Math.hypot(f.clientX - other.clientX, f.clientY - other.clientY);
    moved += 20;
    if (gap(old)) setZoom(zoom * gap(e) / gap(old));
  } else if (zoom > 1) {   // one finger: drag
    follow = null;
    view.x -= (e.clientX - old.clientX) / zoom / R;
    view.y -= (e.clientY - old.clientY) / zoom / R;
  }
  fingers.set(e.pointerId, e);
});
canvas.addEventListener('pointercancel', e => fingers.delete(e.pointerId));
canvas.addEventListener('pointerup', e => {
  fingers.delete(e.pointerId);
  if (fingers.size || moved > 10) return;
  const box = canvas.getBoundingClientRect();
  const px = (e.clientX - box.left - (box.width - W) / 2 - W / 2) / zoom + W / 2 + view.x * R;
  const py = (e.clientY - box.top - (box.height - W) / 2 - W / 2) / zoom + W / 2 + view.y * R;
  const hits = planets.map((p, i) => {
    const [x, y] = position(p);
    return [Math.hypot(px - x, py - y), i];
  }).sort((a, b) => a[0] - b[0]);
  if (hits[0][0] < 30 / zoom) choose(hits[0][1]);
});
canvas.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });

addEventListener('resize', resize);
resize();
translate();
requestAnimationFrame(draw);
