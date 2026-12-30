// Live positions, calculated from the device clock (no internet data).
// Planets: JPL approximate orbital elements. Sun and Moon: Astronomical Almanac low-precision formulas.
const RAD = Math.PI / 180;
const sind = d => Math.sin(d * RAD), cosd = d => Math.cos(d * RAD);
// a, change, e, change, mean longitude, change, perihelion, change (change = per century)
const kepler = [
  [.38709927, 3.7e-7, .20563593, 1.906e-5, 252.2503235, 149472.67411175, 77.45779628, .16047689],
  [.72333566, 3.9e-6, .00677672, -4.107e-5, 181.9790995, 58517.81538729, 131.60246718, .00268329],
  [1.00000261, 5.62e-6, .01671123, -4.392e-5, 100.46457166, 35999.37244981, 102.93768193, .32327364],
  [1.52371034, 1.847e-5, .0933941, 7.882e-5, -4.55343205, 19140.30268499, -23.94362959, .44441088],
  [5.202887, -1.1607e-4, .04838624, -1.3253e-4, 34.39644051, 3034.74612775, 14.72847983, .21252668],
  [9.53667594, -.0012506, .05386179, -5.0991e-4, 49.95424423, 1222.49362201, 92.59887831, -.41897216],
  [19.18916464, -.00196176, .04725744, -4.397e-5, 313.23810451, 428.48202785, 170.9542763, .40805281],
  [30.06992276, 2.6291e-4, .00859048, 5.105e-5, -55.12002969, 218.45945325, 44.96476227, -.32241464]
];

function skyNow(date = new Date()) {
  const d = date / 864e5 - 10957.5, T = d / 36525;   // days and centuries since 2000

  const planet = kepler.map(([a, da, e, de, L, dL, w, dw]) => {
    const ecc = e + de * T, peri = w + dw * T;
    const M = ((L + dL * T - peri) % 360) * RAD;
    let E = M;
    for (let i = 0; i < 6; i++) E = M + ecc * Math.sin(E);
    const lon = Math.atan2(Math.sqrt(1 - ecc * ecc) * Math.sin(E), Math.cos(E) - ecc) / RAD + peri;
    return { lon, au: (a + da * T) * (1 - ecc * Math.cos(E)) };
  });

  const g = 357.529 + .98560028 * d;
  const sunLon = 280.459 + .98564736 * d + 1.915 * sind(g) + .02 * sind(2 * g);
  const sunKm = (1.00014 - .01671 * cosd(g) - .00014 * cosd(2 * g)) * 149597870.7;

  const A = 134.9 + 477198.85 * T, B = 259.2 - 413335.38 * T, C = 235.7 + 890534.23 * T, D = 269.9 + 954397.7 * T;
  const moonLon = 218.32 + 481267.881 * T + 6.29 * sind(A) - 1.27 * sind(B) + .66 * sind(C) + .21 * sind(D)
    - .19 * sind(357.5 + 35999.05 * T) - .11 * sind(186.6 + 966404.05 * T);
  const moonLat = 5.13 * sind(93.3 + 483202.03 * T) + .28 * sind(228.2 + 960400.87 * T)
    - .28 * sind(318.3 + 6003.18 * T) - .17 * sind(217.6 - 407332.2 * T);
  const parallax = .9508 + .0518 * cosd(A) + .0095 * cosd(B) + .0078 * cosd(C) + .0028 * cosd(D);

  // The place on Earth that has the body straight overhead
  const overhead = (lon, lat) => {
    const tilt = 23.439;
    const ra = Math.atan2(sind(lon) * cosd(tilt) - Math.tan(lat * RAD) * sind(tilt), cosd(lon)) / RAD;
    const dec = Math.asin(sind(lat) * cosd(tilt) + cosd(lat) * sind(tilt) * sind(lon)) / RAD;
    const east = ra - 280.46061837 - 360.98564736629 * d;
    return { lat: dec, lon: ((east % 360) + 540) % 360 - 180 };
  };

  return {
    planet, moonLon, sunKm,
    moonKm: 6378.14 / sind(parallax),
    lit: (1 - cosd(moonLon - sunLon) * cosd(moonLat)) * 50,
    sun: overhead(sunLon, 0),
    moon: overhead(moonLon, moonLat)
  };
}

// Direction (degrees clockwise from north) and height of a body, seen from a place on Earth
function lookFrom(lat, lon, over, parallax = 0) {
  const H = lon - over.lon, dec = over.lat;
  const alt = Math.asin(sind(lat) * sind(dec) + cosd(lat) * cosd(dec) * cosd(H)) / RAD;
  const az = Math.atan2(-cosd(dec) * sind(H), sind(dec) * cosd(lat) - cosd(dec) * cosd(H) * sind(lat)) / RAD;
  return { az: (az + 360) % 360, alt: alt - parallax * cosd(alt) };
}
