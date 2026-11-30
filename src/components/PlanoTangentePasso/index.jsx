import React, {useState} from 'react';
import Superficie3D from '../Superficie3D';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// A aproximação linear como passo (lição 9.33), em z = x²y a partir de
// P = (1, 2), onde f = 2, f_x = 4 e f_y = 1.
// O aluno escolhe o passo h (em x) e k (em y). A figura marca, acima do ponto
// (1 + h, 2 + k), o ponto C da superfície e o ponto C' do plano tangente; o
// segmento entre os dois é o erro da aproximação. O painel escreve a conta
// exata, a estimativa 2 + 4h + k, o erro, o tamanho do passo e o erro
// dividido pelo tamanho do passo.

const f = (x, y) => x * x * y;
const grad = (x, y) => [2 * x * y, x * x];
const L = (h, k) => 2 + 4 * h + k;

const num = (v, d = 3) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const text = (v, d = 2) => num(v, d).replace('{,}', ',').replace('-', '−');
const exact = (v, d) => Math.abs(v - Number(v.toFixed(d))) < 1e-9;
const eq = (v, d) => (exact(v, d) ? '=' : '\\approx');
const pair = (x, y) => {
  const dec = !Number.isInteger(Number(x.toFixed(3))) || !Number.isInteger(Number(y.toFixed(3)));
  return `(${num(x)}${dec ? ';' : ','}\\ ${num(y)})`;
};

export default function PlanoTangentePasso({caption, explorer = 'plano-tangente-passo', h0 = 0.6, k0 = 0.6}) {
  const [h, setH] = useState(h0);
  const [k, setK] = useState(k0);
  const [az, setAz] = useState(-105);

  const X = 1 + h;
  const Y = 2 + k;
  const zf = f(X, Y);
  const zl = L(h, k);
  const E = zf - zl;
  const step = Math.hypot(h, k);
  const zero = step < 1e-9;

  const points = [{at: [1, 2, 2], label: 'P', tone: 3, dx: -16, dy: 8}];
  const segments = [];
  if (!zero) {
    // C acima de C' (erro positivo): rótulo de C em cima, o de C' embaixo; e
    // o contrário quando a superfície passa por baixo do plano. Os dois
    // ficam em lados opostos, para não se cobrirem quando o erro é pequeno.
    const up = E >= 0;
    points.push({at: [X, Y, zf], label: 'C', tone: 2, dx: 16, dy: up ? -10 : 12});
    points.push({at: [X, Y, zl], label: "C'", tone: 3, dx: -20, dy: up ? 12 : -10, r: 4});
    if (Math.abs(E) > 1e-6) segments.push({from: [X, Y, zf], to: [X, Y, zl], tone: 2, width: 3});
    segments.push({from: [X, Y, -3], to: [X, Y, Math.min(zf, zl)], tone: 0, dashed: true, width: 1.2});
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <Superficie3D
        key={az}
        f={f}
        grad={grad}
        x={[0, 2]}
        y={[1, 3]}
        z={[-3, 12]}
        floor={-3}
        n={20}
        rotate={false}
        view={[az, 24]}
        ticks={{x: [1, 2], y: [2, 3]}}
        width={440}
        tangentPlane={{at: [1, 2], size: 0.8, n: 4, point: false}}
        points={points}
        segments={segments}
        ariaLabel="A superfície z = x²y, o plano tangente em P e, acima do ponto do passo, o ponto C da superfície e o ponto C' do plano."
      />

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{passo: } h = ${num(h)},\\ k = ${num(k)}; \\quad \\text{tamanho } \\sqrt{h^2 + k^2} ${eq(step, 3)} ${num(step)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{superfície (C): } f${pair(X, Y)} ${eq(zf, 3)} ${num(zf)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{plano (C'): } 2 + 4h + k = ${num(zl)}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\text{erro: } E ${eq(E, 3)} ${num(E)}; \\quad ${zero ? '\\text{sem passo, sem erro}' : `\\frac{E}{\\sqrt{h^2 + k^2}} ${eq(E / step, 3)} ${num(E / step)}`}`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Passo em x: <strong>h = {text(h)}</strong>
          </span>
          <input type="range" min={-0.8} max={0.8} step={0.1} value={h} onChange={(e) => setH(Number(Number(e.target.value).toFixed(2)))} aria-label="Passo h em x" />
        </label>
        <label className={shared.control}>
          <span>
            Passo em y: <strong>k = {text(k)}</strong>
          </span>
          <input type="range" min={-0.8} max={0.8} step={0.1} value={k} onChange={(e) => setK(Number(Number(e.target.value).toFixed(2)))} aria-label="Passo k em y" />
        </label>
        <label className={shared.control}>
          <span>
            Girar a cena: <strong>{az}°</strong>
          </span>
          <input type="range" min={-180} max={180} step={10} value={az} onChange={(e) => setAz(Number(e.target.value))} aria-label="Giro da cena em torno do eixo vertical" />
        </label>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
