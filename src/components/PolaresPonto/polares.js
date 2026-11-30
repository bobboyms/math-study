// Ferramentas comuns às figuras da lição 9.46 Coordenadas polares.

export const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--ifm-color-emphasis-700)');

// Número com vírgula, em LaTeX ('2{,}5') e em texto ('2,5'). Tira o "-0".
export function num(v, d = 2) {
  const r = Number(Number(v).toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
}
export function numText(v, d = 2) {
  const r = Number(Number(v).toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−');
}

// Par de coordenadas na notação da casa: vírgula se nenhuma coordenada tem
// decimal, ponto e vírgula se alguma tem.
export function pairTex(a, b, d = 2) {
  const x = num(a, d);
  const y = num(b, d);
  const sep = x.includes('{,}') || y.includes('{,}') ? ';\\ ' : ',\\ ';
  return `(${x}${sep}${y})`;
}

// Caminho de um "retângulo polar" (setor de anel) a ≤ r ≤ b, t1 ≤ θ ≤ t2,
// amostrado em pontos; P converte (x, y) da matemática para a tela.
export function sectorPath(P, a, b, t1, t2, k = 48) {
  const pts = [];
  for (let i = 0; i <= k; i += 1) {
    const t = t1 + ((t2 - t1) * i) / k;
    pts.push(P([b * Math.cos(t), b * Math.sin(t)]));
  }
  for (let i = k; i >= 0; i -= 1) {
    const t = t1 + ((t2 - t1) * i) / k;
    pts.push(P([a * Math.cos(t), a * Math.sin(t)]));
  }
  return `M ${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' L ')} Z`;
}

// Arco de raio r de t1 a t2 (anti-horário), amostrado.
export function arcPts(P, r, t1, t2, k = 40, c = [0, 0]) {
  const pts = [];
  for (let i = 0; i <= k; i += 1) {
    const t = t1 + ((t2 - t1) * i) / k;
    pts.push(P([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]));
  }
  return `M ${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' L ')}`;
}

// Ângulo em [0, 2π) a partir do atan2.
export const angle0 = (x, y) => {
  const a = Math.atan2(y, x);
  return a < 0 ? a + 2 * Math.PI : a;
};

// Ângulo como múltiplo de π, quando é um múltiplo "bonito" (denominador até 12).
export function piTex(t) {
  if (t < 0) {
    const p = piTex(-t);
    return p === null ? null : `-${p}`;
  }
  const q = t / Math.PI;
  for (let den = 1; den <= 12; den += 1) {
    const n = Math.round(q * den);
    if (Math.abs(q * den - n) < 1e-6) {
      if (n === 0) return '0';
      const g = gcd(n, den);
      const nn = n / g;
      const dd = den / g;
      const top = nn === 1 ? '\\pi' : `${nn}\\pi`;
      return dd === 1 ? top : `\\frac{${top}}{${dd}}`;
    }
  }
  return null;
}
function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

// Integral de e^{-x²} de -a a a, por Simpson (o JavaScript não tem erf).
export function gaussI(a, n = 400) {
  const h = (2 * a) / n;
  let s = 0;
  for (let i = 0; i <= n; i += 1) {
    const x = -a + i * h;
    const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    s += w * Math.exp(-x * x);
  }
  return (s * h) / 3;
}
