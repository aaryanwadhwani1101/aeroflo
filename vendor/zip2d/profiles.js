'use strict';
/* ============================================================
   AIRPORT PROFILES — the single source for every airport-specific constant of the detailed ("focus")
   airport model. The other network airports stay simplified: one modeled hourly rate each (AIRPORTS in data.js).

   Each profile has two clearly separated parts:
     faa        PUBLIC data from the FAA's NASR airport records (NFDC airport display, Form 5010 fields):
                runway designators, length and width, runway-end coordinates and true alignment.
                Raw extraction: research/airport-sources/faa-nfdc-runways.json (cycle below).
     model      SYNTHETIC assumptions of this simulator, not FAA data and not the airport's published procedures:
                flow configurations, the share of capacity lost when each runway closes, alternates, metro
                relationships and an illustrative surface layout.
   Arrival/departure capacity is the network rate in AIRPORTS (data.js), also synthetic; the assumption-sensitivity
   study varies it (capacityScale) together with the loss and response factors.
   ============================================================ */
const PROFILE_VERSION = '1.0.0';
const FAA_RUNWAY_SOURCE = {
  name: 'FAA NASR airport data (NFDC airport display)', url: 'https://nfdc.faa.gov/nfdcApps/services/ajv5/airportDisplay.jsp?airportId=',
  effective: '11/26/2026 - 12/24/2026', retrieved: '2026-12-13', file: 'research/airport-sources/faa-nfdc-runways.json',
};

/* Metro groups: airports in the 30-airport network that share a metro area. Only New York has more than one
   network airport, so only New York has metro spill-over; elsewhere a metro is the focus airport alone. The
   New York numbers are the model's original assumptions (unchanged). */
const METRO_GROUPS = {
  NY: {
    name: 'New York metro', members: ['JFK', 'LGA', 'EWR'],
    spill: 0.3, spillOther: { PHL: 0.1 },         // share of focus-airport capacity loss passed to the other members / PHL
    extraTraffic: [[0.05, 'PHL'], [0.04, 'BOS']], // extra share of flights routed to the other members (skipped from PHL / BOS)
    wx: { JFK: 1, LGA: 0.95, EWR: 0.9, PHL: 0.5 },
    wxRegion: { JFK: 1, LGA: 0.95, EWR: 0.9, PHL: 0.8, BOS: 0.8, BWI: 0.6, DCA: 0.6, IAD: 0.5, PIT: 0.3 },
    fac: ['JFK_TWR', 'JFK_GND', 'LGA_TWR', 'LGA_GND', 'EWR_TWR', 'EWR_GND', 'N90', 'ZNY'],
    facRegion: ['JFK_TWR', 'JFK_GND', 'LGA_TWR', 'LGA_GND', 'EWR_TWR', 'EWR_GND', 'N90', 'ZNY', 'ZBW', 'ZDC', 'BOS_TWR', 'PHL_TWR', 'DCA_TWR', 'BWI_TWR', 'IAD_TWR'],
    regionCenters: ['ZBW', 'ZDC'],
  },
};
// Outside New York, "region" is built by a stated rule from distances in the network (no hand-tuned weights).
const REGION_RULE = { nm: 350, wx: d => Math.max(0.2, Math.round(80 * (1 - d / 450)) / 100) };

const AIRPORT_PROFILES = {
  JFK: {
    name: 'John F. Kennedy Intl', city: 'New York', region: 'New York metro', metro: 'NY', tracon: 'N90', traconName: 'New York TRACON (N90)',
    faa: { name: 'JOHN F KENNEDY INTL', arp: [40.63993, -73.77869], runways: [
      ['4L/22R', 12079, 200, [40.62202, -73.78558, 40.65051, -73.76332], [31, 211]],
      ['4R/22L', 8400, 200, [40.62543, -73.77035, 40.64524, -73.75486], [31, 211]],
      ['13L/31R', 10000, 200, [40.65776, -73.79024, 40.64373, -73.75927], [121, 301]],
      ['13R/31L', 14511, 200, [40.64836, -73.81672, 40.62799, -73.77178], [121, 301]],
    ] },
    model: {
      origin: 'Original AeroFlo New York model (hand-drawn schematic; values unchanged)',
      fam: { '4L/22R': 'NE', '4R/22L': 'NE', '13L/31R': 'NW', '13R/31L': 'NW' },
      rwyLoss: { '4L/22R': 0.3, '4R/22L': 0.2, '13L/31R': 0.2, '13R/31L': 0.32 }, defRunway: '13R/31L',
      flows: { SW: { name: '22 / 31 flow', arr: ['22L', '31R'], dep: ['22R', '31L'] }, NE: { name: '4 / 13 flow', arr: ['4L', '13L'], dep: ['4R', '13R'] } }, defaultFlow: 'SW', wxFlow: 'NE',
      alternates: ['EWR', 'PHL', 'BOS', 'BWI', 'LGA'],
      geo: { '4L/22R': { a: [400, 610], b: [560, 160], n: ['4L', '22R'] }, '4R/22L': { a: [560, 570], b: [672, 255], n: ['4R', '22L'] }, '13L/31R': { a: [260, 230], b: [740, 320], n: ['13L', '31R'] }, '13R/31L': { a: [120, 330], b: [880, 470], n: ['13R', '31L'] } },
      twys: [
        { id: 'Taxiway B (north loop)', s: 'B', pts: [[470, 300], [560, 262], [650, 272], [712, 300]], wd: 0.35, wa: 0.1 },
        { id: 'Taxiway K (south)', s: 'K', pts: [[300, 425], [500, 447], [700, 468], [830, 490]], wd: 0.5, wa: 0.2 },
        { id: 'Taxiway A (west)', s: 'A', pts: [[372, 570], [440, 390], [490, 255]], wd: 0.3, wa: 0.15 },
        { id: 'Taxiway Z (east)', s: 'Z', pts: [[690, 540], [706, 430], [696, 335]], wd: 0.25, wa: 0.2 },
        { id: 'Runway 22R/4L crossing', s: 'X', pts: [[455, 330], [505, 352], [545, 345]], wd: 0.45, wa: 0.3 },
        { id: 'Terminal 4 ramp', s: 'T4', pts: [[600, 392], [645, 400]], wd: 0.1, wa: 0.45 },
        { id: 'Ramp / gates (central)', s: 'R', pts: [[512, 330], [560, 342], [625, 360]], wd: 0.15, wa: 0.5 },
      ],
      terms: [['T1', 514, 298], ['T2', 548, 294], ['T4', 588, 298], ['T5', 516, 342], ['T7', 556, 348], ['T8', 596, 346]],
    },
  },
  LGA: {
    name: 'LaGuardia', city: 'New York', region: 'New York metro', metro: 'NY', tracon: 'N90', traconName: 'New York TRACON (N90)',
    faa: { name: 'LAGUARDIA', arp: [40.77724, -73.87261], runways: [
      ['4/22', 7002, 150, [40.76916, -73.88412, 40.78544, -73.87067], [32, 212]],
      ['13/31', 7002, 150, [40.78230, -73.87852, 40.77207, -73.85711], [122, 302]],
    ] },
    model: {
      origin: 'Original AeroFlo New York model (hand-drawn schematic; values unchanged)',
      fam: { '4/22': 'A', '13/31': 'B' },
      rwyLoss: { '4/22': 0.28, '13/31': 0.3 }, defRunway: '13/31',
      flows: { SW: { name: '22 / 31 flow', arr: ['22'], dep: ['31'] }, NE: { name: '4 / 13 flow', arr: ['4'], dep: ['13'] } }, defaultFlow: 'SW', wxFlow: 'NE',
      alternates: ['EWR', 'PHL', 'BOS', 'BWI', 'JFK'],
      geo: { '4/22': { a: [320, 560], b: [640, 160], n: ['4', '22'] }, '13/31': { a: [230, 230], b: [760, 430], n: ['13', '31'] } },
      twys: [
        { id: 'Taxiway B (parallel, south)', s: 'B', pts: [[330, 500], [450, 440], [600, 470], [720, 440]], wd: 0.45, wa: 0.25 },
        { id: 'Taxiway P (north)', s: 'P', pts: [[300, 260], [420, 290], [540, 250]], wd: 0.3, wa: 0.1 },
        { id: 'Taxiway E (east)', s: 'E', pts: [[640, 230], [650, 330], [690, 410]], wd: 0.25, wa: 0.15 },
        { id: 'Runway 13/31 crossing', s: 'X', pts: [[470, 320], [510, 340], [550, 365]], wd: 0.45, wa: 0.3 },
        { id: 'Terminal B ramp', s: 'TB', pts: [[430, 392], [500, 400]], wd: 0.1, wa: 0.45 },
        { id: 'Ramp / gates (central)', s: 'R', pts: [[440, 380], [520, 392], [590, 404]], wd: 0.15, wa: 0.5 },
      ],
      terms: [['A', 410, 372], ['B', 452, 380], ['C', 494, 386], ['D', 536, 392]],
    },
  },
  EWR: {
    name: 'Newark Liberty', city: 'Newark', region: 'New York metro', metro: 'NY', tracon: 'N90', traconName: 'New York TRACON (N90)',
    faa: { name: 'NEWARK LIBERTY INTL', arp: [40.69248, -74.16869], runways: [
      ['4L/22R', 11000, 150, [40.67538, -74.17945, 40.70256, -74.16217], [26, 206]],
      ['4R/22L', 9999, 150, [40.67758, -74.17424, 40.70229, -74.15854], [26, 206]],
      ['11/29', 6725, 150, [40.70280, -74.18071, 40.70120, -74.15654], [95, 275]],
    ] },
    model: {
      origin: 'Original AeroFlo New York model (hand-drawn schematic; values unchanged)',
      fam: { '4L/22R': 'A', '4R/22L': 'A', '11/29': 'B' },
      rwyLoss: { '4L/22R': 0.3, '4R/22L': 0.28, '11/29': 0.15 }, defRunway: '4L/22R',
      flows: { SW: { name: '22 / 29 flow', arr: ['22L'], dep: ['22R'] }, NE: { name: '4 flow', arr: ['4R'], dep: ['4L'] } }, defaultFlow: 'SW', wxFlow: 'NE',
      alternates: ['JFK', 'PHL', 'BOS', 'BWI', 'LGA'],
      geo: { '4L/22R': { a: [330, 610], b: [520, 150], n: ['4L', '22R'] }, '4R/22L': { a: [450, 610], b: [640, 160], n: ['4R', '22L'] }, '11/29': { a: [170, 300], b: [840, 430], n: ['11', '29'] } },
      twys: [
        { id: 'Taxiway P (west parallel)', s: 'P', pts: [[300, 560], [380, 400], [470, 230]], wd: 0.4, wa: 0.15 },
        { id: 'Taxiway Z (east parallel)', s: 'Z', pts: [[620, 540], [640, 400], [650, 250]], wd: 0.3, wa: 0.2 },
        { id: 'Taxiway B (north)', s: 'B', pts: [[470, 300], [560, 280], [650, 290]], wd: 0.35, wa: 0.1 },
        { id: 'Runway 11/29 crossing', s: 'X', pts: [[430, 350], [520, 366], [600, 378]], wd: 0.45, wa: 0.3 },
        { id: 'Terminal B ramp', s: 'TB', pts: [[540, 430], [600, 440]], wd: 0.1, wa: 0.45 },
        { id: 'Ramp / gates (central)', s: 'R', pts: [[500, 412], [560, 424], [620, 436]], wd: 0.15, wa: 0.5 },
      ],
      terms: [['A', 470, 440], ['B', 510, 448], ['C', 550, 456]],
    },
  },
  /* The five airports below use FAA runway geometry for the surface view. Their flows, runway-loss shares and
     surface items are illustrative model assumptions (see "origin"), not the airports' published procedures. */
  LAX: {
    name: 'Los Angeles Intl', city: 'Los Angeles', region: 'Southern California', metro: null, tracon: 'SCT', traconName: 'Southern California TRACON (SCT)',
    faa: { name: 'LOS ANGELES INTL', arp: [33.9425, -118.40805], runways: [
      ['6L/24R', 8926, 150, [33.94911, -118.43116, 33.95210, -118.40195], [83, 263]],
      ['6R/24L', 10885, 150, [33.94682, -118.43467, 33.95046, -118.39905], [83, 263]],
      ['7L/25R', 12923, 150, [33.93555, -118.42207, 33.93988, -118.37978], [83, 263]],
      ['7R/25L', 11095, 200, [33.93365, -118.41902, 33.93736, -118.38271], [83, 263]],
    ] },
    model: { origin: 'Illustrative: flows built from the FAA runway layout; runway-loss shares from the stated rule',
      flows: { W: { name: '24 / 25 flow (west)', arr: ['24R', '25L'], dep: ['24L', '25R'] }, E: { name: '6 / 7 flow (east)', arr: ['6L', '7R'], dep: ['6R', '7L'] } }, defaultFlow: 'W', wxFlow: 'E' },
  },
  ORD: {
    name: "Chicago O'Hare", city: 'Chicago', region: 'Chicago', metro: null, tracon: 'C90', traconName: 'Chicago TRACON (C90)',
    faa: { name: "CHICAGO O'HARE INTL", arp: [41.97694, -87.90815], runways: [
      ['4L/22R', 7500, 150, [41.98166, -87.91392, 41.99754, -87.89637], [39, 219]],
      ['4R/22L', 8075, 150, [41.95333, -87.89942, 41.96992, -87.87974], [42, 222]],
      ['9C/27C', 11245, 200, [41.98830, -87.93157, 41.98831, -87.89021], [90, 270]],
      ['9L/27R', 7500, 150, [42.00283, -87.92668, 42.00283, -87.89908], [90, 270]],
      ['9R/27L', 11260, 150, [41.98389, -87.93157, 41.98390, -87.89015], [90, 270]],
      ['10C/28C', 10800, 200, [41.96570, -87.93152, 41.96577, -87.89181], [90, 270]],
      ['10L/28R', 13000, 150, [41.96899, -87.93153, 41.96907, -87.88373], [90, 270]],
      ['10R/28L', 7500, 150, [41.95720, -87.92786, 41.95725, -87.90029], [90, 270]],
    ] },
    model: { origin: 'Illustrative: flows built from the FAA runway layout; runway-loss shares from the stated rule',
      flows: { W: { name: '27 / 28 flow (west)', arr: ['27L', '28C', '27R'], dep: ['28R', '27C'] }, E: { name: '9 / 10 flow (east)', arr: ['9R', '10C', '9L'], dep: ['10L', '9C'] } }, defaultFlow: 'W', wxFlow: 'E' },
  },
  DFW: {
    name: 'Dallas/Fort Worth', city: 'Dallas–Fort Worth', region: 'North Texas', metro: null, tracon: 'D10', traconName: 'Dallas/Fort Worth TRACON (D10)',
    faa: { name: 'DALLAS-FORT WORTH INTL', arp: [32.89723, -97.03769], runways: [
      ['13L/31R', 9000, 200, [32.91255, -97.02148, 32.89498, -97.00084], [135, 315]],
      ['13R/31L', 9300, 150, [32.90958, -97.08313, 32.89027, -97.06328], [139, 319]],
      ['17C/35C', 13400, 150, [32.91571, -97.02598, 32.87888, -97.02617], [180, 0]],
      ['17L/35R', 8500, 150, [32.89832, -97.00978, 32.87496, -97.00991], [180, 0]],
      ['17R/35L', 13400, 200, [32.91572, -97.02988, 32.87889, -97.03008], [180, 0]],
      ['18L/36R', 13401, 150, [32.91580, -97.05074, 32.87897, -97.05093], [180, 0]],
      ['18R/36L', 13400, 150, [32.91581, -97.05465, 32.87899, -97.05483], [180, 0]],
    ] },
    model: { origin: 'Illustrative: flows built from the FAA runway layout; runway-loss shares from the stated rule',
      flows: { S: { name: '17 / 18 flow (south)', arr: ['17C', '18R', '17L'], dep: ['17R', '18L'] }, N: { name: '35 / 36 flow (north)', arr: ['35C', '36L', '35R'], dep: ['35L', '36R'] } }, defaultFlow: 'S', wxFlow: 'N' },
  },
  IAH: {
    name: 'Houston Intercontinental', city: 'Houston', region: 'Southeast Texas', metro: null, tracon: 'I90', traconName: 'Houston TRACON (I90)',
    faa: { name: 'GEORGE BUSH INTCNTL/HOUSTON', arp: [29.98444, -95.34144], runways: [
      ['8L/26R', 9000, 150, [30.00716, -95.35879, 30.00718, -95.33036], [90, 270]],
      ['8R/26L', 9402, 150, [29.99342, -95.35496, 29.99344, -95.32527], [90, 270]],
      ['9/27', 10000, 150, [29.97759, -95.33411, 29.97761, -95.30253], [90, 270]],
      ['15L/33R', 12001, 150, [29.98789, -95.35787, 29.95876, -95.34005], [152, 332]],
      ['15R/33L', 10000, 150, [29.98781, -95.36140, 29.96354, -95.34655], [152, 332]],
    ] },
    model: { origin: 'Illustrative: flows built from the FAA runway layout; runway-loss shares from the stated rule',
      flows: { W: { name: '26 / 27 flow (west)', arr: ['26R', '27'], dep: ['26L', '15L'] }, E: { name: '8 / 9 flow (east)', arr: ['8L', '9'], dep: ['8R', '15R'] } }, defaultFlow: 'W', wxFlow: 'E' },
  },
  DTW: {
    name: 'Detroit Metro', city: 'Detroit', region: 'Southeast Michigan', metro: null, tracon: 'D21', traconName: 'Detroit TRACON (D21)',
    faa: { name: 'DETROIT METRO WAYNE COUNTY', arp: [42.21243, -83.35339], runways: [
      ['3L/21R', 8501, 150, [42.20784, -83.35122, 42.22829, -83.33614], [29, 209]],
      ['3R/21L', 10001, 150, [42.19561, -83.35180, 42.21968, -83.33407], [29, 209]],
      ['4L/22R', 10000, 150, [42.20217, -83.38400, 42.22624, -83.36628], [29, 209]],
      ['4R/22L', 12003, 200, [42.20232, -83.37127, 42.23121, -83.34999], [29, 209]],
      ['9L/27R', 8708, 150, [42.21697, -83.36317, 42.21751, -83.33103], [89, 269]],
      ['9R/27L', 8500, 150, [42.19902, -83.36173, 42.19954, -83.33037], [89, 269]],
    ] },
    model: { origin: 'Illustrative: flows built from the FAA runway layout; runway-loss shares from the stated rule',
      flows: { S: { name: '21 / 22 flow (south)', arr: ['21L', '22R'], dep: ['21R', '22L'] }, N: { name: '3 / 4 flow (north)', arr: ['3R', '4L'], dep: ['3L', '4R'] } }, defaultFlow: 'S', wxFlow: 'N' },
  },
};
const DETAILED_IDS = Object.keys(AIRPORT_PROFILES);

/* Rules that fill in a profile's model part from its FAA runways when it has no hand-made values. Each is a
   transparent default, written once, rather than per-airport numbers:
   - runway-loss share: runways used in more flow roles carry more of the traffic, so closing one costs more.
     weight = 1 + number of (flow, arrival/departure) roles the runway serves; share = weight / sum of weights.
   - default closure runway: the one with the largest share.
   - schematic geometry: the FAA runway-end coordinates, projected (north up) into the surface view's frame.
   - surface items: generic, illustrative locations placed relative to that geometry (no taxiway names). */
const SURFACE_FRAME = { x0: 150, x1: 870, y0: 170, y1: 600 };
function profileGeo(faa) {
  const lat0 = faa.arp[0], k = Math.cos(lat0 * Math.PI / 180), pts = [];
  for (const r of faa.runways) { const c = r[3]; pts.push([c[1] * k, -c[0]], [c[3] * k, -c[2]]); }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const F = SURFACE_FRAME, s = Math.min((F.x1 - F.x0) / (maxX - minX || 1), (F.y1 - F.y0) / (maxY - minY || 1));
  const ox = (F.x0 + F.x1) / 2 - s * (minX + maxX) / 2, oy = (F.y0 + F.y1) / 2 - s * (minY + maxY) / 2;
  const P = (lat, lon) => [Math.round(ox + s * lon * k), Math.round(oy - s * lat)], geo = {};
  for (const r of faa.runways) { const c = r[3]; geo[r[0]] = { a: P(c[0], c[1]), b: P(c[2], c[3]), n: r[0].split('/') }; }
  return geo;
}
function profileSurface(geo) {
  const g = Object.values(geo), cx = g.reduce((s, r) => s + r.a[0] + r.b[0], 0) / (2 * g.length), cy = g.reduce((s, r) => s + r.a[1] + r.b[1], 0) / (2 * g.length);
  const R = v => Math.round(v), first = g[0], mid = [(first.a[0] + first.b[0]) / 2, (first.a[1] + first.b[1]) / 2];
  return {
    twys: [
      { id: 'Main parallel taxiway (illustrative)', s: 'par', pts: [[R(cx - 170), R(cy + 34)], [R(cx), R(cy + 44)], [R(cx + 170), R(cy + 34)]], wd: 0.45, wa: 0.2 },
      { id: 'Runway crossing (illustrative)', s: 'xing', pts: [[R(mid[0] - 30), R(mid[1] - 10)], [R(mid[0] + 30), R(mid[1] + 10)]], wd: 0.45, wa: 0.3 },
      { id: 'Ramp / gates (central)', s: 'ramp', pts: [[R(cx - 60), R(cy - 6)], [R(cx), R(cy)], [R(cx + 60), R(cy - 6)]], wd: 0.15, wa: 0.5 },
      { id: 'Outer taxiway (illustrative)', s: 'out', pts: [[R(cx - 210), R(cy - 90)], [R(cx - 90), R(cy - 110)], [R(cx + 40), R(cy - 96)]], wd: 0.3, wa: 0.1 },
      { id: 'Terminal ramp (illustrative)', s: 'term', pts: [[R(cx + 70), R(cy + 14)], [R(cx + 120), R(cy + 20)]], wd: 0.1, wa: 0.45 },
    ],
    terms: [['G', R(cx - 54), R(cy - 34)], ['G', R(cx - 14), R(cy - 34)], ['G', R(cx + 26), R(cy - 34)]],
  };
}
function profileModel(id) {
  const p = AIRPORT_PROFILES[id], m = p.model, runways = p.faa.runways.map(r => r[0]);
  if (m.rwyLoss) return m; // hand-made (New York): use as is
  const ends = {}; for (const r of runways) for (const e of r.split('/')) ends[e] = r;
  const w = Object.fromEntries(runways.map(r => [r, 1]));
  for (const f of Object.values(m.flows)) for (const e of [...f.arr, ...f.dep]) w[ends[e]]++;
  const tot = Object.values(w).reduce((a, b) => a + b, 0), rwyLoss = Object.fromEntries(runways.map(r => [r, Math.round(100 * w[r] / tot) / 100]));
  const defRunway = runways.reduce((a, b) => rwyLoss[b] > rwyLoss[a] ? b : a);
  const fam = Object.fromEntries(p.faa.runways.map(r => [r[0], 'H' + Math.round(r[4][0] / 10)])); // runways sharing a heading form a family
  const geo = profileGeo(p.faa);
  return { ...m, rwyLoss, defRunway, fam, geo, ...profileSurface(geo), alternates: null, rule: 'runway-loss share = (1 + flow roles) / sum; geometry from FAA runway ends' };
}
/* What a run record or export says about the airport it ran at: profile version, what is FAA data and what is assumed. */
function profileSummary(id) {
  const p = AIRPORT_PROFILES[id]; if (!p) return { id, detailed: false, note: 'network-only airport: one synthetic hourly rate, no detailed profile' };
  const m = profileModel(id);
  return { id, name: p.name, region: p.region, detailed: true, profileVersion: PROFILE_VERSION, tracon: p.tracon, metro: p.metro ? METRO_GROUPS[p.metro].members : [id],
    faa: { source: FAA_RUNWAY_SOURCE.name, url: FAA_RUNWAY_SOURCE.url + id, effective: FAA_RUNWAY_SOURCE.effective, runways: p.faa.runways.map(r => ({ id: r[0], lengthFt: r[1], widthFt: r[2] })) },
    synthetic: { origin: m.origin, flows: m.flows, defaultFlow: m.defaultFlow, weatherFlow: m.wxFlow, runwayLossShare: m.rwyLoss, closureDefault: m.defRunway, alternates: m.alternates || 'nearest network airports', rule: m.rule || null } };
}
/* Checks every profile has what the model needs; a broken profile fails loudly at load instead of producing zeros. */
function validateProfile(id) {
  const p = AIRPORT_PROFILES[id], errs = [];
  if (!p) return [`no profile for ${id}`];
  for (const k of ['name', 'region', 'tracon', 'faa', 'model']) if (!p[k]) errs.push(`${id}: missing ${k}`);
  const rw = (p.faa && p.faa.runways || []).map(r => r[0]);
  if (!rw.length) errs.push(`${id}: no runways`);
  for (const r of p.faa ? p.faa.runways : []) if (!(r[1] > 0) || !Array.isArray(r[3]) || r[3].length !== 4) errs.push(`${id}: runway ${r[0]} incomplete`);
  const m = p.model, ends = new Set(rw.flatMap(r => r.split('/')));
  if (!m || !m.flows || !m.flows[m.defaultFlow] || !m.flows[m.wxFlow]) errs.push(`${id}: flows incomplete`);
  else for (const f of Object.values(m.flows)) for (const e of [...f.arr, ...f.dep]) if (!ends.has(e)) errs.push(`${id}: flow uses unknown runway end ${e}`);
  if (m && m.rwyLoss) for (const r of rw) if (!(m.rwyLoss[r] > 0)) errs.push(`${id}: no runway-loss share for ${r}`);
  return errs;
}
{ const errs = DETAILED_IDS.flatMap(validateProfile); if (errs.length) throw new Error('Airport profiles invalid: ' + errs.join('; ')); }
