// 自己畫的簡化人體圖：每個肌群一組形狀，座標在 100x200 內，右半邊由左半邊鏡射
(() => {
  const F = { // 正面
    neck: ['M46 28 L50 29 L50 31 L45 32.6 Z'],
    traps: ['M44 33 L50 31 L50 38 L36 38 Z'],
    frontdelt: ['M35 39 Q28 40 27 50 Q31 52 35 47 Z'],
    sidedelt: ['M27 42 Q23 46 24 54 L27 52 Q27 45 31 40 Z'],
    upperchest: ['M36 40 L49 40 L49 47 L35 48 Z'],
    chest: ['M35 49 L49 48 L49 61 Q40 64 35 57 Z'],
    biceps: ['M25 55 Q30 52 32 57 L30 72 Q25 73 24 69 Z'],
    forearm: ['M23 75 L30 75 L26 97 L21 96 Z'],
    abs: ['M43 64 L49 63 L49 72 L43 72 Z', 'M43 74 L49 74 L49 82 L43 82 Z', 'M43 84 L49 84 L49 97 Q44 94 43 90 Z'],
    obliques: ['M36 62 L41 65 L41 91 L36 86 Z'],
    abductors: ['M35 91 L40 95 L37 106 L33 104 Z'],
    adductors: ['M44 103 L49 105 L49 126 L46 126 Z'],
    hipflexors: ['M35 96 L45 101 L42 111 L36 105 Z'],
    quads: ['M34 107 Q38 99 43 102 L45 128 L44 143 L37 143 Q32 124 34 107 Z'],
    calves: ['M36 152 Q34 162 38 176 L40 176 L39 152 Z'],
    shin: ['M40.6 150 L44 149 L43.6 177 L41.4 177 Z']
  };
  const B = { // 背面
    neck: ['M46 26 L50 27 L50 30.6 L45 33 Z'],
    traps: ['M43 34 L50 31 L50 58 L45 48 L35 40 Z'],
    sidedelt: ['M28 41 Q23 46 24 54 L27 52 Z'],
    reardelt: ['M34 41 Q28 42 28 52 L36 48 Z'],
    rotator: ['M37 46 L44 50 L44 56 L37 53 Z'],
    midback: ['M45 52 L49 60 L49 70 L40 60 Z'],
    lats: ['M35 53 L39 60 L49 73 L46 84 Q36 76 35 53 Z'],
    lowback: ['M47 85 L49 76 L49 95 L42 93 Z'],
    triceps: ['M24 55 L32 54 L30 72 L24 71 Z'],
    forearm: ['M23 75 L30 75 L26 97 L21 96 Z'],
    abductors: ['M35 90 L40 93 L37 99 L33 102 Z'],
    glutes: ['M39 99 L49 97 L49 114 Q39 118 35 108 Z'],
    hams: ['M35 114 Q41 119 48 116 L45 143 L37 143 Z'],
    calves: ['M36 149 L45 149 Q47 161 42 172 L39 172 Q33 160 36 149 Z']
  };
  const BODY = 'M50 8 Q42 8 42 18 Q42 26 46 29 L45 33 L34 37 Q23 39 22 54 L19 97 L20 106 L25 106 L33 72 L34 88 L31 106 L35 146 L34 160 L38 182 L36 188 L46 188 L46 160 L47 128 L50 108 Z';
  const half = (map, hi, lo) => Object.entries(map).map(([m, ps]) => {
    const c = hi.includes(m) ? 'hi' : lo.includes(m) ? 'lo' : 'no';
    return ps.map(d => `<path class="${c}" data-m="${m}" d="${d}"/>`).join('');
  }).join('');
  const one = (map, hi, lo, dx) => {
    const g = `<path class="body" d="${BODY}"/>${half(map, hi, lo)}`;
    return `<g transform="translate(${dx} 0)">${g}<g transform="translate(100 0) scale(-1 1)">${g}</g></g>`;
  };
  // 部位細分用的放大圖：[哪一面, 裁切範圍, { 細分id: 形狀 }]。沒有形狀的（例如 all、deep）用 ALL 指定要一起亮哪幾塊
  const ZOOM = {
    chest: [['F', '14 27 72 40', { upper: ['M37 40 L49.7 41 L49.7 46.4 L33.9 48.4 Q34.6 43 37 40 Z'], mid: ['M33.8 49 L49.7 47 L49.7 53.6 L33.9 55.4 Q33.3 52 33.8 49 Z'], lower: ['M34 56 L49.7 54.2 L49.7 58 Q46.5 63.6 41 63.2 Q35 62.4 34 56 Z'] }]],
    back: [['B', '8 27 84 72', { lats: B.lats, mid: B.midback, traps: B.traps, low: B.lowback }]],
    shoulder: [['F', '16 27 68 30', { front: F.frontdelt, side: F.sidedelt }], ['B', '16 27 68 30', { side: B.sidedelt, rear: B.reardelt, rotator: B.rotator }]],
    biceps: [['F', '14 40 72 42', { up: ['M25 55 Q30 52 32 57 L31.2 63 L24.6 63 Z'], low: ['M24.5 64 L31 64 L30.2 70 L25.6 72 L24 69 Z'], outer: ['M23.4 66 L25 73 L24.4 83 L21.9 83 Z'] }]],
    triceps: [['B', '14 40 72 42', { long: ['M28.6 54.4 L32 54 L30 72 L27.6 71.6 Z'], outer: ['M24 55 L28 54.5 L27 71.5 L24 71 Z'] }]],
    quads: [['F', '14 92 72 58', { all: F.quads }]],
    hams: [['B', '14 96 72 58', { hip: ['M35 114 Q41 119 48 116 L47 129 L36 129 Z'], knee: ['M36.1 130.2 L46.9 130.2 L45 143 L37 143 Z'] }]],
    glutes: [['B', '14 80 72 44', { gup: ['M39 99 L49 97 L49 104.6 L36.3 105.6 Z'], glow: ['M36 106.4 L49 105.4 L49 114 Q39 118 35 108 Z'], side: B.abductors }]],
    calves: [['F', '14 140 72 42', { front: F.shin }], ['B', '14 140 72 42', { outer: ['M36 149 L45 149 Q46.4 156 45.6 161 L35.2 161 Q34.8 154 36 149 Z'], inner: ['M35.4 162.2 L45.4 162.2 Q44.4 168 42 172 L39 172 Q36.6 168 35.4 162.2 Z'] }]],
    core: [['F', '10 56 80 48', { upper: F.abs.slice(0, 2), lower: F.abs.slice(2), side: F.obliques }]]
  }, OWN = { chest: ['chest', 'upperchest'], back: ['lats', 'midback', 'traps', 'lowback'], shoulder: ['frontdelt', 'sidedelt', 'reardelt', 'rotator'], core: ['abs', 'obliques'], glutes: ['glutes', 'abductors'], calves: ['calves', 'shin'] }, ALL = { biceps: { all: ['up', 'low'] }, core: { deep: ['upper', 'lower', 'side'] }, glutes: { thrust: ['gup', 'glow'], hinge: ['gup', 'glow'], kick: ['gup', 'glow'], squat: ['gup', 'glow'], side: ['side', 'gup'] } }, TAP = { gup: 'side' }; // 點上臀等於選「側臀和上臀」
  window.areaFigure = (part, id) => (ZOOM[part] || []).map(([v, box, map]) => {
    const on = !id || map.all ? Object.keys(map) : ALL[part]?.[id] || [id], g = `<path class="body" d="${BODY}"/>` + Object.entries(v === 'F' ? F : B).filter(([m]) => !(OWN[part] || [part]).includes(m)).map(([, ps]) => ps.map(d => `<path class="ctx" d="${d}"/>`).join('')).join('') + Object.entries(map).map(([k, ps]) => { const to = TAP[k] || k, tap = AREAS[part].list.some(x => x.id === to) ? ` data-area="${to}"` : ''; return ps.map(d => `<path class="${on.includes(k) ? 'hi' : 'no'}"${tap} d="${d}"/>`).join(''); }).join('');
    return `<svg class="figure zoom" viewBox="${box}" aria-hidden="true">${g}<g transform="translate(100 0) scale(-1 1)">${g}</g></svg>`;
  }).join('');
  window.figure = (hi = [], lo = []) =>
    `<svg class="figure" viewBox="14 4 172 190" role="img" aria-label="肌肉圖，左邊正面，右邊背面">${one(F, hi, lo, 0)}${one(B, hi, lo, 100)}</svg>`;
})();
