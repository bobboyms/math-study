import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// A caixa sem tampa de base quadrada feita com 1 200 cm² de papelão
// (problema motivador da lição 9.42).
//
// O deslizante escolhe o lado x da base; a altura sai da restrição
// x² + 4xh = 1 200, h = (1 200 − x²) / (4x). O desenho é em escala (5 px por
// cm), em perspectiva oblíqua, e o painel mostra h, o papelão gasto e o
// volume x²h. O botão guarda tentativas numa tabela.

const AREA = 1200;
const S = 5; // px por cm
const W = 380;
const H = 300;
const X0 = 46;
const Y0 = 262;
const K = [0.45, -0.3]; // direção da profundidade no desenho
const tone = (k) => `var(--mv-tone-${k})`;
const altura = (x) => (AREA - x * x) / (4 * x);

const tex = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const txt = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',');
};
const milhar = (v) => {
  const r = Math.round(v);
  const s = String(r);
  return s.length > 3 ? `${s.slice(0, -3)}\\,${s.slice(-3)}` : s;
};

export default function LagrangeCaixa({initial = 10, caption}) {
  const [x, setX] = useState(initial);
  const [tentativas, setTentativas] = useState([]);
  const h = altura(x);
  const V = x * x * h;
  const w = x * S;
  const hh = h * S;
  const d = [x * S * K[0], x * S * K[1]];
  // cantos: frente (A, B embaixo; C, D em cima), fundo (deslocados por d)
  const A = [X0, Y0];
  const B = [X0 + w, Y0];
  const C = [X0 + w, Y0 - hh];
  const D = [X0, Y0 - hh];
  const sh = (p) => [p[0] + d[0], p[1] + d[1]];
  const [Ab, Bb, Cb, Db] = [A, B, C, D].map(sh);
  const pts = (...ps) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const line = (p, q, extra = {}) => (
    <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--ifm-font-color-base)" strokeWidth={1.6} {...extra} />
  );

  const guardar = () => {
    if (tentativas.some((r) => r.x === x)) return;
    setTentativas([...tentativas, {x, h, V}].sort((p, q) => p.x - q.x).slice(-8));
  };

  return (
    <div className={shared.wrapper} data-explorer="lagrange-caixa">
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Caixa sem tampa de base quadrada com lado ${txt(x, 0)} cm e altura ${txt(h, 2)} cm.`}
        >
          {/* por dentro: parede do fundo e parede da esquerda, vistas pela abertura */}
          <polygon points={pts(Ab, Bb, Cb, Db)} fill={tone(1)} fillOpacity={0.12} stroke="none" />
          {line(Ab, Db, {strokeDasharray: '4 3', strokeWidth: 1, opacity: 0.7})}
          {line(Ab, Bb, {strokeDasharray: '4 3', strokeWidth: 1, opacity: 0.7})}
          {line(A, Ab, {strokeDasharray: '4 3', strokeWidth: 1, opacity: 0.7})}
          {/* face da direita e face da frente */}
          <polygon points={pts(B, Bb, Cb, C)} fill={tone(1)} fillOpacity={0.32} stroke="var(--ifm-font-color-base)" strokeWidth={1.6} strokeLinejoin="round" />
          <polygon points={pts(A, B, C, D)} fill={tone(1)} fillOpacity={0.22} stroke="var(--ifm-font-color-base)" strokeWidth={1.6} strokeLinejoin="round" />
          {/* borda da abertura */}
          {line(D, Db)}
          {line(Db, Cb)}
          {/* medidas */}
          <SvgMath x={(A[0] + B[0]) / 2} y={Y0 + 16} math={`x = ${tex(x, 0)}`} fontSize={14} tone={2} space={110} halo />
          <SvgMath x={(B[0] + Bb[0]) / 2 + 26} y={(B[1] + Bb[1]) / 2 + 8} math="x" fontSize={14} tone={2} space={40} halo />
          <SvgMath x={X0 - 6} y={Y0 - hh / 2} anchor="end" math="h" fontSize={14} tone={3} space={40} halo />
          <SvgMath x={W - 8} y={20} anchor="end" math={`h \\approx ${tex(h, 2)}\\text{ cm}`} fontSize={13} tone={3} space={150} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`h = \\frac{1\\,200 - x^2}{4x} \\approx ${tex(h, 2)}\\text{ cm}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{papelão: } x^2 + 4xh = ${milhar(x * x)} + ${milhar(4 * x * h)} = 1\\,200\\text{ cm}^2`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{volume: } V = x^2 h \\approx ${milhar(V)}\\text{ cm}^3`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Lado da base: <strong>x = {txt(x, 0)} cm</strong>
          </span>
          <input type="range" min={8} max={34} step={1} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Lado da base da caixa, em centímetros" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={guardar}>
          Guardar tentativa
        </button>
        {tentativas.length > 0 && (
          <button type="button" onClick={() => setTentativas([])}>
            Limpar
          </button>
        )}
      </div>
      {tentativas.length > 0 && (
        <table style={{marginTop: '0.75rem'}}>
          <thead>
            <tr>
              <th>x (cm)</th>
              <th>h (cm)</th>
              <th>V (cm³)</th>
            </tr>
          </thead>
          <tbody>
            {tentativas.map((r) => (
              <tr key={r.x}>
                <td>{txt(r.x, 0)}</td>
                <td>{txt(r.h, 2)}</td>
                <td>{String(Math.round(r.V)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
