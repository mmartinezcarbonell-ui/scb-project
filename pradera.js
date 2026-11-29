/**
 * PRADERA VIVA — LA MANCHA
 * Referencia geográfica: Alcázar de San Juan, Ciudad Real (39.3901° N, 3.2089° O)
 * Zona horaria oficial: Europe/Madrid
 */
(() => {
  'use strict';

  // En móviles se usa la imagen fija: no se crea nada de la animación
  if (document.documentElement.classList.contains('pradera-fija')) {
    window.Pradera = { setMode() {} };
    return;
  }

  // =========================================================================
  // 1. COORDENADAS Y UTILIDADES
  // =========================================================================
  const ALCAZAR_COORDS = { lat: 39.3901, lon: -3.2089, timeZone: 'Europe/Madrid' };
  const TAU = Math.PI * 2;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));

  const hexCache = new Map();
  function hexToRgb(hex) {
    let v = hexCache.get(hex);
    if (!v) {
      const num = parseInt(hex.replace('#', ''), 16);
      v = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
      hexCache.set(hex, v);
    }
    return v;
  }
  function rgbToCss(rgb, alpha = 1) {
    const r = Math.round(clamp(rgb[0], 0, 255));
    const g = Math.round(clamp(rgb[1], 0, 255));
    const b = Math.round(clamp(rgb[2], 0, 255));
    return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})` : `rgb(${r}, ${g}, ${b})`;
  }
  const lerpRgb = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  const lerpHex = (h1, h2, t, alpha = 1) => rgbToCss(lerpRgb(hexToRgb(h1), hexToRgb(h2), t), alpha);
  // Para colores ya convertidos a "rgb(...)" por interpolaciones previas
  function parseCssColor(c) {
    if (c[0] === '#') return hexToRgb(c);
    const m = c.match(/[\d.]+/g);
    return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
  }

  // =========================================================================
  // 2. POSICIÓN DEL SOL EN ALCÁZAR DE SAN JUAN
  // =========================================================================
  function getSolarPositionAlcazar(dateObj) {
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;
    const jd = dateObj.getTime() / 86400000 + 2440587.5;
    const d = jd - 2451545.0;

    const g = (357.529 + 0.98560028 * d) % 360;
    const q = (280.459 + 0.98564736 * d) % 360;
    const L = (q + 1.915 * Math.sin(g * rad) + 0.020 * Math.sin(2 * g * rad)) % 360;

    const e = 23.439 - 0.00000036 * d;
    const sinDec = Math.sin(e * rad) * Math.sin(L * rad);
    const dec = Math.asin(sinDec);

    const ra = Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg;
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    const lmst = (gmst * 15 + ALCAZAR_COORDS.lon) % 360;

    let ha = (lmst - ra) % 360;
    if (ha < -180) ha += 360;
    if (ha > 180) ha -= 360;

    const latRad = ALCAZAR_COORDS.lat * rad;
    const haRad = ha * rad;
    const sinAlt = Math.sin(latRad) * sinDec + Math.cos(latRad) * Math.cos(dec) * Math.cos(haRad);
    const elevation = Math.asin(clamp(sinAlt, -1, 1)) * deg;

    const cosAz = (sinDec - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * Math.cos(elevation * rad) || 1e-6);
    let azimuth = Math.acos(clamp(cosAz, -1, 1)) * deg;
    if (Math.sin(haRad) > 0) azimuth = 360 - azimuth;

    return { elevation, azimuth };
  }

  // Formateador creado una sola vez (antes se creaba en cada fotograma)
  const SPAIN_TIME_FMT = new Intl.DateTimeFormat('es-ES', {
    timeZone: ALCAZAR_COORDS.timeZone, hour: '2-digit', minute: '2-digit', hour12: false
  });
  const formatSpainTime = (dateObj) => SPAIN_TIME_FMT.format(dateObj);

  function getDayOfYear(dateObj) {
    const start = Date.UTC(dateObj.getUTCFullYear(), 0, 0);
    return (dateObj.getTime() - start) / 86400000;
  }

  // =========================================================================
  // 3. PERFILES ESTACIONALES DE LA MANCHA
  // Pesos de fauna basados en la fenología real de la zona:
  //  - Petirrojo: invernante (llega en octubre, se va en marzo).
  //  - Libélulas: de finales de primavera a principios de otoño.
  //  - Luciérnagas (Lampyris): sobre todo de mayo a julio; ninguna en invierno.
  //  - Abejas: activas en días templados de otoño, no en invierno.
  //  - Mariposas invernantes (almirante, limonera) vuelan en días soleados de invierno.
  // =========================================================================
  // Verdes de hierba nueva (otoñada) que se mezclan con la paja seca
  const FRESH_PALETTES = [
    ['#4f7d3a', '#77a84c'],
    ['#477a35', '#74ad48'],
    ['#3f7230', '#78b24a'],
    ['#2f5f26', '#68a03e']
  ];

  const SEASON_PROFILES = {
    spring: {
      key: 'spring', name: 'Primavera',
      badgeBg: 'rgba(52, 211, 153, 0.22)', badgeText: '#a7f3d0',
      grassPalettes: [
        ['#2c5e3b', '#448252', '#6cb868'],
        ['#235431', '#3b7d45', '#6ec45e'],
        ['#1e4d2b', '#36783d', '#7bc950'],
        ['#14381e', '#285e2c', '#6ab844']
      ],
      hillFar: '#6f9a80', hillMid: '#4a7d5c',
      grassHeightScale: 1.0, spikeDensity: 0.45, flowerDensity: 1.0,
      // Amapolas, margaritas, jaramago amarillo y viborera
      flowerPalette: ['#dc2626', '#ef4444', '#ffffff', '#facc15', '#8b5cf6'],
      windBase: 0.65,
      freshRatio: 0,
      fieldColors: { cereal: '#6aa04a', vine: '#8a7658', fallow: '#9a8a5c', saffron: '#8a6f50' },
      vineLeafColors: ['#86b85a', '#9ccc6a', '#74a84a'], vineLeafScale: 0.7, saffronDotAlpha: 0,
      thistleColor: '#7c9a5a', thistleBloom: 0, thistleTuft: 0, thistleScale: 0.65,
      romeroBloom: 0.5, shrubColor: '#5a6e52',
      treeLeafColor: '#86b35c', treeLeafAlpha: 1, almondBloom: 0.1,
      lagoonLevel: 1, saltRim: 0,
      faunaWeights: { butterflies: 1.0, bees: 1.0, dragonflies: 0.25, ladybugs: 0.6, robins: 0.0, hoverflies: 0.5, fireflies: 0.55, moths: 0.4, flamingos: 1.0, cranes: 0.0, lapwings: 0.0, finches: 0.35 },
      butterflySpecies: ['macaon', 'azul', 'limonera', 'pintada'],
      faunaLabel: 'Mariposas, abejas y flamencos en la laguna',
      nightFaunaLabel: 'Primeras luciérnagas y polillas',
      particleType: 'pollen', particleColor: [255, 252, 220], frostAlpha: 0.0
    },
    summer: {
      key: 'summer', name: 'Verano',
      badgeBg: 'rgba(251, 191, 36, 0.22)', badgeText: '#fde68a',
      // Hierba agostada: tonos pajizos típicos del verano manchego
      grassPalettes: [
        ['#6b5d34', '#9a8545', '#d6bd72'],
        ['#5e5230', '#8e7a3f', '#dcc27a'],
        ['#54492a', '#857238', '#e0c57c'],
        ['#3f3720', '#6e5e2e', '#c9ad66']
      ],
      hillFar: '#ab9670', hillMid: '#8a7750',
      grassHeightScale: 0.85, spikeDensity: 1.0, flowerDensity: 0.25,
      flowerPalette: ['#a855f7', '#c084fc', '#f8fafc', '#eab308'],
      windBase: 0.35,
      freshRatio: 0.06,
      // Rastrojo dorado y viñas en pleno verdor
      fieldColors: { cereal: '#d9ba66', vine: '#a08662', fallow: '#b9a074', saffron: '#a88a66' },
      vineLeafColors: ['#5e8f3a', '#4f7f32', '#6a9a42'], vineLeafScale: 1, saffronDotAlpha: 0,
      thistleColor: '#6f7d4a', thistleBloom: 1, thistleTuft: 0, thistleScale: 1,
      romeroBloom: 0, shrubColor: '#5f6b4c',
      treeLeafColor: '#6c9447', treeLeafAlpha: 1, almondBloom: 0,
      lagoonLevel: 0.55, saltRim: 0.8,
      faunaWeights: { butterflies: 0.6, bees: 0.6, dragonflies: 1.0, ladybugs: 0.15, robins: 0.0, hoverflies: 0.4, fireflies: 1.0, moths: 0.6, flamingos: 0.7, cranes: 0.0, lapwings: 0.0, finches: 0.35 },
      butterflySpecies: ['blanquita', 'macaon', 'pintada'],
      faunaLabel: 'Libélulas, mariposas y abejas',
      nightFaunaLabel: 'Luciérnagas y polillas estivales',
      particleType: 'pollen', particleColor: [255, 228, 150], frostAlpha: 0.0
    },
    autumn: {
      key: 'autumn', name: 'Otoño',
      badgeBg: 'rgba(249, 115, 22, 0.24)', badgeText: '#fed7aa',
      grassPalettes: [
        ['#54503a', '#7a6a42', '#b08a4a'],
        ['#4c4a32', '#78653a', '#bc8a42'],
        ['#44432c', '#6f5e34', '#c48c40'],
        ['#33331f', '#5a4c28', '#a07a40']
      ],
      hillFar: '#8f8668', hillMid: '#727048',
      grassHeightScale: 0.8, spikeDensity: 0.35, flowerDensity: 0.25,
      // Flor del azafrán, emblema otoñal de La Mancha
      flowerPalette: ['#a78bfa', '#8b5cf6', '#c4b5fd'],
      windBase: 0.85,
      freshRatio: 0.6,
      // Tierra arada, viñas rojas y doradas, otoñada verde y campos de azafrán en flor
      fieldColors: { cereal: '#8c6c4e', vine: '#86684a', fallow: '#8c9a5a', saffron: '#7a5cae' },
      vineLeafColors: ['#c2410c', '#ea8a1c', '#d4a72c'], vineLeafScale: 1, saffronDotAlpha: 1,
      thistleColor: '#a8895a', thistleBloom: 0, thistleTuft: 0.8, thistleScale: 1,
      romeroBloom: 0.45, shrubColor: '#566a50',
      treeLeafColor: '#c9a23e', treeLeafAlpha: 0.85, almondBloom: 0,
      lagoonLevel: 0.75, saltRim: 0.25,
      faunaWeights: { butterflies: 0.5, bees: 0.35, dragonflies: 0.3, ladybugs: 0.7, robins: 0.55, hoverflies: 0.5, fireflies: 0.0, moths: 0.8, flamingos: 0.85, cranes: 1.0, lapwings: 0.3, finches: 1.0 },
      butterflySpecies: ['almirante', 'pintada', 'blanquita'],
      faunaLabel: 'Grullas, jilgueros y almirante rojo',
      nightFaunaLabel: 'Polillas nocturnas',
      particleType: 'leaves', particleColor: [194, 112, 48], frostAlpha: 0.0
    },
    winter: {
      key: 'winter', name: 'Invierno',
      badgeBg: 'rgba(125, 211, 252, 0.20)', badgeText: '#bae6fd',
      // Verde del cereal recién nacido, con puntas escarchadas
      grassPalettes: [
        ['#3d6640', '#55864f', '#9cc48a'],
        ['#365f39', '#4f8448', '#98c682'],
        ['#2e5532', '#477c40', '#92c47a'],
        ['#22452a', '#3b6e38', '#88bc70']
      ],
      hillFar: '#85a08a', hillMid: '#64905e',
      grassHeightScale: 0.6, spikeDensity: 0.05, flowerDensity: 0.03,
      flowerPalette: ['#f8fafc', '#e2e8f0'],
      windBase: 0.55,
      freshRatio: 0,
      fieldColors: { cereal: '#5a9a44', vine: '#7a5e48', fallow: '#7f9460', saffron: '#7a624a' },
      vineLeafColors: ['#5a4636', '#5a4636', '#5a4636'], vineLeafScale: 0.45, saffronDotAlpha: 0,
      thistleColor: '#94826a', thistleBloom: 0, thistleTuft: 0.6, thistleScale: 0.9,
      romeroBloom: 1, shrubColor: '#55694f',
      treeLeafColor: '#7a6a50', treeLeafAlpha: 0, almondBloom: 0.9,
      lagoonLevel: 1, saltRim: 0,
      faunaWeights: { butterflies: 0.12, bees: 0.0, dragonflies: 0.0, ladybugs: 0.0, robins: 1.0, hoverflies: 0.7, fireflies: 0.0, moths: 0.2, flamingos: 0.7, cranes: 0.7, lapwings: 1.0, finches: 0.9 },
      butterflySpecies: ['almirante', 'limonera'],
      faunaLabel: 'Jilgueros, petirrojos y avefrías',
      nightFaunaLabel: 'Alguna polilla invernal',
      particleType: 'mist', particleColor: [225, 238, 246], frostAlpha: 0.10
    }
  };

  // Equinoccios y solsticios aproximados (hemisferio norte)
  const SEASON_BOUNDARIES = [
    { day: 79, from: 'winter', to: 'spring' },
    { day: 172, from: 'spring', to: 'summer' },
    { day: 266, from: 'summer', to: 'autumn' },
    { day: 355, from: 'autumn', to: 'winter' }
  ];

  function computeAutoSeasonBlend(dateObj) {
    const doy = getDayOfYear(dateObj);
    const halfWindow = 12;
    for (const b of SEASON_BOUNDARIES) {
      const delta = doy - b.day;
      if (Math.abs(delta) <= halfWindow) {
        const t = smoothstep(-halfWindow, halfWindow, delta);
        return { from: b.from, to: b.to, t };
      }
    }
    if (doy < 79 || doy > 355) return { from: 'winter', to: 'winter', t: 0 };
    if (doy < 172) return { from: 'spring', to: 'spring', t: 0 };
    if (doy < 266) return { from: 'summer', to: 'summer', t: 0 };
    return { from: 'autumn', to: 'autumn', t: 0 };
  }

  function interpolateSeasonProfiles(keyA, keyB, t) {
    const a = SEASON_PROFILES[keyA];
    const b = SEASON_PROFILES[keyB];
    const pick = (k) => (t < 0.5 ? a[k] : b[k]);

    const grassPalettes = a.grassPalettes.map((layerA, l) =>
      layerA.map((hexA, c) => lerpHex(hexA, b.grassPalettes[l][c], t))
    );
    const faunaWeights = {};
    for (const k of Object.keys(a.faunaWeights)) faunaWeights[k] = lerp(a.faunaWeights[k], b.faunaWeights[k], t);

    return {
      primaryKey: pick('key'),
      name: pick('name'),
      badgeBg: pick('badgeBg'),
      badgeText: pick('badgeText'),
      grassPalettes,
      hillFar: lerpHex(a.hillFar, b.hillFar, t),
      hillMid: lerpHex(a.hillMid, b.hillMid, t),
      grassHeightScale: lerp(a.grassHeightScale, b.grassHeightScale, t),
      spikeDensity: lerp(a.spikeDensity, b.spikeDensity, t),
      flowerDensity: lerp(a.flowerDensity, b.flowerDensity, t),
      flowerPalette: pick('flowerPalette'),
      windBase: lerp(a.windBase, b.windBase, t),
      faunaWeights,
      butterflySpecies: pick('butterflySpecies'),
      faunaLabel: pick('faunaLabel'),
      nightFaunaLabel: pick('nightFaunaLabel'),
      particleType: pick('particleType'),
      particleColor: lerpRgb(a.particleColor, b.particleColor, t),
      frostAlpha: lerp(a.frostAlpha, b.frostAlpha, t),
      freshRatio: lerp(a.freshRatio, b.freshRatio, t),
      fieldColors: Object.fromEntries(Object.keys(a.fieldColors).map(k => [k, lerpHex(a.fieldColors[k], b.fieldColors[k], t)])),
      vineLeafColors: a.vineLeafColors.map((c, i) => lerpHex(c, b.vineLeafColors[i], t)),
      vineLeafScale: lerp(a.vineLeafScale, b.vineLeafScale, t),
      saffronDotAlpha: lerp(a.saffronDotAlpha, b.saffronDotAlpha, t),
      thistleColor: lerpHex(a.thistleColor, b.thistleColor, t),
      thistleBloom: lerp(a.thistleBloom, b.thistleBloom, t),
      thistleTuft: lerp(a.thistleTuft, b.thistleTuft, t),
      thistleScale: lerp(a.thistleScale, b.thistleScale, t),
      romeroBloom: lerp(a.romeroBloom, b.romeroBloom, t),
      shrubColor: lerpHex(a.shrubColor, b.shrubColor, t),
      treeLeafColor: lerpHex(a.treeLeafColor, b.treeLeafColor, t),
      treeLeafAlpha: lerp(a.treeLeafAlpha, b.treeLeafAlpha, t),
      almondBloom: lerp(a.almondBloom, b.almondBloom, t),
      lagoonLevel: lerp(a.lagoonLevel, b.lagoonLevel, t),
      saltRim: lerp(a.saltRim, b.saltRim, t)
    };
  }

  // =========================================================================
  // 4. CIELO SEGÚN LA ELEVACIÓN SOLAR
  // =========================================================================
  const SKY_STATES = {
    night: {
      stops: ['#060b19', '#0f1c36', '#1b2f4f', '#243b55'],
      sunCore: 'rgba(226, 232, 240, 0.85)', sunHalo: 'rgba(148, 163, 184, 0.16)',
      rayAlpha: 0.0, hazeColor: [20, 34, 58], hazeAlpha: 0.35, lightFactor: 0.24, starAlpha: 0.85
    },
    golden: {
      stops: ['#243354', '#8c5362', '#e6915c', '#fde096'],
      sunCore: 'rgba(255, 238, 185, 0.98)', sunHalo: 'rgba(255, 170, 85, 0.46)',
      rayAlpha: 0.09, hazeColor: [255, 206, 145], hazeAlpha: 0.30, lightFactor: 0.78, starAlpha: 0.05
    },
    day: {
      stops: ['#1e64b8', '#5ea5e6', '#bde0fa', '#eaf5fc'],
      sunCore: 'rgba(255, 255, 242, 0.98)', sunHalo: 'rgba(255, 248, 205, 0.32)',
      rayAlpha: 0.055, hazeColor: [216, 236, 248], hazeAlpha: 0.24, lightFactor: 1.0, starAlpha: 0.0
    }
  };

  function computeSkyFromElevation(elevationDeg) {
    const N = SKY_STATES.night, G = SKY_STATES.golden, D = SKY_STATES.day;
    if (elevationDeg <= -5) return { ...N, phaseName: 'Noche', nightFactor: 1 };
    if (elevationDeg < 3) {
      const t = smoothstep(-5, 3, elevationDeg);
      return {
        stops: N.stops.map((c, i) => lerpHex(c, G.stops[i], t)),
        sunCore: t < 0.5 ? N.sunCore : G.sunCore,
        sunHalo: G.sunHalo,
        rayAlpha: lerp(0, G.rayAlpha, t),
        hazeColor: lerpRgb(N.hazeColor, G.hazeColor, t),
        hazeAlpha: lerp(N.hazeAlpha, G.hazeAlpha, t),
        lightFactor: lerp(N.lightFactor, G.lightFactor, t),
        starAlpha: lerp(N.starAlpha, 0, t),
        phaseName: 'Crepúsculo',
        nightFactor: 1 - t
      };
    }
    if (elevationDeg < 16) {
      const t = smoothstep(3, 16, elevationDeg);
      return {
        stops: G.stops.map((c, i) => lerpHex(c, D.stops[i], t)),
        sunCore: G.sunCore,
        sunHalo: t < 0.5 ? G.sunHalo : D.sunHalo,
        rayAlpha: lerp(G.rayAlpha, D.rayAlpha, t),
        hazeColor: lerpRgb(G.hazeColor, D.hazeColor, t),
        hazeAlpha: lerp(G.hazeAlpha, D.hazeAlpha, t),
        lightFactor: lerp(G.lightFactor, D.lightFactor, t),
        starAlpha: 0,
        phaseName: t < 0.55 ? 'Hora dorada' : 'Día',
        nightFactor: 0
      };
    }
    return { ...D, phaseName: 'Día', nightFactor: 0 };
  }

  // =========================================================================
  // 5. CATÁLOGO DE ESPECIES PRESENTES EN LA MANCHA
  // =========================================================================
  const BUTTERFLY_CATALOG = {
    macaon:    { name: 'Macaón', baseColor: '#facc15', midColor: '#fde047', tipColor: '#1c1917', veinColor: '#1c1917', spotColor: '#38bdf8', scale: 1.12, glideBias: 0.3 },
    azul:      { name: 'Ícaro (azul común)', baseColor: '#3b82f6', midColor: '#60a5fa', veinColor: '#1e3a8a', spotColor: '#ffffff', scale: 0.78, glideBias: 0.1 },
    limonera:  { name: 'Limonera', baseColor: '#fde047', midColor: '#fef08a', veinColor: '#a16207', spotColor: '#f97316', scale: 0.96, glideBias: 0.25 },
    pintada:   { name: 'Vanesa de los cardos', baseColor: '#f59e0b', midColor: '#fdba74', tipColor: '#1c1917', veinColor: '#431407', spotColor: '#ffffff', scale: 1.0, glideBias: 0.45 },
    blanquita: { name: 'Blanquita de la col', baseColor: '#f8fafc', midColor: '#f1f5f9', tipColor: '#475569', veinColor: '#94a3b8', spotColor: '#1e293b', scale: 0.9, glideBias: 0.15 },
    almirante: { name: 'Almirante rojo', baseColor: '#1c1917', midColor: '#27272a', veinColor: '#3f3f46', spotColor: '#ffffff', bandColor: '#dc2626', scale: 1.06, glideBias: 0.55 }
  };

  const DRAGONFLY_VARIANTS = [
    { name: 'Emperador (Anax imperator)', thorax: '#16a34a', abdomen: '#2563eb', eye: '#15803d', scale: 1.05, abdomenWidth: 1.5 },
    { name: 'Flecha roja (Crocothemis erythraea)', thorax: '#b91c1c', abdomen: '#ef4444', eye: '#7f1d1d', scale: 0.86, abdomenWidth: 2.2 }
  ];

  // Alas de mariposa precalculadas
  const FOREWING = new Path2D('M0 -1 C13 -17 23 -10 17 1 C10 4 3 2 0 0 Z');
  const HINDWING = new Path2D('M0 0 C14 1 16 13 5 14 C1 12 0 6 0 0 Z');

  // Sprite de luciérnaga (evita crear un degradado por insecto y fotograma)
  const fireflySprite = document.createElement('canvas');
  (() => {
    fireflySprite.width = fireflySprite.height = 48;
    const c = fireflySprite.getContext('2d');
    const g = c.createRadialGradient(24, 24, 0.8, 24, 24, 24);
    g.addColorStop(0, 'rgba(254, 249, 195, 1)');
    g.addColorStop(0.4, 'rgba(190, 242, 100, 0.55)');
    g.addColorStop(1, 'rgba(190, 242, 100, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 48, 48);
  })();

  const canvas = document.getElementById('meadow-canvas');
  let ctx = canvas.getContext('2d', { alpha: false });
  const mainCtx = ctx;
  const hillCache = { far: document.createElement('canvas'), mid: document.createElement('canvas'), key: '' };

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    timeMode: 'realtime',
    simMinutesOffset: 0,
    seasonSelection: 'auto',
    manualTransition: { active: false, from: 'autumn', to: 'autumn', progress: 1 },
    currentSeason: interpolateSeasonProfiles('autumn', 'autumn', 0),
    solar: { elevation: 25, azimuth: 160 },
    sky: computeSkyFromElevation(25),
    effectiveDate: new Date(),
    windMultiplier: 1.0,
    effectiveWind: 0.65,
    attractEnabled: true,
    mode: 'full',        // 'full' portada · 'calm' detrás de los menús · 'off' dentro de una unidad
    time: 0,
    lastTimestamp: 0,
    lastTelemetryUpdate: -10,
    millAngle: 0,
    pointer: {
      isPressed: false, lastActiveTime: -100,
      x: window.innerWidth * 0.5, y: window.innerHeight * 0.45,
      vx: 0, vy: 0, breezeEnergy: 0
    },
    stars: [], clouds: [], grassLayers: [[], [], [], []], flowers: [], windmills: [],
    thistles: [], shrubs: [], almonds: [], farFields: [], midFields: [], farEncinas: [], midEncinas: [],
    glints: [], flamingos: [], flock: null, flockTimer: 5, finchFlock: null, almondBloom: 0, meadowScale: 1,
    butterflies: [], bees: [], dragonflies: [], ladybugs: [], robins: [],
    hoverflies: [], fireflies: [], moths: [], particles: []
  };

  // =========================================================================
  // 6. GENERACIÓN DEL ESCENARIO (estrellas, nubes, pradera, flores, molinos)
  // =========================================================================
  const LAYER_FLOORS = [0.70, 0.79, 0.89, 0.99];

  // Colinas (puntos de control relativos a ancho y alto)
  const HILLS = {
    far: [[0, 0.63], [0.30, 0.57], [0.60, 0.66], [1, 0.60]],
    mid: [[0, 0.685], [0.36, 0.71], [0.62, 0.60], [1, 0.655]]
  };

  function hillPoint(key, t) {
    const P = HILLS[key], w = state.width, h = state.height, u = 1 - t;
    const b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
    return {
      x: (b0 * P[0][0] + b1 * P[1][0] + b2 * P[2][0] + b3 * P[3][0]) * w,
      y: (b0 * P[0][1] + b1 * P[1][1] + b2 * P[2][1] + b3 * P[3][1]) * h
    };
  }

  // Altura de una colina en una x dada (búsqueda binaria sobre la curva)
  function hillYAtX(key, x) {
    let lo = 0, hi = 1;
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2;
      if (hillPoint(key, mid).x < x) lo = mid; else hi = mid;
    }
    return hillPoint(key, (lo + hi) / 2).y;
  }

  function buildHillPath(key) {
    const P = HILLS[key], w = state.width, h = state.height;
    const p = new Path2D();
    p.moveTo(0, h);
    p.lineTo(P[0][0] * w, P[0][1] * h);
    p.bezierCurveTo(P[1][0] * w, P[1][1] * h, P[2][0] * w, P[2][1] * h, P[3][0] * w, P[3][1] * h);
    p.lineTo(w, h);
    p.closePath();
    return p;
  }

  function initStars() {
    const count = Math.round(clamp((state.width * state.height) / 6000, 60, 220));
    state.stars = Array.from({ length: count }, () => ({
      x: rand(0, state.width),
      y: rand(0, state.height * 0.58),
      r: Math.random() < 0.08 ? rand(1.2, 1.7) : rand(0.4, 1.1),
      phase: rand(0, TAU)
    }));
  }

  function initClouds() {
    const count = state.width < 640 ? 4 : 7;
    state.clouds = Array.from({ length: count }, () => {
      const puffCount = randInt(5, 8);
      const puffs = Array.from({ length: puffCount }, (_, i) => {
        const t = puffCount > 1 ? i / (puffCount - 1) : 0.5;
        const r = rand(22, 42) * (1 - Math.abs(t - 0.5) * 0.9);
        return { dx: lerp(-85, 85, t) + rand(-10, 10), dy: rand(-14, 6) - r * 0.25, r };
      });
      return {
        x: rand(-150, state.width),
        y: rand(state.height * 0.06, state.height * 0.32),
        scale: rand(0.6, 1.3) * (state.width < 640 ? 0.75 : 1),
        speed: rand(5, 14),
        puffs
      };
    });
  }

  // ---- Mosaico de cultivos manchegos (cereal, viña, barbecho, azafrán) ----
  function inQuad(pts, x, y) {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % 4];
      const c = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
      if (c !== 0) {
        const s = c > 0 ? 1 : -1;
        if (sign === 0) sign = s;
        else if (s !== sign) return false;
      }
    }
    return true;
  }

  const FIELD_TYPES = ['cereal', 'cereal', 'vine', 'vine', 'fallow', 'saffron'];

  function makeFields(yTop, ySplit, yBot, dotStep) {
    const w = state.width, h = state.height;
    const bounds = [];
    let x = -w * 0.04;
    while (x < w * 1.04) {
      bounds.push({ top: x, bot: x + rand(-0.05, 0.05) * w });
      x += rand(0.08, 0.17) * w;
    }
    bounds.push({ top: x, bot: x });
    const xAt = (b, y) => lerp(b.top, b.bot, (y - yTop) / (yBot - yTop));

    const cells = [];
    for (let i = 0; i < bounds.length - 1; i++) {
      const split = ySplit + rand(-0.012, 0.012) * h;
      for (const [ya, yb] of [[yTop, split], [split, yBot]]) {
        const pts = [
          [xAt(bounds[i], ya), ya], [xAt(bounds[i + 1], ya), ya],
          [xAt(bounds[i + 1], yb), yb], [xAt(bounds[i], yb), yb]
        ];
        const type = FIELD_TYPES[randInt(0, FIELD_TYPES.length - 1)];
        const path = new Path2D();
        path.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < 4; k++) path.lineTo(pts[k][0], pts[k][1]);
        path.closePath();

        // Hileras de cepas o flores de azafrán
        const dots = [];
        if (type === 'vine' || type === 'saffron') {
          const rowStep = type === 'vine' ? dotStep : dotStep * 1.4;
          const colStep = type === 'vine' ? dotStep * 1.15 : dotStep * 1.8;
          const minX = Math.min(pts[0][0], pts[3][0]);
          const maxX = Math.max(pts[1][0], pts[2][0]);
          for (let yy = ya + rowStep * 0.5; yy < yb; yy += rowStep) {
            for (let xx = minX + rand(0, colStep); xx < maxX; xx += colStep) {
              const px = xx + (type === 'saffron' ? rand(-0.5, 0.5) * colStep : 0);
              if (inQuad(pts, px, yy)) dots.push({ x: px, y: yy, c: randInt(0, 2) });
            }
          }
        }
        cells.push({ type, path, dots });
      }
    }
    return cells;
  }

  // ---- Encina: copa redondeada, siempre verde ----
  function makeEncina(x, y, size) {
    return {
      x, y, size,
      puffs: Array.from({ length: randInt(5, 7) }, () => ({
        dx: rand(-0.55, 0.55) * size, dy: -size * rand(0.6, 0.95), r: size * rand(0.3, 0.42)
      }))
    };
  }

  // ---- Almendro: ramaje fractal con copa estacional y floración ----
  function makeAlmond(x, baseY, H) {
    const segs = [], tips = [];
    const grow = (x1, y1, ang, len, depth, wd) => {
      const x2 = x1 + Math.cos(ang) * len, y2 = y1 + Math.sin(ang) * len;
      segs.push({ x1, y1, x2, y2, w: wd });
      if (depth >= 3) { tips.push({ x: x2, y: y2 }); return; }
      const n = depth === 0 ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const spread = (k - (n - 1) / 2) * (depth === 0 ? 0.62 : 0.5);
        grow(x2, y2, ang + spread + rand(-0.18, 0.18), len * rand(0.62, 0.78), depth + 1, wd * 0.62);
      }
      if (depth >= 1) tips.push({ x: x2, y: y2 });
    };
    grow(x, baseY, -Math.PI / 2 + rand(-0.08, 0.08), H * 0.36, 0, H * 0.07);
    const puffs = tips.map(t => ({ x: t.x + rand(-3, 3), y: t.y + rand(-3, 3), r: H * rand(0.075, 0.11) }));
    const dots = [];
    for (const p of puffs) {
      for (let k = 0; k < 3; k++) {
        const a = rand(0, TAU), d = rand(0, 0.8) * p.r;
        dots.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
      }
    }
    return { x, baseY, H, segs, puffs, dots, phase: rand(0, TAU) };
  }

  function initMeadow() {
    const w = state.width;
    const h = state.height;
    const s = clamp(h / 800, 0.7, 1.4);
    state.meadowScale = s;
    const isMobile = w < 640;

    const cfg = [
      { spacing: 4.5, hMin: 14, hMax: 26, wMin: 1.6, wMax: 2.4, flex: 0.75 },
      { spacing: 5.5, hMin: 24, hMax: 44, wMin: 2.4, wMax: 3.4, flex: 0.85 },
      { spacing: 6.5, hMin: 40, hMax: 72, wMin: 3.2, wMax: 4.6, flex: 0.95 },
      { spacing: 8.5, hMin: 70, hMax: 130, wMin: 5.0, wMax: 7.5, flex: 1.1 }
    ];

    state.grassLayers = cfg.map((c, l) => {
      const count = Math.ceil((w + 40) / c.spacing);
      const floorY = h * LAYER_FLOORS[l];
      const blades = [];
      for (let i = 0; i < count; i++) {
        const baseHeight = rand(c.hMin, c.hMax) * s;
        const tone = Math.random();
        blades.push({
          x: -20 + i * c.spacing + rand(-c.spacing * 0.45, c.spacing * 0.45),
          baseY: l === 3 ? floorY + rand(-h * 0.012, h * 0.01) : floorY + rand(-h * 0.006, h * 0.03),
          baseHeight,
          height: baseHeight,
          width: rand(c.wMin, c.wMax) * s,
          lean: rand(-0.12, 0.12),
          flexibility: rand(0.75, 1.2) * c.flex,
          phase: rand(0, TAU),
          curveBias: rand(-0.15, 0.15),
          toneIndex: tone < 0.18 ? 0 : (tone < 0.7 ? 1 : 2),
          spikeThreshold: Math.random(),
          freshSeed: Math.random(),
          tipX: 0,
          tipY: 0
        });
      }
      blades.sort((a, b) => a.baseY - b.baseY);
      for (const b of blades) { b.tipX = b.x; b.tipY = b.baseY - b.height; }
      return blades;
    });

    // Flores sobre las capas 1, 2 y 3
    const flowerCounts = isMobile ? [12, 16, 8] : [22, 30, 14];
    const flowerRadius = [2.4, 3.4, 5.0];
    state.flowers = [];
    for (let k = 0; k < 3; k++) {
      const layerIdx = k + 1;
      const blades = state.grassLayers[layerIdx];
      for (let i = 0; i < flowerCounts[k]; i++) {
        const blade = blades[Math.floor(Math.random() * blades.length)];
        if (!blade || blade.isFlower) continue;
        blade.isFlower = true;
        state.flowers.push({
          blade,
          layerIdx,
          flowerThreshold: Math.random(),
          baseRadius: flowerRadius[k] * s * rand(0.85, 1.2),
          isDandelion: Math.random() < 0.12,
          colorIndex: randInt(0, 9),
          petalCount: Math.random() < 0.5 ? 5 : 6,
          occupiedBy: null
        });
      }
    }

    // Cardos en la capa 2 (posadero de los jilgueros)
    state.thistles = [];
    const thistleCount = isMobile ? 8 : 16;
    const l2 = state.grassLayers[2];
    for (let i = 0; i < thistleCount * 4 && state.thistles.length < thistleCount; i++) {
      const b = l2[Math.floor(Math.random() * l2.length)];
      if (!b || b.isFlower || b.isThistle) continue;
      b.isThistle = true;
      b.baseHeight *= 1.15;
      b.height = b.baseHeight;
      state.thistles.push(b);
    }

    // Puntos donde brilla la escarcha al sol
    state.glints = Array.from({ length: isMobile ? 30 : 60 }, () => {
      const layer = state.grassLayers[Math.random() < 0.5 ? 2 : 3];
      return { blade: layer[Math.floor(Math.random() * layer.length)], phase: rand(0, TAU), speed: rand(1.5, 3.5) };
    });

    // Matas de romero (capas 1 y 2)
    state.shrubs = [];
    const shrubCfg = [{ layer: 1, count: isMobile ? 3 : 6, R: 11 }, { layer: 2, count: isMobile ? 3 : 5, R: 18 }];
    for (const c of shrubCfg) {
      for (let i = 0; i < c.count; i++) {
        const R = c.R * s * rand(0.8, 1.2);
        const puffs = Array.from({ length: randInt(6, 9) }, () => ({
          dx: rand(-1, 1) * R, dy: -rand(0.15, 0.95) * R * 0.9, r: R * rand(0.35, 0.55)
        }));
        const flowers = Array.from({ length: 26 }, () => {
          const p = puffs[randInt(0, puffs.length - 1)];
          const a = rand(0, TAU), d = rand(0, 0.85) * p.r;
          return { x: p.dx + Math.cos(a) * d, y: p.dy + Math.sin(a) * d };
        });
        state.shrubs.push({
          layer: c.layer, x: rand(0.03, 0.97) * w,
          baseY: h * LAYER_FLOORS[c.layer] + rand(0, h * 0.012),
          puffs, flowers, phase: rand(0, TAU)
        });
      }
    }

    // Colinas, cultivos y arbolado
    state.farHillPath = buildHillPath('far');
    state.midHillPath = buildHillPath('mid');
    state.farFields = makeFields(h * 0.555, h * 0.615, h * 0.70, 3.0 * s);
    state.midFields = makeFields(h * 0.595, h * 0.665, h * 0.72, 4.4 * s);
    state.farEncinas = [0.47, 0.66, 0.86].map(f => makeEncina(f * w, hillYAtX('far', f * w) + 2, clamp(h * 0.014, 6, 12)));
    state.midEncinas = [0.30, 0.44, 0.97].map(f => makeEncina(f * w, hillYAtX('mid', f * w) + 3, clamp(h * 0.024, 10, 20)));

    const H = clamp(h * 0.14, 60, 125);
    state.almonds = [0.08, 0.93].map(f => makeAlmond(f * w + rand(-8, 8), h * 0.80, H * rand(0.9, 1.05)));

    // Laguna (guiño a las lagunas de Alcázar de San Juan)
    const rx = Math.max(w * 0.15, 62), ry = Math.max(h * 0.017, 9);
    state.lagoon = {
      cx: w * (isMobile ? 0.70 : 0.76), cy: h * 0.676, rx, ry, rx2: rx, ry2: ry,
      shimmer: Array.from({ length: 6 }, (_, k) => ({ fy: -0.55 + k * 0.22, len: rand(0.15, 0.35), phase: rand(0, TAU) }))
    };

    // 4 molinos, separados según el ancho de pantalla para que las aspas no se crucen
    const millSize = clamp(h * 0.046, 22, 42);
    const millGap = Math.max(millSize * 2.3, w * 0.1);
    const firstX = Math.max(millSize * 1.4, w * 0.06);
    state.windmills = [0, 1, 2, 3].map((i) => {
      const x = firstX + i * millGap;
      return { x, y: hillYAtX('far', x) + 1, size: millSize * (1 - i * 0.04), offset: i * 0.7 };
    });
  }

  // =========================================================================
  // 7. FAUNA
  // =========================================================================
  function pickSeasonalButterflyKey(speciesKeys) {
    const key = speciesKeys[Math.floor(Math.random() * speciesKeys.length)];
    return BUTTERFLY_CATALOG[key] ? key : 'pintada';
  }

  function initSeasonalFauna() {
    state.follower = null;
    const isMobile = state.width < 640;
    const W = state.width, H = state.height;

    const bCount = isMobile ? 8 : 11;
    state.butterflies = Array.from({ length: bCount }, (_, index) => {
      const speciesKey = pickSeasonalButterflyKey(state.currentSeason.butterflySpecies);
      const species = BUTTERFLY_CATALOG[speciesKey];
      const angle = (index / bCount) * TAU;
      return {
        id: index,
        x: W * 0.5 + Math.cos(angle) * rand(40, W * 0.35),
        y: H * 0.48 + Math.sin(angle) * rand(30, H * 0.22),
        vx: rand(-20, 20), vy: rand(-15, 15),
        targetX: rand(0.15, 0.85) * W, targetY: rand(0.32, 0.78) * H,
        speciesKey, species,
        wingPhase: rand(0, TAU), flapSpeed: rand(11.5, 15.5),
        gliding: false, glideTimer: rand(1, 3),
        baseScale: isMobile ? 0.84 : 1.02,
        heading: 0,
        orbitAngle: angle, orbitRadius: rand(26, isMobile ? 76 : 110),
        orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * rand(1.4, 2.4),
        wanderTimer: rand(1.2, 3.8),
        state: 'flying', perchTimer: 0, targetFlower: null,
        activeOpacity: 0
      };
    });

    const beeCount = isMobile ? 7 : 11;
    state.bees = Array.from({ length: beeCount }, (_, i) => ({
      id: i,
      x: rand(0.1, 0.9) * W, y: rand(0.52, 0.85) * H,
      vx: rand(-30, 30), vy: rand(-20, 20),
      targetX: rand(0.1, 0.9) * W, targetY: rand(0.55, 0.84) * H,
      wingPhase: rand(0, TAU), buzzPhase: rand(0, TAU),
      orbitAngle: (i / beeCount) * TAU, orbitRadius: rand(22, isMobile ? 60 : 88),
      wanderTimer: rand(0.6, 2.0),
      activeOpacity: 0
    }));

    const dfCount = isMobile ? 5 : 8;
    state.dragonflies = Array.from({ length: dfCount }, (_, i) => {
      const variant = DRAGONFLY_VARIANTS[i % DRAGONFLY_VARIANTS.length];
      return {
        id: i, variant,
        x: rand(0.1, 0.9) * W, y: rand(0.42, 0.76) * H,
        vx: rand(-50, 50), vy: rand(-15, 15),
        targetX: rand(0.12, 0.88) * W, targetY: rand(0.45, 0.74) * H,
        mode: 'darting', modeTimer: rand(1.0, 2.4),
        wingPhase: rand(0, TAU), heading: 0,
        hoverAngle: (i / dfCount) * TAU, hoverDist: rand(34, isMobile ? 82 : 120),
        scale: variant.scale * (isMobile ? 0.86 : 1.04),
        activeOpacity: 0
      };
    });

    const lbCount = isMobile ? 8 : 12;
    state.ladybugs = Array.from({ length: lbCount }, (_, i) => {
      const x = rand(0.1, 0.9) * W, y = rand(0.62, 0.85) * H;
      return {
        id: i, x, y, vx: 0, vy: 0,
        arcStartX: x, arcStartY: y,
        arcEndX: rand(0.15, 0.85) * W, arcEndY: rand(0.62, 0.85) * H,
        arcProgress: rand(0, 0.6), arcDuration: rand(1.4, 2.4),
        wingPhase: rand(0, TAU), heading: 0,
        orbitAngle: (i / lbCount) * TAU, orbitRadius: rand(24, isMobile ? 65 : 95),
        scale: isMobile ? 0.88 : 1.05,
        wasAttracting: false,
        activeOpacity: 0
      };
    });

    const robinCount = isMobile ? 3 : 4;
    state.robins = Array.from({ length: robinCount }, (_, i) => ({
      id: i,
      x: rand(0.15, 0.85) * W, y: rand(0.68, 0.85) * H,
      startX: 0, startY: 0,
      destX: rand(0.2, 0.8) * W, destY: rand(0.70, 0.86) * H,
      flightProgress: 1, flightDuration: 1.4,
      state: 'perched', stateTimer: rand(1.5, 4.0),
      wingPhase: 0, tailBobPhase: rand(0, TAU),
      facing: Math.random() > 0.5 ? 1 : -1,
      perchBlade: null,
      scale: isMobile ? 0.88 : 1.05,
      activeOpacity: 0
    }));

    const hfCount = isMobile ? 12 : 18;
    state.hoverflies = Array.from({ length: hfCount }, (_, i) => {
      const homeX = rand(0.2, 0.8) * W, homeY = rand(0.50, 0.78) * H;
      return {
        id: i, homeX, homeY, anchorX: homeX, anchorY: homeY, x: homeX, y: homeY,
        phaseX: rand(0, TAU), phaseY: rand(0, TAU),
        freqX: rand(2.5, 4.8), freqY: rand(3.2, 5.6),
        radius: rand(12, 28),
        activeOpacity: 0
      };
    });

    const ffCount = isMobile ? 14 : 22;
    state.fireflies = Array.from({ length: ffCount }, (_, i) => ({
      id: i,
      x: rand(0.08, 0.92) * W, y: rand(0.45, 0.88) * H,
      vx: rand(-12, 12), vy: rand(-10, 10),
      phase: rand(0, TAU),
      orbitAngle: (i / ffCount) * TAU, orbitRadius: rand(28, 95),
      activeOpacity: 0
    }));

    const mothCount = isMobile ? 6 : 9;
    state.moths = Array.from({ length: mothCount }, (_, i) => ({
      id: i,
      x: rand(0.1, 0.9) * W, y: rand(0.38, 0.78) * H,
      vx: rand(-22, 22), vy: rand(-16, 16),
      targetX: rand(0.15, 0.85) * W, targetY: rand(0.38, 0.76) * H,
      wingPhase: rand(0, TAU),
      orbitAngle: (i / mothCount) * TAU, orbitRadius: rand(24, isMobile ? 64 : 92),
      wanderTimer: rand(1.2, 3.0),
      scale: isMobile ? 0.82 : 0.96,
      activeOpacity: 0
    }));
  }

  function initParticles() {
    const count = state.width < 640 ? 32 : 52;
    state.particles = Array.from({ length: count }, () => ({
      x: rand(0, state.width),
      y: rand(state.height * 0.22, state.height * 0.96),
      r: rand(1.1, 3.0),
      speedX: rand(10, 28),
      phase: rand(0, TAU),
      rotation: rand(0, TAU),
      rotSpeed: rand(-2.5, 2.5),
      alpha: rand(0.3, 0.8)
    }));
  }

  function handleResize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    for (const c of [hillCache.far, hillCache.mid]) { c.width = canvas.width; c.height = canvas.height; }
    hillCache.key = '';

    initStars();
    initClouds();
    initMeadow();
    initParticles();
    initSeasonalFauna();
    initExtraFauna();
  }

  // =========================================================================
  // 8. ACTUALIZACIÓN
  // =========================================================================
  function sampleWindWave(xNorm, time, strength) {
    const primary = Math.sin(xNorm * 3.8 - time * 1.9);
    const secondary = Math.sin(xNorm * 8.6 - time * 3.2 + 1.1) * 0.42;
    const flutter = Math.cos(xNorm * 17.0 - time * 5.6) * 0.16;
    return (0.58 + primary * 0.55 + secondary + flutter) * strength;
  }

  function phaseDisplayName(sky, azimuth) {
    if (sky.phaseName === 'Crepúsculo') return azimuth < 180 ? 'Alba' : 'Anochecer';
    return sky.phaseName;
  }

  function updateEnvironment(dt) {
    if (state.timeMode === 'sim24') {
      state.simMinutesOffset = (state.simMinutesOffset + dt * 55) % 1440;
    }
    const effectiveDate = new Date(Date.now() + state.simMinutesOffset * 60000);
    state.effectiveDate = effectiveDate;
    const solar = getSolarPositionAlcazar(effectiveDate);
    state.solar = solar;
    state.sky = computeSkyFromElevation(solar.elevation); // una sola vez por fotograma

    let seasonProfile;
    if (state.seasonSelection === 'auto') {
      const blend = computeAutoSeasonBlend(effectiveDate);
      seasonProfile = interpolateSeasonProfiles(blend.from, blend.to, blend.t);
    } else {
      const mt = state.manualTransition;
      if (mt.active) {
        mt.progress = Math.min(1, mt.progress + dt * 1.6);
        if (mt.progress >= 1) mt.active = false;
      }
      seasonProfile = interpolateSeasonProfiles(mt.from, mt.to, smoothstep(0, 1, mt.progress));
    }
    state.currentSeason = seasonProfile;
    state.almondBloom = state.seasonSelection === 'auto'
      ? almondBloomForDoy(getDayOfYear(effectiveDate))
      : seasonProfile.almondBloom;
    state.effectiveWind = seasonProfile.windBase * state.windMultiplier;

    for (const blades of state.grassLayers) {
      for (let i = 0; i < blades.length; i++) blades[i].height = blades[i].baseHeight * seasonProfile.grassHeightScale;
    }

    if (state.time - state.lastTelemetryUpdate > 0.25) {
      state.lastTelemetryUpdate = state.time;
      updateHud(seasonProfile, solar);
    }
  }

  const hud = {
    pill: document.getElementById('season-pill'),
    solar: document.getElementById('solar-telemetry'),
    fauna: document.getElementById('fauna-telemetry'),
    phase: document.getElementById('phase-label')
  };

  function updateHud(seasonProfile, solar) {
    const isNight = solar.elevation < -2;
    hud.pill.textContent = seasonProfile.name;
    hud.pill.style.backgroundColor = seasonProfile.badgeBg;
    hud.pill.style.color = seasonProfile.badgeText;

    const elevSign = solar.elevation >= 0 ? '+' : '';
    hud.solar.textContent = `Alcázar de San Juan · ${formatSpainTime(state.effectiveDate)} · Sol ${elevSign}${solar.elevation.toFixed(1)}°`;
    hud.fauna.textContent = `Fauna: ${isNight ? seasonProfile.nightFaunaLabel : seasonProfile.faunaLabel}`;

    const phase = phaseDisplayName(state.sky, solar.azimuth);
    hud.phase.textContent = `${phase} · ${state.timeMode === 'realtime' ? 'Hora real España' : 'Simulación 24 h'}`;
    document.body.classList.toggle('is-night', state.sky.nightFactor > 0.5);
  }

  function pickFollower(px, py) {
    let best = null, bestDist = Infinity;
    const groups = [state.butterflies, state.bees, state.dragonflies, state.ladybugs,
      state.hoverflies, state.fireflies, state.moths, state.robins];
    for (const arr of groups) {
      for (const o of arr) {
        if (o.activeOpacity < 0.3) continue;
        const d = Math.hypot(o.x - px, o.y - py);
        if (d < bestDist) { bestDist = d; best = o; }
      }
    }
    if (best) {
      // Órbita corta y cercana para que se vea claramente cuál te sigue
      if ('orbitRadius' in best) best.orbitRadius = Math.min(best.orbitRadius, 42);
      if ('hoverDist' in best) best.hoverDist = Math.min(best.hoverDist, 55);
    }
    return best;
  }

  function releaseFollower() {
    const f = state.follower;
    state.follower = null;
    if (!f) return;
    // Vuelve a su comportamiento natural con un destino nuevo
    if ('wanderTimer' in f) f.wanderTimer = 0;
    if ('modeTimer' in f) { f.modeTimer = 0; f.mode = 'hovering'; }
  }

  function releaseFlower(b) {
    if (b.targetFlower) b.targetFlower.occupiedBy = null;
    b.targetFlower = null;
    b.state = 'flying';
  }

  function updateFauna(dt) {
    const w = state.width;
    const h = state.height;
    const season = state.currentSeason;
    const weights = season.faunaWeights;
    const isNight = state.solar.elevation < -2;
    const dayFactor = smoothstep(-3.5, 1.5, state.solar.elevation);
    const nightFactor = 1 - dayFactor;
    const calmHidden = (o) => state.mode === 'calm' && (o.id % 2 === 1);

    const isAttracting = state.mode === 'full' && state.attractEnabled && (state.pointer.isPressed || (state.time - state.pointer.lastActiveTime) < 3.2);
    const fx = state.pointer.x;
    const fy = state.pointer.y;

    // Solo un ejemplar sigue al dedo o al ratón; el resto sigue a lo suyo
    if (isAttracting) {
      if (!state.follower || state.follower.activeOpacity < 0.2) state.follower = pickFollower(fx, fy);
    } else if (state.follower) {
      releaseFollower();
    }
    const follower = state.follower;

    // 1. Mariposas
    const targetBAlpha = dayFactor * weights.butterflies;
    for (const b of state.butterflies) {
      b.activeOpacity = lerp(b.activeOpacity, calmHidden(b) ? 0 : targetBAlpha, dt * 2.5);
      if (b.activeOpacity < 0.01) {
        // Invisible: suelta la flor para que no quede ocupada para siempre
        if (b.targetFlower) releaseFlower(b);
        continue;
      }

      if (!season.butterflySpecies.includes(b.speciesKey) && b.activeOpacity < 0.5) {
        b.speciesKey = pickSeasonalButterflyKey(season.butterflySpecies);
        b.species = BUTTERFLY_CATALOG[b.speciesKey];
      }

      // Si la flor deja de existir en esta estación, la mariposa se marcha
      if (b.targetFlower && b.targetFlower.flowerThreshold > season.flowerDensity) {
        releaseFlower(b);
        b.vy = -30;
      }

      b.glideTimer -= dt;
      if (b.glideTimer <= 0) {
        b.gliding = !b.gliding && Math.random() < b.species.glideBias;
        b.glideTimer = b.gliding ? rand(0.6, 1.5) : rand(1.4, 3.2);
      }

      const targetFlap = b.state === 'perched' ? 2.0 : (b.gliding ? 1.5 : 13.5);
      b.flapSpeed = lerp(b.flapSpeed, targetFlap, dt * 5);
      b.wingPhase += b.flapSpeed * dt;

      if (b === follower) {
        if (b.state !== 'flying') releaseFlower(b);
        b.orbitAngle += b.orbitSpeed * dt;
        const ox = fx + Math.cos(b.orbitAngle) * b.orbitRadius;
        const oy = fy + Math.sin(b.orbitAngle * 1.3) * (b.orbitRadius * 0.65) - 14;
        b.vx = lerp(b.vx, (ox - b.x) * 3.4, dt * 4.5);
        b.vy = lerp(b.vy, (oy - b.y) * 3.4, dt * 4.5);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.heading = clamp(b.vx * 0.007, -0.55, 0.55);
        continue;
      }

      if (b.state === 'perched' && b.targetFlower) {
        b.x = b.targetFlower.blade.tipX;
        b.y = b.targetFlower.blade.tipY - 3;
        b.heading = lerp(b.heading, 0, dt * 4);
        b.perchTimer -= dt;
        if (b.perchTimer <= 0 || state.effectiveWind > 1.25 || isNight) {
          releaseFlower(b);
          b.vy = -42;
        }
        continue;
      }

      if (b.state === 'landing' && b.targetFlower) {
        const tx = b.targetFlower.blade.tipX;
        const ty = b.targetFlower.blade.tipY - 3;
        if (Math.hypot(tx - b.x, ty - b.y) < 8) {
          b.state = 'perched';
          b.perchTimer = rand(2.5, 5.0);
          b.vx = 0;
          b.vy = 0;
        } else {
          b.vx = lerp(b.vx, (tx - b.x) * 2.6, dt * 4);
          b.vy = lerp(b.vy, (ty - b.y) * 2.6, dt * 4);
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.heading = clamp(b.vx * 0.007, -0.55, 0.55);
        }
        continue;
      }

      b.wanderTimer -= dt;
      if (b.wanderTimer <= 0) {
        b.wanderTimer = rand(1.8, 4.0);
        if (season.flowerDensity > 0.15 && state.effectiveWind < 1.0 && Math.random() < 0.3 && state.flowers.length > 0) {
          const cand = state.flowers[Math.floor(Math.random() * state.flowers.length)];
          // Solo flores de las capas 1 y 2: la capa 3 se dibuja delante de la fauna y la taparía
          if (!cand.occupiedBy && cand.layerIdx <= 2 && cand.flowerThreshold < season.flowerDensity) {
            cand.occupiedBy = b;
            b.targetFlower = cand;
            b.state = 'landing';
            continue;
          }
        }
        b.targetX = rand(0.08, 0.92) * w;
        b.targetY = rand(0.28, 0.76) * h;
      }

      const dx = b.targetX - b.x;
      const dy = b.targetY - b.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ax = (dx / dist) * 54 + state.effectiveWind * 14;
      const ay = (dy / dist) * 54 + Math.sin(state.time * 4.2 + b.id) * 26;
      b.vx = lerp(b.vx, ax, dt * 2.0);
      b.vy = lerp(b.vy, ay, dt * 2.2);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.heading = clamp(b.vx * 0.007, -0.55, 0.55);
    }

    // 2. Abejas
    const targetBeeAlpha = dayFactor * weights.bees;
    for (const bee of state.bees) {
      bee.activeOpacity = lerp(bee.activeOpacity, calmHidden(bee) ? 0 : targetBeeAlpha, dt * 2.5);
      if (bee.activeOpacity < 0.01) continue;

      bee.wingPhase += 48 * dt;
      bee.buzzPhase += 9 * dt;

      if (bee === follower) {
        bee.orbitAngle += 3.1 * dt;
        const tx = fx + Math.cos(bee.orbitAngle) * bee.orbitRadius;
        const ty = fy + Math.sin(bee.orbitAngle * 1.4) * (bee.orbitRadius * 0.6);
        bee.vx = lerp(bee.vx, (tx - bee.x) * 4.2, dt * 5);
        bee.vy = lerp(bee.vy, (ty - bee.y) * 4.2, dt * 5);
      } else {
        bee.wanderTimer -= dt;
        if (bee.wanderTimer <= 0) {
          bee.wanderTimer = rand(0.9, 2.2);
          bee.targetX = rand(0.08, 0.92) * w;
          bee.targetY = rand(0.50, 0.84) * h;
        }
        const dx = bee.targetX - bee.x;
        const dy = bee.targetY - bee.y;
        const dist = Math.hypot(dx, dy) || 1;
        bee.vx = lerp(bee.vx, (dx / dist) * 68 + Math.cos(bee.buzzPhase) * 24, dt * 3.5);
        bee.vy = lerp(bee.vy, (dy / dist) * 68 + Math.sin(bee.buzzPhase * 1.3) * 20, dt * 3.5);
      }
      bee.x += bee.vx * dt;
      bee.y += bee.vy * dt;
    }

    // 3. Libélulas
    const targetDfAlpha = dayFactor * weights.dragonflies;
    for (const df of state.dragonflies) {
      df.activeOpacity = lerp(df.activeOpacity, calmHidden(df) ? 0 : targetDfAlpha, dt * 2.5);
      if (df.activeOpacity < 0.01) continue;

      df.wingPhase += 38 * dt;
      df.modeTimer -= dt;

      if (df === follower) {
        df.hoverAngle += 1.6 * dt;
        const tx = fx + Math.cos(df.hoverAngle) * df.hoverDist;
        const ty = fy + Math.sin(df.hoverAngle * 0.8) * (df.hoverDist * 0.45) - 18;
        df.vx = lerp(df.vx, (tx - df.x) * 5.2, dt * 6);
        df.vy = lerp(df.vy, (ty - df.y) * 5.2, dt * 6);
        df.x += df.vx * dt;
        df.y += df.vy * dt;
        df.heading = clamp(df.vx * 0.005, -0.45, 0.45);
        continue;
      }

      if (df.modeTimer <= 0) {
        df.mode = df.mode === 'darting' ? 'hovering' : 'darting';
        df.modeTimer = df.mode === 'hovering' ? rand(0.9, 1.8) : rand(1.1, 2.2);
        if (df.mode === 'darting') {
          df.targetX = rand(0.08, 0.92) * w;
          df.targetY = rand(0.40, 0.74) * h;
        }
      }

      if (df.mode === 'hovering') {
        df.vx *= Math.pow(0.86, dt * 60);
        df.vy = Math.sin(state.time * 6 + df.id) * 6;
      } else {
        const dx = df.targetX - df.x;
        const dy = df.targetY - df.y;
        const dist = Math.hypot(dx, dy) || 1;
        df.vx = lerp(df.vx, (dx / dist) * 145, dt * 5.5);
        df.vy = lerp(df.vy, (dy / dist) * 110, dt * 5.5);
      }
      df.x += df.vx * dt;
      df.y += df.vy * dt;
      df.heading = clamp(df.vx * 0.004, -0.45, 0.45);
    }

    // 4. Mariquitas
    const targetLbAlpha = dayFactor * weights.ladybugs;
    for (const lb of state.ladybugs) {
      lb.activeOpacity = lerp(lb.activeOpacity, calmHidden(lb) ? 0 : targetLbAlpha, dt * 2.5);
      if (lb.activeOpacity < 0.01) continue;

      lb.wingPhase += 42 * dt;

      if (lb === follower) {
        lb.wasAttracting = true;
        lb.orbitAngle += 2.6 * dt;
        const tx = fx + Math.cos(lb.orbitAngle) * lb.orbitRadius;
        const ty = fy + Math.sin(lb.orbitAngle * 1.2) * (lb.orbitRadius * 0.55);
        lb.vx = lerp(lb.vx, (tx - lb.x) * 3.8, dt * 4.5);
        lb.vy = lerp(lb.vy, (ty - lb.y) * 3.8, dt * 4.5);
        lb.x += lb.vx * dt;
        lb.y += lb.vy * dt;
        lb.heading = clamp(lb.vx * 0.008, -0.5, 0.5);
        continue;
      }

      // Al terminar la atracción, nuevo arco desde la posición actual (sin teletransporte)
      if (lb.wasAttracting) {
        lb.wasAttracting = false;
        lb.arcProgress = 1;
      }

      if (lb.arcProgress >= 1) {
        lb.arcProgress = 0;
        lb.arcStartX = lb.x;
        lb.arcStartY = lb.y;
        lb.arcEndX = rand(0.10, 0.90) * w;
        lb.arcEndY = rand(0.58, 0.85) * h;
        lb.arcDuration = rand(1.5, 2.6);
      }
      lb.arcProgress = Math.min(1, lb.arcProgress + dt / lb.arcDuration);
      const p = lb.arcProgress;
      const nextX = lerp(lb.arcStartX, lb.arcEndX, p);
      const nextY = lerp(lb.arcStartY, lb.arcEndY, p) - Math.sin(p * Math.PI) * 38;
      lb.vx = (nextX - lb.x) / (dt || 0.016);
      lb.vy = (nextY - lb.y) / (dt || 0.016);
      lb.x = nextX;
      lb.y = nextY;
      lb.heading = clamp(lb.vx * 0.006, -0.5, 0.5);
    }

    // 5. Petirrojos
    const targetRobinAlpha = dayFactor * weights.robins;
    for (const rb of state.robins) {
      rb.activeOpacity = lerp(rb.activeOpacity, calmHidden(rb) ? 0 : targetRobinAlpha, dt * 2.5);
      if (rb.activeOpacity < 0.01) continue;

      rb.tailBobPhase += 5.5 * dt;
      if (rb === follower && rb.state === 'perched' && rb.stateTimer > 0.45) rb.stateTimer = 0.25;

      if (rb.state === 'perched') {
        rb.stateTimer -= dt;
        if (rb.perchBlade) {
          rb.x = rb.perchBlade.tipX;
          rb.y = rb.perchBlade.tipY + 2;
        }
        if (rb.stateTimer <= 0) {
          rb.state = 'flying';
          rb.flightProgress = 0;
          rb.startX = rb.x;
          rb.startY = rb.y;
          if (rb === follower) {
            const offset = (rb.id % 2 === 0 ? 1 : -1) * rand(45, 95);
            rb.destX = clamp(fx + offset, 40, w - 40);
            rb.destY = clamp(fy + rand(25, 65), h * 0.64, h * 0.86);
          } else {
            rb.destX = rand(0.12, 0.88) * w;
            rb.destY = rand(0.68, 0.85) * h;
          }
          rb.facing = rb.destX >= rb.startX ? 1 : -1;
          rb.flightDuration = clamp(Math.hypot(rb.destX - rb.startX, rb.destY - rb.startY) / 220, 0.7, 1.6);
        }
      } else {
        rb.wingPhase += 18 * dt;
        rb.flightProgress += dt / rb.flightDuration;
        if (rb.flightProgress >= 1) {
          rb.state = 'perched';
          rb.stateTimer = rb === follower ? rand(1.2, 2.2) : rand(2.2, 4.8);
          const midBlades = state.grassLayers[2];
          if (midBlades.length > 0) {
            let best = midBlades[0];
            let bestDist = Infinity;
            for (let k = 0; k < 18; k++) {
              const cand = midBlades[Math.floor(Math.random() * midBlades.length)];
              const d = Math.abs(cand.x - rb.destX);
              if (d < bestDist) { bestDist = d; best = cand; }
            }
            rb.perchBlade = best;
          }
        } else {
          const t = rb.flightProgress;
          const ease = t * t * (3 - 2 * t);
          rb.x = lerp(rb.startX, rb.destX, ease);
          rb.y = lerp(rb.startY, rb.destY, ease) - Math.sin(t * Math.PI) * 34;
        }
      }
    }

    // 6. Sírfidos: acuden al dedo y vuelven a su sitio después
    const targetHfAlpha = dayFactor * weights.hoverflies;
    for (const hf of state.hoverflies) {
      hf.activeOpacity = lerp(hf.activeOpacity, calmHidden(hf) ? 0 : targetHfAlpha, dt * 2.5);
      if (hf.activeOpacity < 0.01) continue;
      if (hf === follower) {
        hf.anchorX = lerp(hf.anchorX, fx + Math.cos(hf.id) * 35, dt * 2.5);
        hf.anchorY = lerp(hf.anchorY, fy + Math.sin(hf.id) * 28, dt * 2.5);
      } else {
        hf.anchorX = lerp(hf.anchorX, hf.homeX, dt * 0.6);
        hf.anchorY = lerp(hf.anchorY, hf.homeY, dt * 0.6);
      }
      hf.x = hf.anchorX + Math.cos(state.time * hf.freqX + hf.phaseX) * hf.radius;
      hf.y = hf.anchorY + Math.sin(state.time * hf.freqY + hf.phaseY) * (hf.radius * 0.65);
    }

    // 7. Fauna nocturna (pesos por estación)
    const targetFfAlpha = nightFactor * weights.fireflies;
    const targetMothAlpha = nightFactor * weights.moths;

    for (const ff of state.fireflies) {
      ff.activeOpacity = lerp(ff.activeOpacity, calmHidden(ff) ? 0 : targetFfAlpha, dt * 2.0);
      if (ff.activeOpacity < 0.01) continue;
      ff.phase += 2.6 * dt;

      if (ff === follower) {
        ff.orbitAngle += 1.4 * dt;
        const tx = fx + Math.cos(ff.orbitAngle) * ff.orbitRadius;
        const ty = fy + Math.sin(ff.orbitAngle) * (ff.orbitRadius * 0.7);
        ff.vx = lerp(ff.vx, (tx - ff.x) * 2.4, dt * 3);
        ff.vy = lerp(ff.vy, (ty - ff.y) * 2.4, dt * 3);
      } else {
        ff.vx = clamp(ff.vx + rand(-14, 14) * dt, -24, 24);
        ff.vy = clamp(ff.vy + rand(-12, 12) * dt, -18, 18);
      }
      ff.x = (ff.x + ff.vx * dt + w) % w;
      ff.y = clamp(ff.y + ff.vy * dt, h * 0.35, h * 0.90);
    }

    for (const m of state.moths) {
      m.activeOpacity = lerp(m.activeOpacity, calmHidden(m) ? 0 : targetMothAlpha, dt * 2.0);
      if (m.activeOpacity < 0.01) continue;
      m.wingPhase += 17 * dt;

      if (m === follower) {
        m.orbitAngle += 2.2 * dt;
        const tx = fx + Math.cos(m.orbitAngle) * m.orbitRadius;
        const ty = fy + Math.sin(m.orbitAngle * 1.3) * (m.orbitRadius * 0.6);
        m.vx = lerp(m.vx, (tx - m.x) * 3.5, dt * 4);
        m.vy = lerp(m.vy, (ty - m.y) * 3.5, dt * 4);
      } else {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderTimer = rand(1.4, 3.0);
          m.targetX = rand(0.10, 0.90) * w;
          m.targetY = rand(0.35, 0.78) * h;
        }
        const dx = m.targetX - m.x;
        const dy = m.targetY - m.y;
        const dist = Math.hypot(dx, dy) || 1;
        m.vx = lerp(m.vx, (dx / dist) * 48, dt * 2.5);
        m.vy = lerp(m.vy, (dy / dist) * 48 + Math.sin(state.time * 5 + m.id) * 18, dt * 2.5);
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    }

    updateExtraFauna(dt, dayFactor, false, fx, fy, weights);
  }

  function update(dt) {
    state.time += dt;
    updateEnvironment(dt);

    if (!state.pointer.isPressed) {
      state.pointer.breezeEnergy = Math.max(0, state.pointer.breezeEnergy - dt * 1.5);
      state.pointer.vx *= 0.9;
      state.pointer.vy *= 0.9;
    } else {
      state.pointer.breezeEnergy = Math.min(1, state.pointer.breezeEnergy + dt * 5);
    }

    state.millAngle += dt * (0.25 + state.effectiveWind * 0.9);

    const cloudSpeedScale = 0.5 + state.effectiveWind * 0.85;
    for (const c of state.clouds) {
      c.x += c.speed * cloudSpeedScale * dt;
      if (c.x - 130 * c.scale > state.width) c.x = -130 * c.scale;
    }

    const pType = state.currentSeason.particleType;
    const speedMult = pType === 'leaves' ? 1.5 : (pType === 'mist' ? 0.55 : 0.9);
    for (const p of state.particles) {
      p.x += p.speedX * speedMult * (0.45 + state.effectiveWind) * dt;
      p.y += Math.sin(state.time * 1.6 + p.phase) * (pType === 'leaves' ? 22 : 9) * dt;
      p.rotation += p.rotSpeed * dt;
      if (p.x > state.width + 16) {
        p.x = -16;
        p.y = rand(state.height * 0.25, state.height * 0.95);
      }
    }

    updateFauna(dt);
  }

  // =========================================================================
  // 9. RENDERIZADO
  // =========================================================================
  function drawSkyAndSun() {
    const w = state.width;
    const h = state.height;
    const sky = state.sky;

    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    grad.addColorStop(0, sky.stops[0]);
    grad.addColorStop(0.45, sky.stops[1]);
    grad.addColorStop(0.8, sky.stops[2]);
    grad.addColorStop(1, sky.stops[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (sky.starAlpha > 0.02) {
      for (const s of state.stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(state.time * 2.2 + s.phase);
        ctx.fillStyle = `rgba(248, 250, 252, ${(sky.starAlpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }
    }

    const azNorm = clamp((state.solar.azimuth - 65) / 230, 0.08, 0.92);
    const elevNorm = clamp((state.solar.elevation + 6) / 76, 0, 1);
    const sunX = w * azNorm;
    const sunY = h * (0.66 - elevNorm * 0.54);
    const sunRadius = Math.min(w, h) * 0.055;

    if (state.solar.elevation > -6) {
      const halo = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.2, sunX, sunY, sunRadius * 5.5);
      halo.addColorStop(0, sky.sunCore);
      halo.addColorStop(0.32, sky.sunHalo);
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius * 5.5, 0, TAU);
      ctx.fill();

      if (sky.rayAlpha > 0.005) {
        ctx.save();
        ctx.translate(sunX, sunY);
        const rayLen = h * 0.95;
        const rayGrad = ctx.createLinearGradient(0, 0, rayLen, 0);
        rayGrad.addColorStop(0, `rgba(255, 244, 214, ${sky.rayAlpha})`);
        rayGrad.addColorStop(1, 'rgba(255, 244, 214, 0)');
        ctx.fillStyle = rayGrad;
        for (let r = 0; r < 5; r++) {
          ctx.save();
          ctx.rotate(0.35 + r * 0.28 + Math.sin(state.time * 0.2 + r) * 0.03);
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(rayLen, -95);
          ctx.lineTo(rayLen, 95);
          ctx.lineTo(0, 14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.fillStyle = sky.sunCore;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius, 0, TAU);
      ctx.fill();
    }
  }

  function drawWindmills() {
    const sky = state.sky;
    const lf = sky.lightFactor;
    const hillRgb = parseCssColor(state.currentSeason.hillFar);
    // Torre encalada, atenuada por la distancia y la luz
    const towerRgb = lerpRgb(lerpRgb([70, 80, 96], [240, 236, 226], lf), hillRgb, 0.22);
    const shadeRgb = lerpRgb(towerRgb, [40, 44, 56], 0.28);
    const roofRgb = lerpRgb(lerpRgb([28, 32, 44], [72, 60, 54], lf), hillRgb, 0.18);
    const sailCss = rgbToCss(lerpRgb(roofRgb, [20, 20, 24], 0.3), 0.9);

    for (const m of state.windmills) {
      const s = m.size;
      const bw = s * 0.44, tw = s * 0.34;
      const topY = m.y - s;

      // Torre
      ctx.fillStyle = rgbToCss(towerRgb);
      ctx.beginPath();
      ctx.moveTo(m.x - bw / 2, m.y + 2);
      ctx.lineTo(m.x - tw / 2, topY);
      ctx.lineTo(m.x + tw / 2, topY);
      ctx.lineTo(m.x + bw / 2, m.y + 2);
      ctx.closePath();
      ctx.fill();
      // Lado en sombra
      ctx.fillStyle = rgbToCss(shadeRgb);
      ctx.beginPath();
      ctx.moveTo(m.x + bw * 0.12, m.y + 2);
      ctx.lineTo(m.x + tw * 0.1, topY);
      ctx.lineTo(m.x + tw / 2, topY);
      ctx.lineTo(m.x + bw / 2, m.y + 2);
      ctx.closePath();
      ctx.fill();
      // Puerta
      ctx.fillStyle = rgbToCss(roofRgb);
      ctx.fillRect(m.x - s * 0.05, m.y - s * 0.2, s * 0.1, s * 0.2);

      // Caperuza cónica
      ctx.beginPath();
      ctx.moveTo(m.x - tw * 0.62, topY + 1);
      ctx.lineTo(m.x, topY - s * 0.32);
      ctx.lineTo(m.x + tw * 0.62, topY + 1);
      ctx.closePath();
      ctx.fill();

      // Aspas
      const hubX = m.x - tw * 0.15, hubY = topY - s * 0.05;
      const len = s * 0.95;
      ctx.save();
      ctx.translate(hubX, hubY);
      ctx.rotate(state.millAngle + m.offset);
      ctx.strokeStyle = sailCss;
      ctx.fillStyle = sailCss;
      ctx.lineWidth = Math.max(1, s * 0.04);
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.fillRect(len * 0.22, 0, len * 0.78, s * 0.13);
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, s * 0.05), 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCloudsAndHills() {
    const w = state.width;
    const h = state.height;
    const sky = state.sky;
    const season = state.currentSeason;
    const s = state.meadowScale || 1;

    const cloudAlpha = lerp(0.14, 0.68, sky.lightFactor);
    ctx.fillStyle = `rgba(255, 252, 248, ${cloudAlpha.toFixed(3)})`;
    for (const c of state.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale * 0.62);
      ctx.beginPath();
      for (const p of c.puffs) {
        ctx.moveTo(p.dx + p.r, p.dy);
        ctx.arc(p.dx, p.dy, p.r, 0, TAU);
      }
      ctx.fill();
      ctx.restore();
    }

    drawSkyFlock();

    // Colinas y cultivos: imagen en caché que solo se redibuja al cambiar los colores
    const key = [season.hillFar, season.hillMid, season.fieldColors.cereal, season.fieldColors.vine,
      season.vineLeafColors[0], season.vineLeafScale.toFixed(2), season.saffronDotAlpha.toFixed(2)].join('|');
    if (key !== hillCache.key) {
      hillCache.key = key;
      for (const which of ['far', 'mid']) {
        const off = hillCache[which].getContext('2d');
        off.setTransform(1, 0, 0, 1, 0, 0);
        off.clearRect(0, 0, hillCache[which].width, hillCache[which].height);
        off.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        ctx = off;
        if (which === 'far') {
          ctx.fillStyle = season.hillFar;
          ctx.fill(state.farHillPath);
          drawFields(state.farFields, state.farHillPath, 0.5, 0.9 * s);
          drawEncinas(state.farEncinas, 0.4);
        } else {
          ctx.fillStyle = season.hillMid;
          ctx.fill(state.midHillPath);
          drawFields(state.midFields, state.midHillPath, 0.85, 1.4 * s);
          drawEncinas(state.midEncinas, 0.12);
        }
        ctx = mainCtx;
      }
    }
    ctx.drawImage(hillCache.far, 0, 0, w, h);
    drawWindmills();
    ctx.drawImage(hillCache.mid, 0, 0, w, h);
    drawLagoonAndFlamingos();

    // Bruma de profundidad
    const hazeGrad = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.76);
    hazeGrad.addColorStop(0, rgbToCss(sky.hazeColor, 0));
    hazeGrad.addColorStop(1, rgbToCss(sky.hazeColor, sky.hazeAlpha * 0.8));
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, h * 0.55, w, h * 0.22);
  }

  function drawFields(cells, clipPath, alpha, dotR) {
    const season = state.currentSeason;
    const fc = season.fieldColors;
    const leaf = season.vineLeafColors;
    ctx.save();
    ctx.clip(clipPath);
    ctx.globalAlpha = alpha;
    for (const c of cells) {
      ctx.fillStyle = fc[c.type];
      ctx.fill(c.path);
    }
    // Cepas: color según estación (verdes, rojas y doradas en otoño, desnudas en invierno)
    const r = dotR * season.vineLeafScale;
    for (let ci = 0; ci < 3; ci++) {
      ctx.fillStyle = leaf[ci];
      for (const c of cells) {
        if (c.type !== 'vine') continue;
        for (const d of c.dots) if (d.c === ci) ctx.fillRect(d.x - r, d.y - r * 0.7, r * 2, r * 1.4);
      }
    }
    // Rosa del azafrán en los campos (otoño)
    if (season.saffronDotAlpha > 0.02) {
      ctx.globalAlpha = alpha * season.saffronDotAlpha;
      ctx.fillStyle = '#c4b5fd';
      const rs = dotR * 0.8;
      for (const c of cells) {
        if (c.type !== 'saffron') continue;
        for (const d of c.dots) ctx.fillRect(d.x - rs, d.y - rs, rs * 2, rs * 2);
      }
    }
    // Lindes
    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = 'rgba(60, 45, 30, 0.3)';
    ctx.lineWidth = 1;
    for (const c of cells) ctx.stroke(c.path);
    ctx.restore();
  }

  function drawEncinas(list, hazeMix) {
    const hazeRgb = parseCssColor(state.currentSeason.hillFar);
    const base = rgbToCss(lerpRgb([44, 70, 42], hazeRgb, hazeMix));
    const hi = rgbToCss(lerpRgb([82, 112, 66], hazeRgb, hazeMix));
    const trunk = rgbToCss(lerpRgb([60, 45, 35], hazeRgb, hazeMix));
    for (const e of list) {
      ctx.fillStyle = trunk;
      ctx.fillRect(e.x - e.size * 0.07, e.y - e.size * 0.5, e.size * 0.14, e.size * 0.5);
      ctx.fillStyle = base;
      ctx.beginPath();
      for (const p of e.puffs) { ctx.moveTo(e.x + p.dx + p.r, e.y + p.dy); ctx.arc(e.x + p.dx, e.y + p.dy, p.r, 0, TAU); }
      ctx.fill();
      ctx.fillStyle = hi;
      ctx.beginPath();
      for (const p of e.puffs) {
        const cx = e.x + p.dx - p.r * 0.2, cy = e.y + p.dy - p.r * 0.25, rr = p.r * 0.5;
        ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr, 0, TAU);
      }
      ctx.fill();
    }
  }

  function drawLagoonAndFlamingos() {
    const L = state.lagoon;
    if (!L) return;
    const season = state.currentSeason;
    const sky = state.sky;
    const level = season.lagoonLevel;
    const rx2 = L.rx * lerp(0.62, 1, level);
    const ry2 = L.ry * lerp(0.62, 1, level);
    L.rx2 = rx2;
    L.ry2 = ry2;
    const hillRgb = parseCssColor(season.hillMid);
    const S = clamp(state.height * 0.026, 11, 22);

    ctx.save();
    ctx.clip(state.midHillPath);
    // Orilla
    ctx.fillStyle = rgbToCss(lerpRgb(hillRgb, [138, 122, 92], 0.55));
    ctx.beginPath();
    ctx.ellipse(L.cx, L.cy, L.rx * 1.07, L.ry * 1.3, 0, 0, TAU);
    ctx.fill();
    // Costra salina cuando baja el agua en verano
    if (season.saltRim > 0.02) {
      ctx.fillStyle = `rgba(244, 242, 234, ${(season.saltRim * 0.9).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(L.cx, L.cy, L.rx, L.ry * 1.12, 0, 0, TAU);
      ctx.fill();
    }
    // Agua que refleja el cielo
    const top = lerpRgb(parseCssColor(sky.stops[3]), [70, 120, 150], 0.3);
    const bottom = lerpRgb(parseCssColor(sky.stops[1]), [30, 70, 100], 0.35);
    const g = ctx.createLinearGradient(0, L.cy - ry2, 0, L.cy + ry2);
    g.addColorStop(0, rgbToCss(top));
    g.addColorStop(1, rgbToCss(bottom));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(L.cx, L.cy, rx2, ry2, 0, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(L.cx, L.cy, rx2, ry2, 0, 0, TAU);
    ctx.clip();
    for (const f of state.flamingos) {
      if (f.alpha < 0.02) continue;
      ctx.globalAlpha = f.alpha * 0.28;
      drawFlamingo(f, S, true);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 * sky.lightFactor).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const sm of L.shimmer) {
      const y = L.cy + sm.fy * ry2;
      const cx = L.cx + Math.sin(state.time * 0.5 + sm.phase) * rx2 * 0.25;
      const half = sm.len * rx2;
      ctx.moveTo(cx - half, y);
      ctx.lineTo(cx + half, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    for (const f of state.flamingos) {
      if (f.alpha < 0.02) continue;
      ctx.globalAlpha = f.alpha;
      drawFlamingo(f, S, false);
    }
    ctx.globalAlpha = 1;
  }

  function drawFlamingo(f, S, reflect) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, reflect ? -0.8 : 1);
    const pink = '#f9a8c9';
    ctx.lineCap = 'round';
    // Patas
    ctx.strokeStyle = '#e58fb0';
    ctx.lineWidth = Math.max(0.8, S * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -S * 0.56);
    if (f.oneLeg) { ctx.moveTo(0, -S * 0.42); ctx.lineTo(-S * 0.1, -S * 0.5); }
    else { ctx.moveTo(S * 0.08, 0); ctx.lineTo(S * 0.03, -S * 0.56); }
    ctx.stroke();
    // Cuerpo, ala rosada y primarias negras
    ctx.fillStyle = pink;
    ctx.beginPath();
    ctx.ellipse(0, -S * 0.64, S * 0.3, S * 0.15, -0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(-S * 0.05, -S * 0.67, S * 0.18, S * 0.08, -0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(-S * 0.27, -S * 0.62, S * 0.07, S * 0.035, -0.2, 0, TAU);
    ctx.fill();
    // Cuello
    ctx.strokeStyle = pink;
    ctx.lineWidth = Math.max(1, S * 0.07);
    let hx, hy;
    ctx.beginPath();
    ctx.moveTo(S * 0.24, -S * 0.68);
    if (f.feeding) {
      ctx.quadraticCurveTo(S * 0.55, -S * 0.95, S * 0.42, -S * 0.08);
      hx = S * 0.42; hy = -S * 0.06;
    } else {
      ctx.bezierCurveTo(S * 0.5, -S * 0.85, S * 0.05, -S * 1.0, S * 0.22, -S * 1.2);
      hx = S * 0.24; hy = -S * 1.22;
    }
    ctx.stroke();
    // Cabeza y pico
    ctx.fillStyle = pink;
    ctx.beginPath();
    ctx.arc(hx, hy, S * 0.065, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = Math.max(0.8, S * 0.045);
    ctx.beginPath();
    ctx.moveTo(hx + S * 0.04, hy);
    if (f.feeding) ctx.lineTo(hx + S * 0.05, hy + S * 0.09);
    else ctx.lineTo(hx + S * 0.13, hy + S * 0.07);
    ctx.stroke();
    ctx.restore();
  }

  function drawSkyFlock() {
    const f = state.flock;
    if (!f || f.alpha < 0.02) return;
    const lf = state.sky.lightFactor;
    const sc = f.scale;
    ctx.save();
    ctx.globalAlpha = clamp(f.alpha, 0, 1);
    ctx.lineCap = 'round';
    if (f.type === 'crane') {
      // Grullas: silueta en cruz, cuello y patas estirados
      ctx.strokeStyle = rgbToCss(lerpRgb([30, 34, 44], [80, 86, 100], lf));
      ctx.lineWidth = 1.5 * sc;
      ctx.beginPath();
      for (const b of f.birds) {
        const x = f.x + b.dx * f.dir * sc;
        const y = f.y + b.dy * sc + Math.sin(b.phase * 0.5) * 1.5;
        const span = 10 * sc * (0.45 + 0.55 * Math.abs(Math.cos(b.phase)));
        ctx.moveTo(x - 12 * sc * f.dir, y + 0.6);
        ctx.lineTo(x + 11 * sc * f.dir, y - 0.6);
        ctx.moveTo(x - 2 * sc * f.dir, y - span);
        ctx.quadraticCurveTo(x + 2 * sc * f.dir, y, x - 2 * sc * f.dir, y + span);
      }
      ctx.stroke();
    } else {
      // Avefrías: alas anchas que destellan en blanco y negro
      for (const pass of [0, 1]) {
        ctx.fillStyle = pass === 0 ? '#111827' : '#f8fafc';
        ctx.beginPath();
        for (const b of f.birds) {
          const flashWhite = Math.sin(b.phase) < 0;
          if ((pass === 1) !== flashWhite) continue;
          const x = f.x + b.dx * f.dir * sc + Math.sin(b.wob + state.time * 2) * 4;
          const y = f.y + b.dy * sc + Math.cos(b.wob + state.time * 1.7) * 3;
          const span = 6.5 * sc * (0.4 + 0.6 * Math.abs(Math.cos(b.phase)));
          ctx.moveTo(x + 2.8 * sc, y);
          ctx.ellipse(x, y, 2.8 * sc, span, 0, 0, TAU);
        }
        ctx.fill();
      }
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      for (const b of f.birds) {
        const x = f.x + b.dx * f.dir * sc + Math.sin(b.wob + state.time * 2) * 4;
        const y = f.y + b.dy * sc + Math.cos(b.wob + state.time * 1.7) * 3;
        ctx.moveTo(x + 4 * sc, y);
        ctx.ellipse(x, y, 4 * sc, 1.4 * sc, 0, 0, TAU);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGrassLayer(layerIdx) {
    const blades = state.grassLayers[layerIdx];
    const w = state.width;
    const h = state.height;
    const season = state.currentSeason;
    const palette = season.grassPalettes[layerIdx];

    const touchRadius = w < 640 ? 115 : 150;
    const hasPointer = state.pointer.breezeEnergy > 0.02;

    const baseFloorY = h * LAYER_FLOORS[layerIdx];
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, baseFloorY, w, h - baseFloorY + 12);
    drawShrubs(layerIdx);

    const fresh = FRESH_PALETTES[layerIdx];
    const freshRatio = season.freshRatio;
    let spikes = null;
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const wave = sampleWindWave(b.x / w, state.time, state.effectiveWind);
      const flutter = Math.sin(state.time * 2.9 + b.phase) * 0.08 * state.effectiveWind;
      let bend = (b.lean + (wave + flutter) * 0.44) * b.flexibility;

      if (hasPointer) {
        const dx = b.x - state.pointer.x;
        const dy = (b.baseY - b.height * 0.5) - state.pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < touchRadius) {
          const inf = (1 - dist / touchRadius) * state.pointer.breezeEnergy;
          bend += ((dx >= 0 ? 1 : -1) * 0.78 + state.pointer.vx * 0.016) * inf;
        }
      }
      bend = clamp(bend, -1.25, 1.35);

      const tipX = b.x + bend * b.height * 0.78;
      const tipY = b.baseY - b.height * Math.cos(bend * 0.46);
      const ctrlX = b.x + (bend + b.curveBias) * b.height * 0.30;
      const ctrlY = b.baseY - b.height * 0.56;
      b.tipX = tipX;
      b.tipY = tipY;
      b.bend = bend;

      ctx.fillStyle = (b.toneIndex > 0 && b.freshSeed < freshRatio) ? fresh[b.toneIndex - 1] : palette[b.toneIndex];
      const hw = b.width * 0.5;
      ctx.beginPath();
      ctx.moveTo(b.x - hw, b.baseY + 2);
      ctx.quadraticCurveTo(ctrlX - hw * 0.38, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + hw * 0.38, ctrlY, b.x + hw, b.baseY + 2);
      ctx.closePath();
      ctx.fill();

      if (layerIdx >= 1 && b.spikeThreshold < season.spikeDensity * 0.14) {
        (spikes || (spikes = [])).push(b);
      }
    }

    // Espigas agrupadas en un solo relleno
    if (spikes) {
      ctx.fillStyle = palette[2];
      ctx.beginPath();
      for (const b of spikes) {
        const rx = b.width * 0.75, ry = b.height * 0.09;
        ctx.moveTo(b.tipX + rx, b.tipY);
        ctx.ellipse(b.tipX, b.tipY, rx, ry, b.bend * 0.65, 0, TAU);
      }
      ctx.fill();
    }
  }

  function drawFlowersForLayer(layerIdx) {
    const season = state.currentSeason;
    if (layerIdx === 2) drawThistles();
    if (season.flowerDensity <= 0.02) return;
    const isAutumn = season.primaryKey === 'autumn';

    for (const f of state.flowers) {
      if (f.layerIdx !== layerIdx || f.flowerThreshold > season.flowerDensity) continue;
      const r = f.baseRadius;

      ctx.save();
      ctx.translate(f.blade.tipX, f.blade.tipY);

      if (f.isDandelion && !isAutumn) {
        // Vilano de diente de león
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(203, 213, 225, 0.9)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.3, 0, TAU);
        ctx.fill();
      } else if (isAutumn) {
        // Rosa del azafrán: seis tépalos en copa con estigmas rojos
        ctx.fillStyle = season.flowerPalette[f.colorIndex % season.flowerPalette.length];
        for (let p = 0; p < 6; p++) {
          const ang = -Math.PI / 2 + (p - 2.5) * 0.32;
          ctx.beginPath();
          ctx.ellipse(Math.cos(ang) * r * 0.6, Math.sin(ang) * r * 0.6, r * 0.62, r * 0.26, ang, 0, TAU);
          ctx.fill();
        }
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = Math.max(0.8, r * 0.14);
        ctx.beginPath();
        for (let k = -1; k <= 1; k++) {
          ctx.moveTo(0, 0);
          ctx.lineTo(k * r * 0.35, -r * 0.95);
        }
        ctx.stroke();
      } else {
        const color = season.flowerPalette[f.colorIndex % season.flowerPalette.length];
        ctx.fillStyle = color;
        const step = TAU / f.petalCount;
        ctx.beginPath();
        for (let p = 0; p < f.petalCount; p++) {
          const ang = p * step;
          const cx = Math.cos(ang) * r * 0.55, cy = Math.sin(ang) * r * 0.55;
          ctx.moveTo(cx + r * 0.48 * Math.cos(ang), cy + r * 0.48 * Math.sin(ang));
          ctx.ellipse(cx, cy, r * 0.48, r * 0.28, ang, 0, TAU);
        }
        ctx.fill();
        // Centro: oscuro en amapolas, amarillo en el resto
        ctx.fillStyle = (color === '#dc2626' || color === '#ef4444') ? '#1c1917' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.26, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawButterflies() {
    for (const b of state.butterflies) {
      if (b.activeOpacity <= 0.02) continue;

      const rawFlap = Math.sin(b.wingPhase);
      const open = b.state === 'perched'
        ? 0.22 + Math.abs(rawFlap) * 0.55
        : (b.gliding ? 0.86 : 0.16 + Math.abs(rawFlap) * 0.84);
      const sp = b.species;

      ctx.save();
      ctx.globalAlpha = clamp(b.activeOpacity, 0, 1);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.heading);
      const sc = sp.scale * b.baseScale;
      ctx.scale(sc, sc);

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * open, 1);
        ctx.strokeStyle = sp.veinColor;
        ctx.lineWidth = 1.0;

        // Ala anterior
        ctx.fillStyle = sp.baseColor;
        ctx.fill(FOREWING);
        if (sp.tipColor || sp.bandColor) {
          ctx.save();
          ctx.clip(FOREWING);
          if (sp.tipColor) {
            ctx.fillStyle = sp.tipColor;
            ctx.beginPath();
            ctx.ellipse(18, -9, 7, 5, -0.5, 0, TAU);
            ctx.fill();
          }
          if (sp.bandColor) {
            ctx.fillStyle = sp.bandColor;
            ctx.beginPath();
            ctx.ellipse(9, -5, 7.5, 2.2, -0.55, 0, TAU);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.stroke(FOREWING);

        // Ala posterior
        ctx.fillStyle = sp.midColor;
        ctx.fill(HINDWING);
        if (sp.bandColor) {
          ctx.save();
          ctx.clip(HINDWING);
          ctx.fillStyle = sp.bandColor;
          ctx.beginPath();
          ctx.ellipse(8, 13, 8, 2.4, -0.25, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        ctx.stroke(HINDWING);

        // Manchas
        ctx.fillStyle = sp.spotColor;
        ctx.beginPath();
        ctx.arc(15, -8, 1.4, 0, TAU);
        ctx.moveTo(10.2, 7);
        ctx.arc(9, 7, 1.2, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // Cuerpo y antenas
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.ellipse(0, 1, 1.5, 7.5, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-0.5, -6);
      ctx.quadraticCurveTo(-2, -10, -3.5, -12);
      ctx.moveTo(0.5, -6);
      ctx.quadraticCurveTo(2, -10, 3.5, -12);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBees() {
    for (const bee of state.bees) {
      if (bee.activeOpacity <= 0.02) continue;
      const wingSpread = 0.4 + Math.abs(Math.sin(bee.wingPhase)) * 0.6;

      ctx.save();
      ctx.globalAlpha = clamp(bee.activeOpacity, 0, 1);
      ctx.translate(bee.x, bee.y);
      ctx.scale(bee.vx < 0 ? -1 : 1, 1);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-2, -4 * wingSpread, 4.5, 2.2, -0.4, 0, TAU);
      ctx.ellipse(2, -4 * wingSpread, 4.5, 2.2, 0.4, 0, TAU);
      ctx.fill();

      // Abeja melífera: tono ámbar con bandas oscuras
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.8, 3.1, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-2.4, -2.8, 1.3, 5.6);
      ctx.fillRect(0.4, -2.8, 1.3, 5.6);
      ctx.beginPath();
      ctx.arc(4.6, -0.3, 1.9, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDragonflies() {
    for (const df of state.dragonflies) {
      if (df.activeOpacity <= 0.02) continue;
      const v = df.variant;
      const wingFlutter = Math.sin(df.wingPhase) * 0.25;

      ctx.save();
      ctx.globalAlpha = clamp(df.activeOpacity, 0, 1);
      ctx.translate(df.x, df.y);
      ctx.rotate(df.heading);
      ctx.scale(df.scale, df.scale);

      ctx.fillStyle = 'rgba(224, 242, 254, 0.5)';
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.lineWidth = 0.7;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.ellipse(11, -3, 12, 2.3, -0.18 + wingFlutter, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(10, 2, 10.5, 2.1, 0.16 - wingFlutter, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = v.abdomen;
      ctx.beginPath();
      ctx.ellipse(0, 8, v.abdomenWidth, 11, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = v.thorax;
      ctx.beginPath();
      ctx.ellipse(0, -3, 2.7, 4.2, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = v.eye;
      ctx.beginPath();
      ctx.arc(-1.6, -7.2, 1.6, 0, TAU);
      ctx.arc(1.6, -7.2, 1.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLadybugs() {
    for (const lb of state.ladybugs) {
      if (lb.activeOpacity <= 0.02) continue;
      const wingBlur = 0.5 + Math.abs(Math.sin(lb.wingPhase)) * 0.5;

      ctx.save();
      ctx.globalAlpha = clamp(lb.activeOpacity, 0, 1);
      ctx.translate(lb.x, lb.y);
      ctx.rotate(lb.heading);
      ctx.scale(lb.scale, lb.scale);

      ctx.fillStyle = `rgba(248, 250, 252, ${(0.45 * wingBlur).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(-6, 1, 6.5, 2.6, -0.35, 0, TAU);
      ctx.ellipse(6, 1, 6.5, 2.6, 0.35, 0, TAU);
      ctx.fill();

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * 0.38);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.ellipse(side * 2.4, 1.5, 3.2, 5.2, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(side * 2.2, 0, 0.9, 0, TAU);
        ctx.arc(side * 2.8, 3, 0.8, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(0, -4.5, 2.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawRobinsAndHoverflies() {
    for (const rb of state.robins) {
      if (rb.activeOpacity <= 0.02) continue;
      const tailAngle = Math.sin(rb.tailBobPhase) * 0.14;
      const wingBeat = rb.state === 'flying' ? Math.sin(rb.wingPhase) * 9 : 0;

      ctx.save();
      ctx.globalAlpha = clamp(rb.activeOpacity, 0, 1);
      ctx.translate(rb.x, rb.y);
      ctx.scale(rb.facing * rb.scale, rb.scale);

      // Patas cuando está posado
      if (rb.state === 'perched') {
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-1, 6); ctx.lineTo(-2, 10);
        ctx.moveTo(2, 6); ctx.lineTo(2, 10);
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(tailAngle);
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-16, -4);
      ctx.lineTo(-15, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.5, 7.2, -0.15, 0, TAU);
      ctx.fill();

      // Vientre blanquecino y pecho anaranjado
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.ellipse(1.5, 3.5, 6, 3.4, 0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(4.5, -1, 5.6, 5.4, 0.1, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.arc(6.5, -5.5, 4.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(8.4, -4.4, 2.6, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(8.2, -6.6, 1.1, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(10.8, -6.4);
      ctx.lineTo(14.5, -5.4);
      ctx.lineTo(10.8, -4.5);
      ctx.closePath();
      ctx.fill();

      if (rb.state === 'flying') {
        ctx.fillStyle = '#57534e';
        ctx.beginPath();
        ctx.ellipse(-1, -3 - Math.abs(wingBeat) * 0.4, 7.5, 3.2 + Math.abs(wingBeat) * 0.35, -0.3, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    // Sírfidos: abdomen rayado amarillo y negro
    for (const hf of state.hoverflies) {
      if (hf.activeOpacity <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = clamp(hf.activeOpacity * 0.9, 0, 1);
      ctx.translate(hf.x, hf.y);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-1.2, -1.6, 2.4, 1, -0.5, 0, TAU);
      ctx.ellipse(1.2, -1.6, 2.4, 1, 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.8, 1.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-0.9, -1.3, 0.7, 2.6);
      ctx.fillRect(0.7, -1.3, 0.7, 2.6);
      ctx.restore();
    }
  }

  function drawNightFauna() {
    for (const ff of state.fireflies) {
      if (ff.activeOpacity <= 0.02) continue;
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(ff.phase));
      const alpha = clamp(ff.activeOpacity * pulse, 0, 1);
      if (alpha < 0.04) continue;
      ctx.globalAlpha = alpha;
      ctx.drawImage(fireflySprite, ff.x - 12, ff.y - 12, 24, 24);
    }
    ctx.globalAlpha = 1;

    for (const m of state.moths) {
      if (m.activeOpacity <= 0.02) continue;
      const open = 0.25 + Math.abs(Math.sin(m.wingPhase)) * 0.75;

      ctx.save();
      ctx.globalAlpha = clamp(m.activeOpacity * 0.9, 0, 1);
      ctx.translate(m.x, m.y);
      ctx.scale(m.scale, m.scale);
      ctx.fillStyle = '#d6d3d1';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * open, 1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(10, -11, 16, -4, 11, 3);
        ctx.bezierCurveTo(7, 8, 2, 6, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#a8a29e';
      ctx.beginPath();
      ctx.ellipse(0, 1, 1.3, 5.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticlesAndLighting() {
    const season = state.currentSeason;
    const sky = state.sky;
    const pType = season.particleType;

    if (pType === 'leaves') {
      ctx.fillStyle = rgbToCss(season.particleColor, 0.7);
    }
    for (const p of state.particles) {
      if (pType === 'leaves') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 2.3, p.r * 1.1, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (pType === 'mist') {
        ctx.fillStyle = rgbToCss(season.particleColor, p.alpha * 0.18);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = rgbToCss(season.particleColor, p.alpha * sky.lightFactor);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    drawFrostGlints();

    if (state.pointer.breezeEnergy > 0.04) {
      const r = (state.width < 640 ? 75 : 100) * state.pointer.breezeEnergy;
      const touchGrad = ctx.createRadialGradient(state.pointer.x, state.pointer.y, 4, state.pointer.x, state.pointer.y, r);
      touchGrad.addColorStop(0, `rgba(255, 251, 235, ${(0.22 * state.pointer.breezeEnergy).toFixed(3)})`);
      touchGrad.addColorStop(1, 'rgba(255, 251, 235, 0)');
      ctx.fillStyle = touchGrad;
      ctx.beginPath();
      ctx.arc(state.pointer.x, state.pointer.y, r, 0, TAU);
      ctx.fill();
    }

    if (season.frostAlpha > 0.01) {
      const frostGrad = ctx.createLinearGradient(0, state.height * 0.84, 0, state.height);
      frostGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
      frostGrad.addColorStop(1, `rgba(224, 242, 254, ${season.frostAlpha.toFixed(3)})`);
      ctx.fillStyle = frostGrad;
      ctx.fillRect(0, state.height * 0.84, state.width, state.height * 0.16);
    }

    if (sky.nightFactor > 0.02) {
      ctx.fillStyle = `rgba(6, 12, 28, ${(sky.nightFactor * 0.5).toFixed(3)})`;
      ctx.fillRect(0, 0, state.width, state.height);
    }
  }

  // =========================================================================
  // VEGETACIÓN Y FAUNA AÑADIDAS (romero, cardos, almendros, laguna, aves)
  // =========================================================================
  function almondBloomForDoy(doy) {
    // Los almendros manchegos florecen de finales de enero a primeros de marzo
    return smoothstep(15, 32, doy) * (1 - smoothstep(62, 82, doy));
  }

  function drawShrubs(layerIdx) {
    const season = state.currentSeason;
    const baseRgb = parseCssColor(season.shrubColor);
    const hi = rgbToCss(lerpRgb(baseRgb, [150, 175, 140], 0.35));
    const nFlowers = Math.round(26 * season.romeroBloom);
    for (const sh of state.shrubs) {
      if (sh.layer !== layerIdx) continue;
      const dx = Math.sin(state.time * 1.6 + sh.phase) * 1.2 * state.effectiveWind;
      ctx.save();
      ctx.translate(sh.x + dx, sh.baseY);
      ctx.fillStyle = season.shrubColor;
      ctx.beginPath();
      for (const p of sh.puffs) { ctx.moveTo(p.dx + p.r, p.dy); ctx.arc(p.dx, p.dy, p.r, 0, TAU); }
      ctx.fill();
      ctx.fillStyle = hi;
      ctx.beginPath();
      for (const p of sh.puffs) {
        const cx = p.dx - p.r * 0.2, cy = p.dy - p.r * 0.25, rr = p.r * 0.55;
        ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr, 0, TAU);
      }
      ctx.fill();
      if (nFlowers > 0) {
        ctx.fillStyle = '#8ea2f2';
        for (let i = 0; i < nFlowers; i++) {
          const f = sh.flowers[i];
          ctx.fillRect(f.x - 1.1, f.y - 1.1, 2.2, 2.2);
        }
      }
      ctx.restore();
    }
  }

  function drawThistles() {
    const season = state.currentSeason;
    const sz = 3.4 * (state.meadowScale || 1) * season.thistleScale;
    const bloom = season.thistleBloom;
    const tuft = season.thistleTuft;
    for (const b of state.thistles) {
      ctx.save();
      ctx.translate(b.tipX, b.tipY);
      ctx.rotate((b.bend || 0) * 0.3);
      ctx.fillStyle = season.thistleColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 0.75, sz, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = season.thistleColor;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (const k of [-1, 1]) {
        ctx.moveTo(k * sz * 0.6, 0); ctx.lineTo(k * sz * 1.3, -sz * 0.3);
        ctx.moveTo(k * sz * 0.6, sz * 0.5); ctx.lineTo(k * sz * 1.2, sz * 0.75);
      }
      ctx.stroke();
      if (bloom > 0.02) {
        ctx.globalAlpha = bloom;
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.ellipse(0, -sz * 0.95, sz * 0.8, sz * 0.55, 0, 0, TAU);
        ctx.fill();
      }
      if (tuft > 0.02) {
        ctx.globalAlpha = tuft * 0.8;
        ctx.fillStyle = '#ece3cf';
        ctx.beginPath();
        ctx.ellipse(0, -sz * 0.95, sz * 0.65, sz * 0.45, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawAlmonds() {
    const season = state.currentSeason;
    const bloom = state.almondBloom || 0;
    for (const t of state.almonds) {
      ctx.save();
      const sway = Math.sin(state.time * 1.2 + t.phase) * 0.012 * state.effectiveWind;
      ctx.translate(t.x, t.baseY);
      ctx.rotate(sway);
      ctx.translate(-t.x, -t.baseY);
      ctx.strokeStyle = '#4a3a2e';
      ctx.lineCap = 'round';
      for (const sg of t.segs) {
        ctx.lineWidth = Math.max(1, sg.w);
        ctx.beginPath();
        ctx.moveTo(sg.x1, sg.y1);
        ctx.lineTo(sg.x2, sg.y2);
        ctx.stroke();
      }
      const leafA = season.treeLeafAlpha * (1 - bloom * 0.7);
      if (leafA > 0.02) {
        ctx.globalAlpha = leafA;
        ctx.fillStyle = season.treeLeafColor;
        ctx.beginPath();
        for (const p of t.puffs) { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, TAU); }
        ctx.fill();
      }
      if (bloom > 0.02) {
        ctx.globalAlpha = bloom * 0.95;
        ctx.fillStyle = '#fdf2f8';
        ctx.beginPath();
        for (const p of t.puffs) { ctx.moveTo(p.x + p.r * 1.05, p.y); ctx.arc(p.x, p.y, p.r * 1.05, 0, TAU); }
        ctx.fill();
        ctx.fillStyle = '#f9a8d4';
        for (const d of t.dots) ctx.fillRect(d.x - 1.1, d.y - 1.1, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  function drawFinches() {
    const fl = state.finchFlock;
    if (!fl || fl.alpha < 0.02) return;
    ctx.save();
    ctx.globalAlpha = clamp(fl.alpha, 0, 1);
    for (const b of fl.birds) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.facing * fl.scale, fl.scale);
      // Cola
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(-4, -1); ctx.lineTo(-9.5, -3); ctx.lineTo(-9, 0.5);
      ctx.closePath();
      ctx.fill();
      // Cuerpo pardo y vientre claro
      ctx.fillStyle = '#d4b08a';
      ctx.beginPath();
      ctx.ellipse(0, -1, 5.2, 3.6, -0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.ellipse(1, 0.8, 3.6, 2, 0, 0, TAU);
      ctx.fill();
      // Ala negra con banda amarilla
      if (b.flying) {
        const f = Math.sin(b.wingPhase);
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.ellipse(-1, -3 - f * 3, 4.5, 1.8 + Math.abs(f) * 1.5, -0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3, -3.6 - f * 3, 4, 1.3);
      } else {
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.ellipse(-1.2, -1.6, 3.8, 1.9, -0.15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3.2, -2, 4.2, 1.2);
      }
      // Cabeza blanca, capucha negra y cara roja
      ctx.fillStyle = '#f5f5f4';
      ctx.beginPath();
      ctx.arc(4.4, -3.6, 2.7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(3.6, -4.4, 2.3, Math.PI * 0.9, Math.PI * 1.95);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(5.9, -3.6, 1.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e7d3b0';
      ctx.beginPath();
      ctx.moveTo(7, -4.2); ctx.lineTo(9, -3.4); ctx.lineTo(7, -2.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFrostGlints() {
    const season = state.currentSeason;
    const frost = clamp(season.frostAlpha / 0.1, 0, 1);
    if (frost < 0.02 || !state.glints) return;
    const sunUp = smoothstep(0, 10, state.solar.elevation);
    const morning = state.solar.azimuth < 190 ? 1 : 0.35;
    const g = frost * sunUp * morning;
    if (g < 0.02) return;
    ctx.fillStyle = '#ffffff';
    for (const gl of state.glints) {
      const tw = Math.pow(Math.max(0, Math.sin(state.time * gl.speed + gl.phase)), 6);
      const a = g * tw;
      if (a < 0.05) continue;
      ctx.globalAlpha = a;
      const x = gl.blade.tipX, y = gl.blade.tipY, len = 3.5;
      ctx.fillRect(x - len, y - 0.5, len * 2, 1);
      ctx.fillRect(x - 0.5, y - len, 1, len * 2);
    }
    ctx.globalAlpha = 1;
  }

  function initExtraFauna() {
    const w = state.width;
    const isMobile = w < 640;
    const L = state.lagoon;
    state.flamingos = Array.from({ length: isMobile ? 5 : 7 }, () => ({
      x: L.cx + rand(-0.65, 0.65) * L.rx, y: L.cy, fy: rand(-0.35, 0.45),
      facing: Math.random() < 0.5 ? -1 : 1,
      feeding: Math.random() < 0.5, oneLeg: Math.random() < 0.2,
      timer: rand(2, 6), walk: 0, alpha: 0
    }));

    state.flock = null;
    state.flockTimer = rand(3, 8);

    const n = isMobile ? 6 : 9;
    state.finchFlock = {
      birds: Array.from({ length: n }, () => ({
        x: 0, y: 0, sx: 0, sy: 0, blade: null, delay: rand(0, 0.25),
        wingPhase: rand(0, TAU), facing: Math.random() < 0.5 ? -1 : 1, hopTimer: rand(1, 4), flying: false
      })),
      mode: 'perched', timer: rand(2, 5), progress: 1, duration: 1.6, alpha: 0,
      scale: isMobile ? 0.85 : 1
    };
    assignFinchPerches(rand(0.2, 0.8) * w);
    for (const b of state.finchFlock.birds) { b.x = b.blade.tipX; b.y = b.blade.tipY - 2; }
  }

  // Los jilgueros prefieren posarse en cardos
  function assignFinchPerches(tx) {
    const fl = state.finchFlock;
    const blades = state.grassLayers[2];
    const near = (b) => Math.abs(b.x - tx) < 120;
    const th = state.thistles.filter(near).sort(() => Math.random() - 0.5);
    const others = blades.filter(b => near(b) && !b.isThistle && !b.isFlower);
    fl.birds.forEach((bird, i) => {
      bird.blade = th[i]
        || others[Math.floor(Math.random() * others.length)]
        || blades[Math.floor(Math.random() * blades.length)];
    });
  }

  function spawnFlock(type) {
    const w = state.width, h = state.height;
    const birds = [];
    if (type === 'crane') {
      const n = randInt(7, 13);
      for (let i = 0; i < n; i++) {
        const k = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
        birds.push({ dx: -k * 18, dy: side * k * 9 + rand(-1.5, 1.5), phase: rand(0, TAU) });
      }
    } else {
      const n = randInt(14, 22);
      for (let i = 0; i < n; i++) birds.push({ dx: rand(-70, 70), dy: rand(-22, 22), phase: rand(0, TAU), wob: rand(0, TAU) });
    }
    // Grullas: hacia el suroeste en otoño, de vuelta al noreste a final del invierno
    const dir = type === 'crane'
      ? (state.currentSeason.primaryKey === 'winter' ? -1 : 1)
      : (Math.random() < 0.5 ? -1 : 1);
    state.flock = {
      type, birds, dir,
      x: dir > 0 ? -40 : w + 40,
      y: rand(0.1, 0.28) * h,
      speed: type === 'crane' ? rand(36, 46) : rand(50, 62),
      scale: w < 640 ? 0.8 : 1,
      alpha: 0
    };
  }

  function updateExtraFauna(dt, dayFactor, isAttracting, fx, fy, weights) {
    const w = state.width;

    // Flamencos en la laguna
    const L = state.lagoon;
    for (const f of state.flamingos) {
      f.alpha = lerp(f.alpha, weights.flamingos, dt * 1.5);
      f.timer -= dt;
      if (f.timer <= 0) {
        f.timer = rand(3, 7);
        if (Math.random() < 0.5) { f.feeding = !f.feeding; f.walk = 0; }
        else { f.walk = (Math.random() < 0.5 ? -1 : 1) * rand(2, 5); f.facing = Math.sign(f.walk); }
      }
      f.x += f.walk * dt;
      const lim = L.rx2 * 0.72;
      if (f.x < L.cx - lim || f.x > L.cx + lim) {
        f.walk = -f.walk;
        f.x = clamp(f.x, L.cx - lim, L.cx + lim);
        if (f.walk) f.facing = Math.sign(f.walk);
      }
      f.y = L.cy + f.fy * L.ry2;
    }

    // Bandadas de grullas y avefrías
    if (state.flock) {
      const f = state.flock;
      const wType = f.type === 'crane' ? weights.cranes : weights.lapwings;
      f.alpha = lerp(f.alpha, dayFactor * (wType > 0.05 ? 1 : 0), dt * 1.5);
      f.x += f.dir * f.speed * dt;
      for (const b of f.birds) b.phase += dt * (f.type === 'crane' ? 3.2 : 9);
      if ((f.dir > 0 && f.x - 220 > w) || (f.dir < 0 && f.x + 220 < 0)) {
        state.flock = null;
        state.flockTimer = rand(12, 26);
      }
    } else {
      state.flockTimer -= dt;
      if (state.flockTimer <= 0) {
        const cw = weights.cranes * dayFactor, lw = weights.lapwings * dayFactor;
        if (cw + lw > 0.2) spawnFlock(Math.random() * (cw + lw) < cw ? 'crane' : 'lapwing');
        else state.flockTimer = 4;
      }
    }

    // Bando de jilgueros
    const fl = state.finchFlock;
    if (!fl) return;
    fl.alpha = lerp(fl.alpha, dayFactor * weights.finches, dt * 2);
    if (fl.alpha < 0.01) return;
    if (fl.mode === 'perched') {
      fl.timer -= dt;
      let avgX = 0;
      for (const b of fl.birds) {
        b.x = b.blade.tipX;
        b.y = b.blade.tipY - 2;
        avgX += b.x;
        b.hopTimer -= dt;
        if (b.hopTimer <= 0) { b.hopTimer = rand(1, 4); b.facing *= -1; }
      }
      avgX /= fl.birds.length;
      if (isAttracting && fl.timer > 0.4 && Math.abs(avgX - fx) > 130) fl.timer = 0.3;
      if (fl.timer <= 0) {
        const tx = isAttracting ? clamp(fx + rand(-50, 50), 40, w - 40) : rand(0.1, 0.9) * w;
        for (const b of fl.birds) { b.sx = b.x; b.sy = b.y; }
        assignFinchPerches(tx);
        fl.mode = 'flying';
        fl.progress = 0;
        fl.duration = clamp(Math.abs(tx - avgX) / 170, 1.1, 2.6);
      }
    } else {
      fl.progress += dt / fl.duration;
      let done = true;
      for (const b of fl.birds) {
        const p = clamp(fl.progress * 1.25 - b.delay, 0, 1);
        if (p < 1) done = false;
        const tx = b.blade.tipX, ty = b.blade.tipY - 2;
        const e = p * p * (3 - 2 * p);
        b.x = lerp(b.sx, tx, e);
        b.y = lerp(b.sy, ty, e) - Math.sin(p * Math.PI) * 55 - Math.abs(Math.sin(p * Math.PI * 5)) * 7;
        b.facing = tx >= b.sx ? 1 : -1;
        b.wingPhase += dt * 28;
        b.flying = p > 0 && p < 1;
      }
      if (done) {
        fl.mode = 'perched';
        fl.timer = isAttracting ? rand(1.5, 2.5) : rand(3, 7);
        for (const b of fl.birds) b.flying = false;
      }
    }
  }

  function render() {
    drawSkyAndSun();
    drawCloudsAndHills();

    drawGrassLayer(0);
    drawAlmonds();
    drawGrassLayer(1);
    drawFlowersForLayer(1);
    drawGrassLayer(2);
    drawFlowersForLayer(2);

    drawButterflies();
    drawBees();
    drawDragonflies();
    drawLadybugs();
    drawRobinsAndHoverflies();
    drawFinches();

    drawGrassLayer(3);
    drawFlowersForLayer(3);
    drawParticlesAndLighting();

    // Las luciérnagas brillan por encima del velo nocturno
    drawNightFauna();
  }

  // =========================================================================
  // 10. BUCLE Y EVENTOS
  // =========================================================================
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = false;
  let rafId = 0;
  let staticTimer = 0;

  function loop(timestamp) {
    rafId = 0;
    if (!running) return;
    if (reducedMotion) {
      // Imagen fija: se actualiza el cielo cada medio minuto, sin animación
      update(0.016);
      render();
      staticTimer = setTimeout(() => { if (running) rafId = requestAnimationFrame(loop); }, 30000);
      return;
    }
    // Detrás de los menús basta con unos 30 fotogramas por segundo (ahorra batería)
    if (state.mode === 'calm' && state.lastTimestamp && timestamp - state.lastTimestamp < 30) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);
    state.lastTimestamp = timestamp;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function resumeLoop() {
    if (running || state.mode === 'off' || document.hidden) return;
    running = true;
    state.lastTimestamp = 0;
    rafId = requestAnimationFrame(loop);
  }

  function pauseLoop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    clearTimeout(staticTimer);
    rafId = 0;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseLoop(); else resumeLoop();
  });

  let offTimer = 0;
  function setMode(mode) {
    if (mode === state.mode) return;
    const prev = state.mode;
    state.mode = mode;
    clearTimeout(offTimer);
    if (mode !== 'full' && state.follower) releaseFollower();
    if (mode === 'off') {
      // Se deja terminar el desvanecimiento antes de parar la animación
      offTimer = setTimeout(() => { if (state.mode === 'off') pauseLoop(); }, 1000);
    } else {
      if (prev === 'off' && reducedMotion) { pauseLoop(); }
      resumeLoop();
    }
  }
  window.Pradera = { setMode };

  function handlePointer(clientX, clientY, isPressing) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    state.pointer.vx = clamp(x - state.pointer.x, -45, 45);
    state.pointer.vy = clamp(y - state.pointer.y, -45, 45);
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.lastActiveTime = state.time;
    if (isPressing !== undefined) state.pointer.isPressed = isPressing;
    state.pointer.breezeEnergy = Math.max(state.pointer.breezeEnergy, 0.75);
  }

  canvas.addEventListener('pointerdown', (e) => handlePointer(e.clientX, e.clientY, true));
  window.addEventListener('pointermove', (e) => {
    if ((e.pointerType === 'mouse' && e.target === canvas) || state.pointer.isPressed) handlePointer(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { state.pointer.isPressed = false; });
  window.addEventListener('pointercancel', () => { state.pointer.isPressed = false; });

  function setActive(buttons, activeBtn) {
    buttons.forEach(b => {
      const on = b === activeBtn;
      b.classList.toggle('m-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  // Estaciones
  const seasonButtons = document.querySelectorAll('.m-season-btn');
  const seasonStatusText = document.getElementById('season-status-text');
  seasonButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.season;
      setActive(seasonButtons, btn);
      if (selected === 'auto') {
        state.seasonSelection = 'auto';
        seasonStatusText.textContent = 'Sincronizada';
      } else {
        state.manualTransition = { active: true, from: state.currentSeason.primaryKey, to: selected, progress: 0 };
        state.seasonSelection = selected;
        seasonStatusText.textContent = 'Vista previa';
      }
      state.lastTelemetryUpdate = -10;
    });
  });

  // Modo de tiempo
  const timeModeButtons = document.querySelectorAll('.m-timemode-btn');
  timeModeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.timeMode = btn.dataset.timemode;
      if (state.timeMode === 'realtime') state.simMinutesOffset = 0;
      setActive(timeModeButtons, btn);
      state.lastTelemetryUpdate = -10;
    });
  });

  // Atracción
  const attractBtn = document.getElementById('attract-toggle-btn');
  attractBtn.addEventListener('click', () => {
    state.attractEnabled = !state.attractEnabled;
    attractBtn.setAttribute('aria-checked', String(state.attractEnabled));
  });

  // Viento
  const windSlider = document.getElementById('wind-slider');
  const windValue = document.getElementById('wind-value');
  windSlider.addEventListener('input', (e) => {
    state.windMultiplier = parseFloat(e.target.value);
    windValue.textContent = Math.abs(state.windMultiplier - 1.0) < 0.06
      ? 'Estacional'
      : `${Math.round(state.windMultiplier * 100)} %`;
  });

  // Colapsar panel
  const collapseBtn = document.getElementById('collapse-panel-btn');
  const panelBody = document.getElementById('panel-body');
  const collapseLabel = document.getElementById('collapse-label');
  const chevronIcon = document.getElementById('chevron-icon');
  let isCollapsed = false;
  function setCollapsed(value) {
    isCollapsed = value;
    collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
    panelBody.classList.toggle('m-hidden', isCollapsed);
    collapseLabel.textContent = isCollapsed ? 'Ajustes' : 'Ocultar';
    chevronIcon.style.transform = isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
  }
  collapseBtn.addEventListener('click', () => setCollapsed(!isCollapsed));
  // En móviles el panel empieza plegado para dejar ver la pradera
  setCollapsed(true); // en la portada el panel empieza plegado

  // Ocultar toda la interfaz
  const toggleUiBtn = document.getElementById('toggle-ui-btn');
  const controlPanel = document.getElementById('control-panel');
  const titleBadge = document.getElementById('title-badge');
  const iconEyeOpen = document.getElementById('icon-eye-open');
  const iconEyeClosed = document.getElementById('icon-eye-closed');
  let isUiHidden = false;
  toggleUiBtn.addEventListener('click', () => {
    isUiHidden = !isUiHidden;
    toggleUiBtn.setAttribute('aria-pressed', String(isUiHidden));
    toggleUiBtn.setAttribute('aria-label', isUiHidden ? 'Mostrar interfaz' : 'Ocultar interfaz');
    controlPanel.classList.toggle('m-hud-hidden', isUiHidden);
    titleBadge.classList.toggle('m-fade-out', isUiHidden);
    iconEyeOpen.classList.toggle('m-hidden', isUiHidden);
    iconEyeClosed.classList.toggle('m-hidden', !isUiHidden);
  });

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(handleResize, 120);
  });

  function start() {
    updateEnvironment(0);   // estación y sol reales antes de crear la fauna
    handleResize();
    render();
    resumeLoop();
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
