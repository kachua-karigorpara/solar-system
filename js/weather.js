(() => {
  // [বাংলা, English, latitude, longitude]
  const bd = [['লালপুর, নাটোর', 'Lalpur, Natore', 24.18, 88.97], ['ঢাকা', 'Dhaka', 23.81, 90.41], ['চট্টগ্রাম', 'Chattogram', 22.36, 91.78],
    ['রাজশাহী', 'Rajshahi', 24.37, 88.6], ['খুলনা', 'Khulna', 22.85, 89.54], ['বরিশাল', 'Barishal', 22.7, 90.37], ['সিলেট', 'Sylhet', 24.89, 91.87],
    ['রংপুর', 'Rangpur', 25.74, 89.28], ['ময়মনসিংহ', 'Mymensingh', 24.75, 90.41]];
  const world = [['মক্কা', 'Makkah', 21.42, 39.83], ['দুবাই', 'Dubai', 25.2, 55.27], ['নয়াদিল্লি', 'New Delhi', 28.61, 77.21], ['বেইজিং', 'Beijing', 39.9, 116.4],
    ['টোকিও', 'Tokyo', 35.68, 139.69], ['সিঙ্গাপুর', 'Singapore', 1.35, 103.82], ['সিডনি', 'Sydney', -33.87, 151.21], ['ইস্তাম্বুল', 'Istanbul', 41.01, 28.98],
    ['মস্কো', 'Moscow', 55.75, 37.62], ['কায়রো', 'Cairo', 30.04, 31.24], ['লন্ডন', 'London', 51.51, -.13], ['জোহানেসবার্গ', 'Johannesburg', -26.2, 28.05],
    ['নিউ ইয়র্ক', 'New York', 40.71, -74.01], ['সাও পাওলো', 'Sao Paulo', -23.55, -46.63], ['ভ্যাঙ্কুভার', 'Vancouver', 49.28, -123.12]];
  const all = [...bd, ...world];
  const $ = id => document.getElementById(id);
  let data = null, when = null, state = 'loading', pick = null;

  const kind = c => c === 0 ? ['☀️', 'পরিষ্কার', 'Clear'] : c < 3 ? ['⛅', 'আংশিক মেঘলা', 'Partly cloudy'] : c === 3 ? ['☁️', 'মেঘলা', 'Cloudy']
    : c < 50 ? ['🌫️', 'কুয়াশা', 'Fog'] : c < 60 ? ['🌦️', 'গুঁড়ি গুঁড়ি বৃষ্টি', 'Drizzle'] : c >= 95 ? ['⛈️', 'বজ্রবৃষ্টি', 'Thunderstorm']
    : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['❄️', 'তুষারপাত', 'Snow'] : ['🌧️', 'বৃষ্টি', 'Rain'];
  const colour = t => `hsl(${Math.max(0, Math.min(220, 220 - (t + 5) * 5.5))} 90% 55%)`;

  function show() {
    const bn = document.documentElement.lang !== 'en', loc = bn ? 'bn-BD' : 'en-US';
    const n = v => Math.round(v).toLocaleString(loc);
    const [h2] = $('weather').getElementsByTagName('h2'), [h3a, h3b] = $('weather').getElementsByTagName('h3');
    h2.textContent = bn ? 'বিশ্বের লাইভ আবহাওয়া' : 'Live world weather';
    h3a.textContent = bn ? '🇧🇩 বাংলাদেশ' : '🇧🇩 Bangladesh';
    h3b.textContent = bn ? 'বিশ্বের শহর' : 'World cities';
    $('wxLoad').textContent = bn ? 'হালনাগাদ করুন' : 'Refresh';
    $('wxTime').textContent = state === 'loading' ? (bn ? 'তথ্য আনা হচ্ছে…' : 'Loading…')
      : state === 'error' ? (bn ? 'তথ্য আনা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।' : 'Could not load. Check the internet and try again.')
      : (bn ? 'সর্বশেষ হালনাগাদ: ' : 'Last updated: ') + when.toLocaleTimeString(loc);
    const mm = v => v == null ? '—' : v.toLocaleString(loc, { maximumFractionDigits: 1 }) + (bn ? ' মিমি' : ' mm');
    const rain = d => `<span class="rain">🌧️ ${bn ? 'বৃষ্টি এখন' : 'Rain now'}: ${mm(d.precipitation)}<br>${bn ? 'আজ মোট' : 'Today total'}: ${mm(d.total)}<br>${bn ? 'আজ সম্ভাবনা' : 'Chance today'}: ${d.chance == null ? '—' : n(d.chance) + '%'}</span>`;
    const deg = v => v == null ? '—' : n(v) + '°C';
    const range = d => `<span class="range"><em>▲ ${bn ? 'সর্বোচ্চ' : 'High'} ${deg(d.high)}</em> <i>▼ ${bn ? 'সর্বনিম্ন' : 'Low'} ${deg(d.low)}</i></span>`;
    const card = i => {
      const d = data && data[i], k = d && kind(d.weather_code);
      return `<li>${all[i][bn ? 0 : 1]}<b>${d ? `${k[0]} ${n(d.temperature_2m)}°C` : '—'}</b>${d ? `${range(d)}${k[bn ? 1 : 2]}<br>${bn ? 'আর্দ্রতা' : 'Humidity'} ${n(d.relative_humidity_2m)}% · ${bn ? 'বাতাস' : 'Wind'} ${n(d.wind_speed_10m)} ${bn ? 'কিমি/ঘ' : 'km/h'}${rain(d)}` : ''}</li>`;
    };
    $('wxBd').innerHTML = bd.map((_, i) => card(i)).join('');
    $('wxWorld').innerHTML = world.map((_, i) => card(i + bd.length)).join('');
    // Map: Bangladesh as one highlighted marker (Dhaka), then world cities
    $('wxMap').innerHTML = '';
    [1, ...world.map((_, i) => i + bd.length)].forEach(i => {
      const [b, e, lat, lon] = all[i], d = data && data[i], home = i === 1;
      const name = home ? (bn ? 'বাংলাদেশ' : 'Bangladesh') : bn ? b : e;
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = home ? 'bd' : e === 'Makkah' ? 'on low' : i === pick || e === 'Vancouver' ? 'on' : '';
      dot.style.cssText = `left:${(lon + 180) / 3.6}%;top:${(90 - lat) / 1.8}%;background:${d ? colour(d.temperature_2m) : '#999'}`;
      dot.innerHTML = `<span>${d && d.precipitation > 0 ? '🌧️ ' : ''}${name}${d ? ` ${n(d.temperature_2m)}°` : ''}</span>`;
      dot.setAttribute('aria-label', name);
      dot.onclick = () => { pick = i; show(); };
      $('wxMap').append(dot);
    });
    const wet = data ? all.filter((_, i) => data[i].precipitation > 0).map(c => c[bn ? 0 : 1]) : [];
    $('wxRain').textContent = !data ? '' : wet.length ? `🌧️ ${bn ? 'তালিকার যেখানে এখন বৃষ্টি' : 'Listed places with rain now'}: ${wet.join(', ')}`
      : (bn ? 'তালিকার কোনো শহরে এখন বৃষ্টি নেই।' : 'No rain now in the listed places.');
    const p = pick !== null && data && data[pick];
    $('wxPick').textContent = p ? `${all[pick][bn ? 0 : 1]}: ${n(p.temperature_2m)}°C, ${kind(p.weather_code)[bn ? 1 : 2]}`
      : (bn ? 'ম্যাপের কোনো বিন্দুতে চাপ দিন।' : 'Tap a dot on the map.');
  }

  async function load() {
    state = 'loading'; show();
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + all.map(c => c[2]) + '&longitude=' + all.map(c => c[3])
        + '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation'
        + '&daily=precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1');
      if (!res.ok) throw new Error(res.status);
      data = (await res.json()).map(x => ({ ...x.current, chance: x.daily.precipitation_probability_max[0], total: x.daily.precipitation_sum[0],
        high: x.daily.temperature_2m_max[0], low: x.daily.temperature_2m_min[0] }));
      when = new Date(); state = 'ok';
    } catch (e) {
      data = null; state = 'error';   // never show old numbers as live
    }
    show();
  }

  $('wxMap').style.backgroundImage = `url(${window.EARTH_MAP})`;
  $('wxLoad').onclick = load;
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(load, 600000);
  load();
})();
