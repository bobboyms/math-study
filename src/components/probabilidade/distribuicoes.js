// Contas das figuras da Probabilidade (capítulo 12): distribuições discretas,
// densidades, a erf e a escrita dos números em LaTeX com vírgula decimal.
// Os valores que os painéis mostram saem daqui; foram conferidos contra o
// scipy (Bin(20; 0,05), Poisson(4), N(0, 1), Exp(1/1000)).

// ---------------------------------------------------------------- números

// Número em LaTeX com vírgula decimal: 0.25 → '0{,}25'. Sem `fixo`, tira os
// zeros que sobram (0,5 e não 0,5000); com `fixo`, mantém as casas (0,2642).
// Inteiros com mais de quatro algarismos ganham o espaço fino dos milhares.
export function numTex(valor, casas = 4, fixo = false) {
  if (!Number.isFinite(valor)) return valor > 0 ? '+\\infty' : '-\\infty';
  let txt = Number(valor).toFixed(casas);
  if (Number(txt) === 0) txt = (0).toFixed(casas);
  if (!fixo && txt.includes('.')) txt = txt.replace(/0+$/, '').replace(/\.$/, '');
  const neg = txt.startsWith('-');
  let [int, dec] = txt.replace('-', '').split('.');
  if (int.length > 4) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return (neg ? '-' : '') + int + (dec ? `{,}${dec}` : '');
}

// '=' quando o número escrito com `casas` casas é exato, '\\approx' quando foi
// arredondado.
export function igualOuAprox(valor, casas = 4) {
  return Math.abs(valor - Number(valor.toFixed(casas))) < 1e-12 ? '=' : '\\approx';
}

// Porcentagem em LaTeX: 0.6827 → '68{,}27\\%'.
export const pctTex = (valor, casas = 2) => `${numTex(100 * valor, casas, true)}\\%`;

// Lista de parâmetros: com vírgula quando todos são inteiros, com ponto e
// vírgula quando algum tem vírgula decimal (regra da casa: (0{,}6;\ 0{,}8)).
export function parametrosTex(lista) {
  const textos = lista.map((v) => (typeof v === 'string' ? v : numTex(v, 4)));
  return textos.some((t) => t.includes('{,}')) ? textos.join(';\\ ') : textos.join(', ');
}

// Passo “redondo” para as marcas de um eixo (1, 2 ou 5 vezes potência de 10).
export function passoRedondo(amplitude, alvo = 5) {
  const bruto = amplitude / alvo;
  const p = 10 ** Math.floor(Math.log10(bruto));
  const m = bruto / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

export function marcas(inicio, fim, alvo = 5) {
  const passo = passoRedondo(fim - inicio, alvo);
  const lista = [];
  for (let v = Math.ceil(inicio / passo - 1e-9) * passo; v <= fim + 1e-9; v += passo) {
    lista.push(Number(v.toFixed(10)));
  }
  return lista;
}

// ---------------------------------------------------------------- discretas

const LN_FAT = [0];
export function lnFat(k) {
  for (let i = LN_FAT.length; i <= k; i += 1) LN_FAT[i] = LN_FAT[i - 1] + Math.log(i);
  return LN_FAT[k];
}

export function binomialPmf(n, p, k) {
  if (k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lnFat(n) - lnFat(k) - lnFat(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function poissonPmf(lambda, k) {
  if (k < 0) return 0;
  if (lambda === 0) return k === 0 ? 1 : 0;
  return Math.exp(k * Math.log(lambda) - lambda - lnFat(k));
}

export const geometricaPmf = (p, k) => (k < 1 ? 0 : (1 - p) ** (k - 1) * p);

// Massa que pode ficar de fora quando a distribuição tem infinitos valores:
// os valores são listados até a soma passar de 1 - CAUDA.
const CAUDA = 1e-13;

function momentos(valores, probs) {
  let m = 0;
  let m2 = 0;
  for (let i = 0; i < valores.length; i += 1) {
    m += valores[i] * probs[i];
    m2 += valores[i] * valores[i] * probs[i];
  }
  return {media: m, variancia: Math.max(0, m2 - m * m)};
}

// Distribuição discreta a partir da descrição.
//   {familia: 'binomial', n, p}       (ou {familia: 'binomial', n, lambda}: p = λ/n)
//   {familia: 'bernoulli', p}
//   {familia: 'geometrica', p}        tentativas até o primeiro sucesso: 1, 2, 3, …
//   {familia: 'poisson', lambda}
//   {familia: 'soma', parcela: {valores, probs}, n}   soma de n parcelas independentes
//   {valores, probs}                  dada por lista
// Devolve {valores, probs, media, variancia, tex, infinita}.
export function distribuicao(d) {
  const f = d.familia;
  if (f === 'binomial' || f === 'bernoulli') {
    const n = f === 'bernoulli' ? 1 : Math.round(d.n);
    const p = d.lambda !== undefined && f === 'binomial' ? Math.min(1, d.lambda / n) : d.p;
    const valores = [];
    const probs = [];
    for (let k = 0; k <= n; k += 1) {
      valores.push(k);
      probs.push(binomialPmf(n, p, k));
    }
    const pTex = d.lambda !== undefined && f === 'binomial' ? `\\tfrac{${numTex(d.lambda)}}{${n}}` : p;
    return {
      valores,
      probs,
      media: n * p,
      variancia: n * p * (1 - p),
      p,
      n,
      tex: f === 'bernoulli' ? `\\operatorname{Bernoulli}(${numTex(p)})` : `\\operatorname{Bin}(${parametrosTex([n, pTex])})`,
      infinita: false,
    };
  }
  if (f === 'geometrica' || f === 'poisson') {
    const valores = [];
    const probs = [];
    let soma = 0;
    let k = f === 'geometrica' ? 1 : 0;
    const centro = f === 'geometrica' ? 1 / d.p : d.lambda;
    while ((soma < 1 - CAUDA || k <= centro) && k < 100000) {
      const pk = f === 'geometrica' ? geometricaPmf(d.p, k) : poissonPmf(d.lambda, k);
      valores.push(k);
      probs.push(pk);
      soma += pk;
      k += 1;
    }
    return f === 'geometrica'
      ? {valores, probs, media: 1 / d.p, variancia: (1 - d.p) / (d.p * d.p), p: d.p, tex: `\\operatorname{Geom}(${numTex(d.p)})`, infinita: true}
      : {valores, probs, media: d.lambda, variancia: d.lambda, lambda: d.lambda, tex: `\\operatorname{Poisson}(${numTex(d.lambda)})`, infinita: true};
  }
  if (f === 'soma') {
    const pv = d.parcela.valores;
    const pp = d.parcela.probs;
    const lo = Math.min(...pv);
    const hi = Math.max(...pv);
    const base = new Array(hi - lo + 1).fill(0);
    pv.forEach((v, i) => {
      base[Math.round(v) - lo] += pp[i];
    });
    let atual = [1];
    const n = Math.round(d.n);
    for (let j = 0; j < n; j += 1) {
      const nova = new Array(atual.length + base.length - 1).fill(0);
      for (let i = 0; i < atual.length; i += 1) {
        if (atual[i] === 0) continue;
        for (let m = 0; m < base.length; m += 1) nova[i + m] += atual[i] * base[m];
      }
      atual = nova;
    }
    const valores = atual.map((_, i) => n * lo + i);
    const {media, variancia} = momentos(valores, atual);
    return {valores, probs: atual, media, variancia, n, tex: d.tex ?? `S_{${n}}`, infinita: false};
  }
  const valores = d.valores.slice();
  const probs = d.probs.slice();
  const {media, variancia} = momentos(valores, probs);
  return {valores, probs, media, variancia, tex: d.tex ?? null, infinita: false};
}

// Um evento sobre os valores de X:
//   {de, ate}  (qualquer um dos dois pode faltar: X ≥ de, X ≤ ate)
//   [v1, v2, …] lista de valores
//   (x) => booleano
export function noEvento(evento, x) {
  if (!evento) return false;
  if (typeof evento === 'function') return evento(x);
  if (Array.isArray(evento)) return evento.some((v) => Math.abs(v - x) < 1e-9);
  const de = evento.de ?? -Infinity;
  const ate = evento.ate ?? Infinity;
  return x >= de - 1e-9 && x <= ate + 1e-9;
}

export function probEvento(dist, evento) {
  let s = 0;
  dist.valores.forEach((v, i) => {
    if (noEvento(evento, v)) s += dist.probs[i];
  });
  return s;
}

// LaTeX do evento, quando o autor não deu um: P(X ≥ 2), P(X = 0), P(1 ≤ X ≤ 3).
export function eventoTex(evento, nome = 'X') {
  if (!evento || typeof evento === 'function') return `P(${nome} \\in A)`;
  if (Array.isArray(evento)) return `P(${nome} \\in \\{${evento.map((v) => numTex(v)).join(', ')}\\})`;
  const {de, ate} = evento;
  if (de !== undefined && ate !== undefined) {
    if (de === ate) return `P(${nome} = ${numTex(de)})`;
    return `P(${numTex(de)} \\le ${nome} \\le ${numTex(ate)})`;
  }
  if (de !== undefined) return `P(${nome} \\ge ${numTex(de)})`;
  return `P(${nome} \\le ${numTex(ate)})`;
}

// ---------------------------------------------------------------- contínuas

// erf pela série de termos positivos
//   erf(x) = (2/√π) e^{-x²} Σ 2ⁿ x^{2n+1} / (1·3·5···(2n+1)),
// que converge para todo x sem cancelamento; erro abaixo de 1e-15 para
// |x| ≤ 6, e além disso erf(x) = ±1 em precisão dupla.
export function erf(x) {
  if (x === 0) return 0;
  const a = Math.abs(x);
  if (a > 6) return Math.sign(x);
  let termo = a;
  let soma = a;
  for (let n = 1; n < 500; n += 1) {
    termo *= (2 * a * a) / (2 * n + 1);
    soma += termo;
    if (termo < 1e-17 * soma) break;
  }
  return Math.sign(x) * (2 / Math.sqrt(Math.PI)) * Math.exp(-a * a) * soma;
}

// Acumulada da normal padrão, Φ(z).
export function Phi(z) {
  if (z === Infinity) return 1;
  if (z === -Infinity) return 0;
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);

// Simpson com n subintervalos (n par).
export function simpson(f, a, b, n = 4000) {
  if (!(b > a)) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

// Densidade contínua a partir da descrição.
//   {familia: 'uniforme', inicio, fim}
//   {familia: 'exponencial', taxa}
//   {familia: 'normal', media, variancia}   (ou desvio)
// Devolve {f, F (acumulada exata), media, desvio, tex, saltos}.
export function densidade(d) {
  if (d.familia === 'uniforme') {
    const {inicio: a, fim: b} = d;
    return {
      f: (x) => (x >= a && x <= b ? 1 / (b - a) : 0),
      F: (x) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a)),
      media: (a + b) / 2,
      desvio: (b - a) / Math.sqrt(12),
      tex: `\\mathcal{U}(${parametrosTex([a, b])})`,
      saltos: [a, b],
    };
  }
  if (d.familia === 'exponencial') {
    const l = d.taxa;
    const taxaTex = l < 0.01 ? `\\tfrac{1}{${numTex(1 / l)}}` : l;
    return {
      f: (x) => (x < 0 ? 0 : l * Math.exp(-l * x)),
      F: (x) => (x <= 0 ? 0 : 1 - Math.exp(-l * x)),
      // cauda exata, sem o cancelamento de 1 - F
      cauda: (x) => (x <= 0 ? 1 : Math.exp(-l * x)),
      media: 1 / l,
      desvio: 1 / l,
      tex: `\\operatorname{Exp}(${typeof taxaTex === 'string' ? taxaTex : numTex(taxaTex)})`,
      saltos: [0],
    };
  }
  if (d.familia === 'normal') {
    const m = d.media ?? 0;
    const s = d.desvio ?? Math.sqrt(d.variancia ?? 1);
    return {
      f: (x) => phi((x - m) / s) / s,
      F: (x) => Phi((x - m) / s),
      cauda: (x) => Phi(-(x - m) / s),
      media: m,
      desvio: s,
      tex: `\\mathcal{N}(${parametrosTex([m, Number((s * s).toFixed(6))])})`,
      saltos: [],
    };
  }
  return null;
}

// P(a ≤ X ≤ b) para uma densidade da função acima (a e b podem ser ±∞).
export function probIntervalo(dens, a, b) {
  if (b <= a) return 0;
  if (b === Infinity && dens.cauda) return dens.cauda(a);
  return dens.F(b) - dens.F(a);
}
