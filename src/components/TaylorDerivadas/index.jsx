import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';

// Derivar o polinômio de grau 3 três vezes e olhar em x = 0 (lição 9.55).
//
// Linha k: a derivada de ordem k de p(x) = c_0 + c_1 x + c_2 x² + c_3 x³.
// Cada parcela desce uma linha e anda uma coluna para a esquerda, porque
// derivar baixa o expoente em 1 e o multiplica pelo coeficiente. A parcela
// constante não tem para onde ir: a derivada dela é 0, e ela some. No fim,
// em x = 0, todas as parcelas com x se apagam e só a constante de cada linha
// sobra (laranja, tom 2): p^(k)(0) = k! c_k.

const W = 600;
const H = 240;
const ROW = (k) => 46 + 58 * k;
const COL = (j) => 132 + 96 * j;
const XVAL = 528;
const ROTULOS = ["p(x)", "p'(x)", "p''(x)", "p'''(x)"];
const MULT = (k, m) => {
  // m!/(m - k)!
  let p = 1;
  for (let i = m - k + 1; i <= m; i += 1) p *= i;
  return p;
};
const VALOR = ['c_0', 'c_1', '2c_2 = 2!\\,c_2', '6c_3 = 3!\\,c_3'];
const POT = (j) => (j === 0 ? '' : j === 1 ? 'x' : `x^{${j}}`);
const parcela = (k, j) => {
  const m = j + k;
  const a = MULT(k, m);
  return `${a === 1 ? '' : a}c_{${m}}${POT(j)}`;
};

const PASSO = 1.4;
const DUR = 3 * PASSO + 1.4;
const lerp = (a, b, s) => a + (b - a) * s;
const suave = (s) => (s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s));

export default function TaylorDerivadas({caption}) {
  const {ref, t, play} = useAnimation({duration: DUR});
  // s_k: progresso da descida para a linha k (k = 1, 2, 3)
  const s = (k) => suave((t - (k - 1) * PASSO) / PASSO);
  const fim = suave((t - 3 * PASSO) / 1.0);

  const itens = [];
  for (let k = 0; k <= 3; k += 1) {
    for (let j = 0; j <= 3 - k; j += 1) {
      // parcela que nasce na linha k, coluna j, vinda de (k - 1, j + 1)
      const prog = k === 0 ? 1 : s(k);
      if (prog <= 0) continue;
      const x = k === 0 ? COL(j) : lerp(COL(j + 1), COL(j), prog);
      const y = k === 0 ? ROW(0) : lerp(ROW(k - 1), ROW(k), prog);
      const tex = k === 0 || prog > 0.5 ? parcela(k, j) : parcela(k - 1, j + 1);
      const ehConst = j === 0;
      const apagada = !ehConst && fim > 0;
      itens.push(
        <g key={`p${k}${j}`} opacity={apagada ? lerp(1, 0.45, fim) : 1}>
          <SvgMath x={x} y={y} math={tex} fontSize={17} space={92} tone={ehConst && fim > 0.5 ? 2 : undefined} />
        </g>,
      );
      if (j < 3 - k && prog >= 1) {
        itens.push(
          <g key={`m${k}${j}`} opacity={lerp(1, 0.45, fim)}>
            <SvgMath x={(COL(j) + COL(j + 1)) / 2} y={ROW(k)} math="+" fontSize={17} space={20} />
          </g>,
        );
      }
    }
    // a constante da linha anterior desce e some: a derivada dela é 0
    if (k >= 1) {
      const prog = s(k);
      if (prog > 0 && prog < 1) {
        itens.push(
          <g key={`z${k}`} opacity={1 - prog}>
            <SvgMath x={lerp(COL(0), COL(0) - 50, prog)} y={lerp(ROW(k - 1), ROW(k), prog)} math={prog > 0.5 ? '0' : parcela(k - 1, 0)} fontSize={17} space={60} />
          </g>,
        );
      }
    }
  }

  const linhas = [0, 1, 2, 3].filter((k) => k === 0 || s(k) > 0);

  return (
    <div className={shared.wrapper} data-explorer="taylor-derivadas">
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="O polinômio c0 + c1 x + c2 x² + c3 x³ e as suas três primeiras derivadas, uma por linha; em x = 0 sobra só a constante de cada linha."
        >
          <SvgMath x={XVAL} y={14} math={'\\text{em } x = 0'} fontSize={14} space={140} tone={fim > 0 ? 2 : undefined} />
          <line x1={XVAL - 62} x2={XVAL - 62} y1={24} y2={H - 14} stroke="var(--ifm-color-emphasis-300)" />
          {linhas.map((k) => (
            <g key={`r${k}`} opacity={k === 0 ? 1 : Math.min(1, s(k) * 2)}>
              <SvgMath x={64} y={ROW(k)} anchor="end" math={ROTULOS[k]} fontSize={17} space={80} />
              <SvgMath x={78} y={ROW(k)} math="=" fontSize={17} space={20} />
            </g>
          ))}
          {itens}
          {[0, 1, 2, 3].map((k) => (
            <g key={`v${k}`} opacity={fim}>
              <SvgMath x={XVAL} y={ROW(k)} math={VALOR[k]} fontSize={16} space={130} tone={2} />
            </g>
          ))}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
