import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// A derivada parcial de ‖b − Ac‖² passa por todos os resíduos (lição 9.37).
//
// Os três pontos da lição 11.12, (0, 2), (1, 1) e (2, 3), e a reta
// y = m t + n com c = (m, n). Mexer numa coordenada de c (m ou n) mexe em
// todas as previsões ao mesmo tempo: a reta tracejada é a reta com essa
// coordenada aumentada em 0,5, e cada previsão sobe a_ij × 0,5. Cada resíduo é
// um caminho até o SQE, e a tabela soma a contribuição de cada caminho,
// −2 a_ij r_i, como na regra da cadeia com vários caminhos.

const T = [0, 1, 2];
const B = [2, 1, 3];
const COLS = [T, [1, 1, 1]];
const CASES = [
  {m: 1, n: 0.5},
  {m: 0.5, n: 1.5},
  {m: 0, n: 0},
];
const W = 360;
const H = 270;
const PAD = 34;
const win = {x0: -0.5, x1: 2.6, y0: -0.6, y1: 4.2};
const tone = (k) => `var(--mv-tone-${k})`;

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const pairTex = (a, b) => {
  const s = `${num(a)}${num(a).includes(',') || num(b).includes(',') ? ';\\ ' : ',\\ '}${num(b)}`;
  return `(${s})`;
};

// y = m t + n escrita sem o coeficiente 1 e sem parcelas nulas.
const lineTex = (m, n) => {
  const mt = m === 0 ? '' : m === 1 ? 't' : `${num(m)}\\,t`;
  if (!mt) return `y = ${num(n)}`;
  return n === 0 ? `y = ${mt}` : `y = ${mt} + ${num(n)}`;
};

export default function GradVetorResiduos({caption}) {
  const [ci, setCi] = useState(0);
  const [j, setJ] = useState(0);
  const {m, n} = CASES[ci];
  const X = (t) => PAD + ((t - win.x0) / (win.x1 - win.x0)) * (W - 2 * PAD);
  const Y = (y) => H - PAD - ((y - win.y0) / (win.y1 - win.y0)) * (H - 2 * PAD);

  const pred = T.map((t) => m * t + n);
  const r = B.map((b, i) => b - pred[i]);
  const col = COLS[j];
  const contrib = r.map((ri, i) => -2 * col[i] * ri);
  const total = contrib.reduce((s, v) => s + v, 0);
  const delta = 0.5;
  const m2 = j === 0 ? m + delta : m;
  const n2 = j === 1 ? n + delta : n;
  const name = j === 0 ? 'm' : 'n';
  const lineD = (mm, nn) => `M ${X(win.x0)} ${Y(mm * win.x0 + nn)} L ${X(win.x1)} ${Y(mm * win.x1 + nn)}`;

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-residuos">
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Três pontos e a reta y = ${num(m)} t + ${num(n)}, com os resíduos. Tracejada, a reta com ${name} aumentado em 0,5.`}
        >
          <defs>
            <clipPath id="grad-vetor-residuos-clip">
              <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
            </clipPath>
          </defs>
          <line x1={PAD} x2={W - PAD} y1={Y(0)} y2={Y(0)} stroke="var(--ifm-color-emphasis-500)" />
          <line x1={X(0)} x2={X(0)} y1={PAD} y2={H - PAD} stroke="var(--ifm-color-emphasis-500)" />
          {[1, 2].map((v) => (
            <g key={`t${v}`}>
              <line x1={X(v)} x2={X(v)} y1={Y(0) - 3} y2={Y(0) + 3} stroke="var(--ifm-color-emphasis-500)" />
              <SvgMath x={X(v)} y={Y(0) + 13} math={String(v)} fontSize={11} space={30} />
            </g>
          ))}
          {[1, 2, 3, 4].map((v) => (
            <g key={`y${v}`}>
              <line x1={X(0) - 3} x2={X(0) + 3} y1={Y(v)} y2={Y(v)} stroke="var(--ifm-color-emphasis-500)" />
              <SvgMath x={X(0) - 7} y={Y(v)} anchor="end" math={String(v)} fontSize={11} space={24} />
            </g>
          ))}
          <SvgMath x={W - PAD + 6} y={Y(0) - 12} anchor="end" math={'t'} fontSize={13} space={30} />
          <g clipPath="url(#grad-vetor-residuos-clip)">
            <path d={lineD(m2, n2)} stroke={tone(2)} strokeWidth={1.8} strokeDasharray="6 5" fill="none" />
            <path d={lineD(m, n)} stroke={tone(1)} strokeWidth={2.2} fill="none" />
          </g>
          {T.map((t, i) => (
            <g key={i}>
              <line x1={X(t)} x2={X(t)} y1={Y(B[i])} y2={Y(pred[i])} stroke={tone(3)} strokeWidth={3} />
              <circle cx={X(t)} cy={Y(B[i])} r={5} fill="var(--ifm-font-color-base)" />
              <SvgMath
                x={X(t) + (i === 2 ? -9 : 9)}
                y={(Y(B[i]) + Y(pred[i])) / 2}
                anchor={i === 2 ? 'end' : 'start'}
                math={`r_${i + 1} = ${num(r[i])}`}
                fontSize={12}
                tone={3}
                halo
                space={90}
              />
            </g>
          ))}
          <SvgMath x={PAD + 4} y={PAD - 14} anchor="start" math={lineTex(m, n)} fontSize={13} tone={1} space={160} />
          <SvgMath x={W - PAD} y={PAD - 14} anchor="end" math={`${name} + 0{,}5`} fontSize={13} tone={2} space={120} />
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Azul, a reta de c = (m, n), e em verde os resíduos, observado menos previsto. Tracejada, a reta com uma coordenada de c aumentada em 0,5: as previsões mudam juntas, cada uma pelo número que multiplica essa coordenada naquela linha (com m, a do ponto em t = 0 fica parada, porque ali m multiplica 0). Por isso a derivada parcial do SQE tem uma parcela por resíduo.'}
        </figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite" style={{overflowX: 'auto'}}>
        <table style={{margin: 0, display: 'table', width: 'auto'}}>
          <thead>
            <tr>
              <th>
                <Formula math={'i'} />
              </th>
              <th>
                <Formula math={`a_{i${j + 1}}`} /> (coluna {j + 1} de A)
              </th>
              <th>
                <Formula math={'r_i'} />
              </th>
              <th>
                <Formula math={`-2\\,a_{i${j + 1}}\\,r_i`} />
              </th>
            </tr>
          </thead>
          <tbody>
            {r.map((ri, i) => (
              <tr key={i}>
                <td>
                  <Formula math={String(i + 1)} />
                </td>
                <td>
                  <Formula math={num(col[i])} />
                </td>
                <td>
                  <Formula math={num(ri)} />
                </td>
                <td>
                  <Formula math={`-2 \\times ${par(col[i])} \\times ${par(ri)} = ${num(contrib[i])}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={shared.formula}>
          <Formula math={`\\frac{\\partial\\, \\text{SQE}}{\\partial ${name}} = ${contrib.map((v, i) => (i === 0 ? num(v) : v < 0 ? ` - ${num(-v)}` : ` + ${num(v)}`)).join('')} = ${num(total)}`} />
        </p>
        <p className={shared.hint} style={{margin: 0}}>
          No ponto <Formula math={`\\vec{c} = ${pairTex(m, n)}`} />, o SQE vale <Formula math={num(r.reduce((s, v) => s + v * v, 0))} />.
        </p>
      </div>
      <div className={shared.buttons}>
        {CASES.map((cs, k) => (
          <button key={k} type="button" aria-pressed={k === ci} onClick={() => setCi(k)}>
            c = ({num(cs.m).replace('{,}', ',')}; {num(cs.n).replace('{,}', ',')})
          </button>
        ))}
      </div>
      <div className={shared.buttons}>
        {['m', 'n'].map((nm, k) => (
          <button key={nm} type="button" aria-pressed={k === j} onClick={() => setJ(k)}>
            Derivar em {nm}
          </button>
        ))}
      </div>
    </div>
  );
}
