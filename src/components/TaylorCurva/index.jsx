import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Polinômio de Taylor T_n sobre a função, em a = 0 (lição 9.55).
//
// Três funções: e^x, sen x e ln(1 + x). A curva da função vai na cor do
// texto; o polinômio T_n, em azul (tom 1). Uma faixa verde (tom 3) no eixo
// horizontal marca o intervalo em volta de 0 em que o erro fica abaixo de
// 0,01: ela cresce com n. Em ln(1 + x) ela nunca passa de x = 1, e além de 1
// o polinômio se afasta da curva cada vez mais. Um ponto opcional (laranja,
// tom 2) compara f e T_n num x fixo, com os valores no painel. Deslizante
// em n (ou n fixo, com `fixo`).

const W = 460;
const H = 320;
const PAD = {l: 36, r: 14, t: 14, b: 30};
const TOL = 0.01;
const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-500)';

const fat = (k) => {
  let p = 1;
  for (let i = 2; i <= k; i += 1) p *= i;
  return p;
};

// Coeficiente de x^k em cada série (a = 0).
const FUN = {
  exp: {
    f: (x) => Math.exp(x),
    coef: (k) => 1 / fat(k),
    tex: 'e^x',
    ok: () => true,
    termo: (k) => (k === 0 ? '1' : k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}!}`),
    sinal: () => '+',
    janela: {x0: -4.5, x1: 3.5, y0: -3, y1: 14},
    rotulo: [-4.3, 12.6],
  },
  sen: {
    f: (x) => Math.sin(x),
    coef: (k) => (k % 2 === 0 ? 0 : (k % 4 === 1 ? 1 : -1) / fat(k)),
    tex: '\\sen x',
    ok: () => true,
    termo: (k) => (k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}!}`),
    sinal: (k) => (k % 4 === 1 ? '+' : '-'),
    janela: {x0: -7.5, x1: 7.5, y0: -2.6, y1: 2.6},
    rotulo: [-7.3, 2.25],
  },
  ln: {
    f: (x) => (x > -1 ? Math.log(1 + x) : NaN),
    coef: (k) => (k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) / k),
    tex: '\\ln(1 + x)',
    ok: (x) => x > -1,
    termo: (k) => (k === 1 ? 'x' : `\\frac{x^{${k}}}{${k}}`),
    sinal: (k) => (k % 2 === 1 ? '+' : '-'),
    janela: {x0: -1.4, x1: 2.6, y0: -3, y1: 2.6},
    rotulo: [0.15, -2.35],
  },
};

const T = (fn, n, x) => {
  let s = 0;
  let p = 1;
  for (let k = 0; k <= n; k += 1) {
    s += fn.coef(k) * p;
    p *= x;
  }
  return s;
};

const num = (v, d = 6) => {
  if (!Number.isFinite(v)) return '\\text{não existe}';
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const erroTex = (v) => {
  const a = Math.abs(v);
  if (a < 5e-13) return '0';
  if (a >= 1e-3) return num(v, 6);
  const e = Math.floor(Math.log10(a));
  return `${num(v / 10 ** e, 2)} \\times 10^{${e}}`;
};
// A escrita de T_n: até 5 parcelas não nulas por extenso; depois, as três
// primeiras, reticências e a última.
function polinomioTex(fn, n) {
  const ks = [];
  for (let k = 0; k <= n; k += 1) if (fn.coef(k) !== 0) ks.push(k);
  if (ks.length === 0) return '0';
  const parcela = (k, i) => (i === 0 ? (fn.sinal(k) === '-' ? '-' : '') : ` ${fn.sinal(k)} `) + fn.termo(k);
  if (ks.length <= 5) return ks.map(parcela).join('');
  const ult = ks[ks.length - 1];
  return `${ks.slice(0, 3).map(parcela).join('')} ${fn.sinal(ks[3])} \\cdots ${fn.sinal(ult)} ${fn.termo(ult)}`;
}

// O intervalo em volta de 0 em que o erro fica abaixo de TOL.
function faixa(fn, n, j) {
  const passo = (j.x1 - j.x0) / 2000;
  let a = 0;
  while (a - passo > j.x0 && fn.ok(a - passo) && Math.abs(fn.f(a - passo) - T(fn, n, a - passo)) < TOL) a -= passo;
  let b = 0;
  while (b + passo < j.x1 && Math.abs(fn.f(b + passo) - T(fn, n, b + passo)) < TOL) b += passo;
  return [a, b];
}

export default function TaylorCurva({
  funcao = 'exp',
  n: nInicial = 1,
  nMax = 10,
  fixo = false,
  ponto,
  janela,
  semFaixa = false,
  marcas,
  rotulo,
  explorer,
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const fn = FUN[funcao];
  const j = janela ?? fn.janela;
  const [n, setN] = useState(nInicial);
  const X = (x) => PAD.l + ((x - j.x0) / (j.x1 - j.x0)) * (W - PAD.l - PAD.r);
  const Y = (y) => PAD.t + ((j.y1 - y) / (j.y1 - j.y0)) * (H - PAD.t - PAD.b);
  const yMin = j.y0 - (j.y1 - j.y0);
  const yMax = j.y1 + (j.y1 - j.y0);
  const caminho = (g, ok = () => true) => {
    const out = [];
    let novo = true;
    for (let i = 0; i <= 400; i += 1) {
      const x = j.x0 + ((j.x1 - j.x0) * i) / 400;
      const y = ok(x) ? g(x) : NaN;
      if (!Number.isFinite(y) || y < yMin || y > yMax) {
        novo = true;
        continue;
      }
      out.push(`${novo ? 'M' : 'L'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
      novo = false;
    }
    return out.join(' ');
  };
  const [fa, fb] = faixa(fn, n, j);
  const y0Eixo = Math.min(Math.max(0, j.y0), j.y1);
  const xTicks = [];
  const passoX = j.x1 - j.x0 > 8 ? 2 : 1;
  if (marcas) xTicks.push(...marcas);
  else for (let v = Math.ceil(j.x0 / passoX) * passoX; v <= j.x1; v += passoX) if (v !== 0) xTicks.push(v);
  const yTicks = [];
  const passoY = j.y1 - j.y0 > 10 ? 5 : j.y1 - j.y0 > 3 ? 1 : 0.5;
  for (let v = Math.ceil(j.y0 / passoY) * passoY; v <= j.y1; v += passoY) if (Math.abs(v) > 1e-9) yTicks.push(Number(v.toFixed(2)));

  const vf = ponto !== undefined ? fn.f(ponto) : null;
  const vt = ponto !== undefined ? T(fn, n, ponto) : null;
  const dentro = (v) => Number.isFinite(v) && v >= j.y0 && v <= j.y1;
  const rot = rotulo ?? fn.rotulo;

  return (
    <div className={shared.wrapper} data-explorer={explorer ?? `taylor-${funcao}`}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Gráfico de ${funcao === 'exp' ? 'e elevado a x' : funcao === 'sen' ? 'seno de x' : 'logaritmo de 1 + x'} com o polinômio de Taylor de ordem ${n} em a = 0.`}
        >
          <defs>
            <clipPath id={`clip${uid}`}>
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
            </clipPath>
          </defs>
          {/* eixos */}
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(y0Eixo)} y2={Y(y0Eixo)} stroke={INK} />
          <line x1={X(0)} x2={X(0)} y1={PAD.t} y2={H - PAD.b} stroke={INK} />
          {xTicks.map((v) => (
            <g key={`x${v}`}>
              <line x1={X(v)} x2={X(v)} y1={Y(y0Eixo) - 3} y2={Y(y0Eixo) + 3} stroke={INK} />
              <SvgMath x={X(v)} y={Y(y0Eixo) + 13} math={num(v, 1)} fontSize={11} space={34} />
            </g>
          ))}
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={X(0) - 3} x2={X(0) + 3} y1={Y(v)} y2={Y(v)} stroke={INK} />
              <SvgMath x={X(0) - 6} y={Y(v)} anchor="end" math={num(v, 1)} fontSize={11} space={30} />
            </g>
          ))}
          <SvgMath x={W - PAD.r - 2} y={Y(y0Eixo) - 11} anchor="end" math="x" fontSize={13} space={20} />
          {/* faixa em que o erro fica abaixo de 0,01 */}
          {!semFaixa && (
            <rect x={X(fa)} y={Y(y0Eixo) - 4} width={Math.max(1, X(fb) - X(fa))} height={8} fill={tone(3)} opacity={0.75} rx={2} />
          )}
          <g clipPath={`url(#clip${uid})`}>
            {funcao === 'ln' && (
              <g>
                <line x1={X(-1)} x2={X(-1)} y1={PAD.t} y2={H - PAD.b} stroke={INK} strokeDasharray="4 4" />
                <line x1={X(1)} x2={X(1)} y1={PAD.t} y2={H - PAD.b} stroke={INK} strokeDasharray="2 4" />
              </g>
            )}
            <path d={caminho((x) => T(fn, n, x))} fill="none" stroke={tone(1)} strokeWidth={2.6} />
            <path d={caminho(fn.f, fn.ok)} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
            {ponto !== undefined && (
              <g>
                <line x1={X(ponto)} x2={X(ponto)} y1={Y(y0Eixo)} y2={PAD.t} stroke="var(--ifm-color-emphasis-400)" strokeDasharray="2 3" />
                {dentro(vt) && <circle cx={X(ponto)} cy={Y(vt)} r={4.5} fill={tone(2)} />}
                {dentro(vf) && <circle cx={X(ponto)} cy={Y(vf)} r={4.5} fill="var(--mv-paper)" stroke="var(--ifm-font-color-base)" strokeWidth={2} />}
              </g>
            )}
          </g>
          {funcao === 'ln' && (
            <g>
              <SvgMath x={X(-1) + 4} y={PAD.t + 10} anchor="start" math="x = -1" fontSize={11} space={60} halo />
              <SvgMath x={X(1) + 4} y={PAD.t + 10} anchor="start" math="x = 1" fontSize={11} space={60} halo />
            </g>
          )}
          <SvgMath x={X(rot[0])} y={Y(rot[1])} anchor="start" math={`f(x) = ${fn.tex}`} fontSize={13} space={170} halo />
          <SvgMath x={X(rot[0])} y={Y(rot[1]) + 20} anchor="start" math={`T_{${n}}(x)`} fontSize={13} tone={1} space={120} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`T_{${n}}(x) = ${polinomioTex(fn, n)}`} />
        </p>
        {!semFaixa && (
          <p className={shared.formula} style={{color: tone(3)}}>
            <Formula math={`\\text{erro menor que } 0{,}01 \\text{ de } x = ${num(fa, 2)} \\text{ até } x = ${num(fb, 2)}`} />
          </p>
        )}
        {ponto !== undefined && (
          <p className={shared.formula}>
            <Formula math={`\\text{em } x = ${num(ponto, 2)}:\\quad f(${num(ponto, 2)}) = ${num(vf)},\\quad`} />{' '}
            <span style={{color: tone(2)}}>
              <Formula math={`T_{${n}}(${num(ponto, 2)}) = ${num(vt)},`} />
            </span>{' '}
            <Formula math={`\\quad\\text{erro} = ${erroTex(vf - vt)}`} />
          </p>
        )}
      </div>
      {!fixo && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Ordem do polinômio: <strong>n = {n}</strong>
            </span>
            <input type="range" min={0} max={nMax} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="ordem n do polinômio de Taylor" />
          </label>
        </div>
      )}
    </div>
  );
}
