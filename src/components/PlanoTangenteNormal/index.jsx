import React, {useState} from 'react';
import Superficie3D from '../Superficie3D';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// O plano como “ponto e vetor normal” (lição 9.33).
// O plano passa por P0 = (2, 1, 1) e tem vetor normal n = (1, 2, 2):
//   (x − 2) + 2(y − 1) + 2(z − 1) = 0, ou seja, z = 3 − x/2 − y.
// O aluno move o ponto P pelo plano (deslizantes de x e de y; o z fica no
// plano) e pode tirá-lo do plano (deslizante “afastar do plano”, que soma s
// ao z). O painel faz o produto escalar n · P0P termo a termo: dá 0 com P no
// plano e 2s fora dele.
// A cena usa a mesma escala nos três eixos (`equal`), para o ângulo reto não
// ser deformado; o deslizante de giro remonta a cena noutra vista.

const N = [1, 2, 2];
const P0 = [2, 1, 1];
const plane = (x, y) => 3 - x / 2 - y;

const num = (v) => {
  const r = Number(v.toFixed(3));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const triple = (p) => {
  const sep = p.some((v) => !Number.isInteger(Number(v.toFixed(3)))) ? ';\\ ' : ',\\ ';
  return `(${p.map(num).join(sep)})`;
};

export default function PlanoTangenteNormal({caption, explorer = 'plano-tangente-normal'}) {
  const [xp, setXp] = useState(3);
  const [yp, setYp] = useState(2);
  const [s, setS] = useState(0);
  const [az, setAz] = useState(20);

  const P = [xp, yp, plane(xp, yp) + s];
  const v = [P[0] - P0[0], P[1] - P0[1], P[2] - P0[2]];
  const dot = N[0] * v[0] + N[1] * v[1] + N[2] * v[2];
  const same = v.every((c) => Math.abs(c) < 1e-9);
  const tip = [P0[0] + N[0], P0[1] + N[1], P0[2] + N[2]];

  const vectors = [{from: P0, to: tip, tone: 2, label: '\\vec{n}', dx: 12, dy: -4}];
  if (!same) vectors.push({from: P0, to: P, tone: 3});
  const points = [
    {at: [P0[0], P0[1], P0[2]], label: 'P_0', tone: 0, dx: 18, dy: 14},
    {at: P, label: 'P', tone: 3, dx: -14, dy: -12},
  ];

  let where;
  if (Math.abs(dot) < 1e-9) where = '\\text{produto zero: } P \\text{ está no plano}';
  else if (dot > 0) where = '\\text{produto positivo: } P \\text{ está fora do plano, do lado para onde } \\vec{n} \\text{ aponta}';
  else where = '\\text{produto negativo: } P \\text{ está fora do plano, do outro lado}';

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <Superficie3D
        key={az}
        f={plane}
        x={[0.5, 3.5]}
        y={[-0.5, 2.5]}
        z={[-1.25, 3.25]}
        floor={-1.25}
        n={6}
        tone={1}
        opacity={0.85}
        equal
        rotate={false}
        view={[az, 22]}
        width={440}
        padding={40}
        vectors={vectors}
        points={points}
        ariaLabel="Um plano inclinado, o ponto P0 nele, o vetor normal n saindo de P0 e a seta de P0 até o ponto P."
      />

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`P = ${triple(P)}, \\qquad \\overrightarrow{P_0P} = ${triple(v)}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\vec{n} \\cdot \\overrightarrow{P_0P} = 1 \\times ${par(v[0])} + 2 \\times ${par(v[1])} + 2 \\times ${par(v[2])} = ${num(dot)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={where} />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Mover P no plano, coordenada x: <strong>{num(xp).replace('{,}', ',')}</strong>
          </span>
          <input type="range" min={1} max={3} step={0.5} value={xp} onChange={(e) => setXp(Number(e.target.value))} aria-label="Coordenada x do ponto P" />
        </label>
        <label className={shared.control}>
          <span>
            Mover P no plano, coordenada y: <strong>{num(yp).replace('{,}', ',')}</strong>
          </span>
          <input type="range" min={0} max={2} step={0.5} value={yp} onChange={(e) => setYp(Number(e.target.value))} aria-label="Coordenada y do ponto P" />
        </label>
        <label className={shared.control}>
          <span>
            Tirar P do plano (subir ou descer): <strong>{num(s).replace('{,}', ',').replace('-', '−')}</strong>
          </span>
          <input type="range" min={-0.5} max={0.5} step={0.25} value={s} onChange={(e) => setS(Number(e.target.value))} aria-label="Quanto o ponto P sobe ou desce para fora do plano" />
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
