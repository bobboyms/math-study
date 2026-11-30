// Contas comuns ao MapaDeNivel e à Superficie3D (Cálculo 2).
//
// Tudo aqui trabalha numa grade retangular de amostras de f(x, y). Um valor
// que não é número finito (NaN, Infinity, ou f que lança erro) marca um ponto
// fora do domínio: a curva de nível para ali, e a superfície não é desenhada.

// Valor de f num ponto, ou NaN quando o ponto está fora do domínio.
export function safe(f, x, y) {
  let v;
  try {
    v = f(x, y);
  } catch (e) {
    return NaN;
  }
  return typeof v === 'number' && Number.isFinite(v) ? v : NaN;
}

// Amostras de f numa grade de nx × ny células (nx + 1 por ny + 1 pontos).
// V[i][j] = f(xs[i], ys[j]).
export function sampleGrid(f, xr, yr, nx, ny) {
  const xs = [];
  const ys = [];
  for (let i = 0; i <= nx; i += 1) xs.push(xr[0] + ((xr[1] - xr[0]) * i) / nx);
  for (let j = 0; j <= ny; j += 1) ys.push(yr[0] + ((yr[1] - yr[0]) * j) / ny);
  const V = xs.map((x) => ys.map((y) => safe(f, x, y)));
  return {xs, ys, V, nx, ny};
}

// Menor e maior valor finito da grade.
export function gridRange(grid) {
  let lo = Infinity;
  let hi = -Infinity;
  grid.V.forEach((col) =>
    col.forEach((v) => {
      if (Number.isFinite(v)) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }),
  );
  return [lo, hi];
}

// Ponto do segmento de A até B em que a interpolação linear vale c. A ordem
// dos extremos é fixada (o menor primeiro), para que as duas células vizinhas
// que dividem a aresta calculem exatamente o mesmo ponto: é isso que deixa
// juntar os pedaços da curva depois.
function edgePoint(A, va, B, vb, c) {
  if (A[0] > B[0] || (A[0] === B[0] && A[1] > B[1])) return edgePoint(B, vb, A, va, c);
  const t = (c - va) / (vb - va);
  return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
}

// Quadrados que andam (marching squares): os segmentos da curva f = c.
// No caso ambíguo (dois cantos opostos acima e dois abaixo), decide o valor do
// centro. Uma célula com algum canto fora do domínio é pulada, a não ser que
// a função `f` seja dada: aí a célula é recortada pela borda do domínio e a
// curva vai até perto dela.
export function isoSegments(grid, c, f) {
  const {xs, ys, V, nx, ny} = grid;
  const segs = [];
  for (let i = 0; i < nx; i += 1) {
    for (let j = 0; j < ny; j += 1) {
      const v = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]];
      const P = [
        [xs[i], ys[j]],
        [xs[i + 1], ys[j]],
        [xs[i + 1], ys[j + 1]],
        [xs[i], ys[j + 1]],
      ];
      const flags = v.map(Number.isFinite);
      if (!flags.every(Boolean)) {
        if (!f || !flags.some(Boolean)) continue;
        const ok = (x, y) => Number.isFinite(safe(f, x, y));
        const poly = clipByPredicate(P, ok, flags);
        const pv = poly.map((p) => {
          const k = P.indexOf(p);
          return k >= 0 ? v[k] : safe(f, p[0], p[1]);
        });
        const hits = [];
        for (let k = 0; k < poly.length; k += 1) {
          const a = pv[k];
          const b = pv[(k + 1) % poly.length];
          if (Number.isFinite(a) && Number.isFinite(b) && a < c !== b < c) {
            hits.push(edgePoint(poly[k], a, poly[(k + 1) % poly.length], b, c));
          }
        }
        if (hits.length === 2) segs.push(hits);
        else if (hits.length === 4) segs.push([hits[0], hits[1]], [hits[2], hits[3]]);
        continue;
      }
      const cross = [];
      for (let k = 0; k < 4; k += 1) {
        const a = v[k];
        const b = v[(k + 1) % 4];
        if (a < c !== b < c) cross.push(edgePoint(P[k], a, P[(k + 1) % 4], b, c));
        else cross.push(null);
      }
      const hits = cross.filter(Boolean);
      if (hits.length === 2) segs.push(hits);
      else if (hits.length === 4) {
        const center = (v[0] + v[1] + v[2] + v[3]) / 4;
        if (v[0] < c === center < c) {
          segs.push([cross[0], cross[1]], [cross[2], cross[3]]);
        } else {
          segs.push([cross[3], cross[0]], [cross[1], cross[2]]);
        }
      }
    }
  }
  return segs;
}

const key = (p) => `${p[0].toFixed(9)},${p[1].toFixed(9)}`;

// Junta os segmentos soltos em linhas contínuas (listas de pontos). Uma curva
// fechada sai com o primeiro ponto repetido no fim.
export function joinSegments(segs) {
  const byKey = new Map();
  segs.forEach((s, idx) => {
    s.forEach((p) => {
      const k = key(p);
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(idx);
    });
  });
  const used = new Array(segs.length).fill(false);
  const next = (p) => {
    const list = byKey.get(key(p)) || [];
    for (const idx of list) {
      if (!used[idx]) {
        used[idx] = true;
        const s = segs[idx];
        return key(s[0]) === key(p) ? s[1] : s[0];
      }
    }
    return null;
  };
  const lines = [];
  segs.forEach((s, idx) => {
    if (used[idx]) return;
    used[idx] = true;
    const line = [s[0], s[1]];
    for (let q = next(line[line.length - 1]); q; q = next(line[line.length - 1])) line.push(q);
    for (let q = next(line[0]); q; q = next(line[0])) line.unshift(q);
    lines.push(line);
  });
  return lines;
}

// Comprimento de uma linha (lista de pontos).
export const lineLength = (line) => {
  let s = 0;
  for (let k = 1; k < line.length; k += 1) s += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
  return s;
};

// Último ponto em que `ok` vale, no segmento de A (ok) até B (não ok), por
// bisseção. É assim que a borda de um domínio como x² + y² ≤ 1 sai redonda,
// e não em degraus de célula.
export function bisect(A, B, ok, iterations = 16) {
  let a = A;
  let b = B;
  for (let k = 0; k < iterations; k += 1) {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (ok(m[0], m[1])) a = m;
    else b = m;
  }
  return a;
}

// Recorta um polígono (lista de pontos) pela região em que `ok(x, y)` vale.
// `flags` traz o `ok` de cada vértice, quando já se sabe. Supõe que a borda
// da região corta cada aresta no máximo uma vez.
export function clipByPredicate(poly, ok, flags) {
  const f = flags || poly.map((p) => ok(p[0], p[1]));
  const out = [];
  for (let k = 0; k < poly.length; k += 1) {
    const A = poly[k];
    const B = poly[(k + 1) % poly.length];
    const fa = f[k];
    const fb = f[(k + 1) % poly.length];
    if (fa) out.push(A);
    if (fa !== fb) out.push(fa ? bisect(A, B, ok) : bisect(B, A, ok));
  }
  return out;
}

// Recorta um polígono com valores nos vértices ({p: [x, y], v}) pelo
// semiplano v ≥ c (above = true) ou v ≤ c (above = false), interpolando o
// valor ao longo das arestas (Sutherland–Hodgman).
export function clipByValue(poly, c, above) {
  const inside = (v) => (above ? v >= c : v <= c);
  const out = [];
  for (let k = 0; k < poly.length; k += 1) {
    const A = poly[k];
    const B = poly[(k + 1) % poly.length];
    const ia = inside(A.v);
    const ib = inside(B.v);
    if (ia) out.push(A);
    if (ia !== ib) {
      const t = (c - A.v) / (B.v - A.v);
      out.push({p: [A.p[0] + (B.p[0] - A.p[0]) * t, A.p[1] + (B.p[1] - A.p[1]) * t], v: c});
    }
  }
  return out;
}

// Gradiente por diferença central, para quando a lição não dá `grad`.
export function numericGrad(f, x, y, h = 1e-5) {
  return [(safe(f, x + h, y) - safe(f, x - h, y)) / (2 * h), (safe(f, x, y + h) - safe(f, x, y - h)) / (2 * h)];
}

// Níveis “redondos” entre lo e hi: múltiplos de um passo 1, 2, 2,5 ou 5
// vezes uma potência de 10, com cerca de `count` níveis.
export function niceLevels(lo, hi, count) {
  if (!(hi > lo)) return [];
  const raw = (hi - lo) / (count + 1);
  const p = 10 ** Math.floor(Math.log10(raw));
  // o passo redondo mais perto do passo exato (em escala logarítmica)
  const step = [1, 2, 2.5, 5, 10]
    .map((m) => m * p)
    .reduce((best, s) => (Math.abs(Math.log(s / raw)) < Math.abs(Math.log(best / raw)) ? s : best));
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v < hi - step * 1e-9; v += step) {
    const r = Number(v.toFixed(10));
    if (r > lo + step * 1e-9) out.push(r);
  }
  return out;
}

// Número para texto simples: vírgula decimal e sinal de menos tipográfico.
export function numText(value, digits = 2) {
  const rounded = Number(Number(value).toFixed(digits));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', ',').replace('-', '−');
}

// Número em LaTeX: 1.5 → '1{,}5'.
export function numTex(value, digits = 2) {
  const rounded = Number(Number(value).toFixed(digits));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', '{,}');
}

// Par na notação da casa: (3,\ 4) e (0{,}6;\ 0{,}8).
export function pairTex(p, digits = 2) {
  const a = numTex(p[0], digits);
  const b = numTex(p[1], digits);
  return `(${a}${a.includes('{,}') || b.includes('{,}') ? ';' : ','}\\ ${b})`;
}

// "=" quando o número é exato com `digits` casas, "\approx" quando não.
export const eqTex = (value, digits = 2) =>
  Math.abs(value * 10 ** digits - Math.round(value * 10 ** digits)) < 1e-6 ? '=' : '\\approx';
