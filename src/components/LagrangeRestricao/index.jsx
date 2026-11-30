import React, {useMemo, useState} from 'react';
import MapaDeNivel from '../MapaDeNivel';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {numText, numTex, pairTex, eqTex} from '../MapaDeNivel/contorno';

// número em LaTeX com espaço fino nos milhares: 4000 → 4\,000
const bigTex = (v, d) => numTex(v, d).replace(/^(-?\d+)/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'));

// Ponto preso a uma curva de restrição g(x, y) = c, sobre o mapa de curvas
// de nível de f (lição 9.42, Multiplicadores de Lagrange).
//
// Envolve o MapaDeNivel (sem mexer nele): a curva de restrição é desenhada
// grossa, e o ponto P só anda sobre ela. A curva vem parametrizada,
// `curve(t) = [x, y]`, e o deslizante muda t. A curva de nível de f que passa
// por P sai tracejada, no tom de P, e o painel diz se, andando sobre a
// restrição no sentido de t crescente, f sobe, desce ou fica parada (o sinal
// de ∇f · r'(t), regra da cadeia da 9.34).
//
// Com `gradients`, desenha ∇f (tom 2) e ∇g (tom 3) em P, com fatores de
// escala próprios, e o painel mostra o ângulo entre eles e, quando são
// paralelos, o número λ com ∇f = λ∇g.
//
// Com `animate: {from, duration}`, P anda de t = from até t = at quando a
// figura entra na tela, e para em `at` (o quadro que ensina).

const asList = (v) => (v ? (Array.isArray(v) ? v : [v]) : []);

export default function LagrangeRestricao({
  f,
  grad,
  g,
  gradG,
  c = 0,
  curve,
  t: tRange,
  step = 0.5,
  at,
  x,
  y,
  levels = [],
  axisLabels = ['x', 'y'],
  fname = 'f',
  gname = 'g',
  bands = false,
  n = 64,
  width = 420,
  constraintLabel,
  gradients = false,
  scaleF = 1,
  scaleG = 1,
  labelF,
  labelG,
  offF = {},
  offG = {dx: 16, dy: 14},
  tangent = false,
  animate,
  paramText = 'x',
  sentido = 'para a direita',
  levelDigits = 0,
  digits = 2,
  readout,
  caption,
  explorer = 'lagrange-restricao',
}) {
  const [t0, t1] = tRange;
  const [tt, setTt] = useState(at);
  const duration = animate ? animate.duration ?? 4 : 0.001;
  const {ref, t: clock, play, playing} = useAnimation({duration, autoplay: Boolean(animate)});

  // posição do parâmetro: durante a animação, de `from` até `at`; depois, a do deslizante
  let tp = tt;
  if (animate && playing) {
    const s = Math.min(1, clock / duration);
    const ease = s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s);
    tp = animate.from + (at - animate.from) * ease;
  }
  const P = curve(tp);
  const fP = f(P[0], P[1]);
  const gf = grad(P[0], P[1]);
  const gg = gradG(P[0], P[1]);
  // velocidade da rota r(t), por diferença central
  const e = 1e-4 * Math.max(1, Math.abs(t1 - t0));
  const A = curve(tp - e);
  const B = curve(tp + e);
  const vel = [(B[0] - A[0]) / (2 * e), (B[1] - A[1]) / (2 * e)];
  const rate = gf[0] * vel[0] + gf[1] * vel[1];
  const nf = Math.hypot(gf[0], gf[1]);
  const ng = Math.hypot(gg[0], gg[1]);
  const nv = Math.hypot(vel[0], vel[1]);
  const flat = Math.abs(rate) <= 1e-6 * Math.max(1, nf * nv);
  let angle = null;
  if (nf > 0 && ng > 0) {
    const cosA = Math.max(-1, Math.min(1, (gf[0] * gg[0] + gf[1] * gg[1]) / (nf * ng)));
    angle = (Math.acos(cosA) * 180) / Math.PI;
  }

  const lv = useMemo(() => levels.map((v) => (typeof v === 'number' ? {c: v} : v)), [levels]);
  const allLevels = lv.concat([{c: fP, tone: 2, dashed: true, width: 2.4, label: numText(fP, levelDigits)}]);

  const arrows = [];
  if (gradients) {
    arrows.push({from: P, vec: [scaleF * gf[0], scaleF * gf[1]], tone: 2, label: labelF ?? `\\nabla ${fname}`, ...offF});
    arrows.push({from: P, vec: [scaleG * gg[0], scaleG * gg[1]], tone: 3, label: labelG ?? `\\nabla ${gname}`, ...offG});
  }
  const segments = [];
  if (tangent && nv > 0) {
    const L = tangent === true ? 4 : tangent;
    const u = [(vel[0] / nv) * L, (vel[1] / nv) * L];
    segments.push({from: [P[0] - u[0], P[1] - u[1]], to: [P[0] + u[0], P[1] + u[1]], dashed: true, tone: 0, width: 1.4});
  }

  const lines = [];
  lines.push(`P = ${pairTex(P, digits)}, \\quad ${fname}(P) ${eqTex(fP, levelDigits)} ${bigTex(fP, levelDigits)}`);
  if (gradients) {
    const ex = (v) => eqTex(v[0], 1) === '=' && eqTex(v[1], 1) === '=' ? '=' : '\\approx';
    lines.push(`\\nabla ${fname}(P) ${ex(gf)} ${pairTex(gf, 1)} \\qquad \\nabla ${gname}(P) ${ex(gg)} ${pairTex(gg, 1)}`);
    if (angle !== null) {
      if (angle < 0.05 || angle > 179.95) {
        const lam = (gf[0] * gg[0] + gf[1] * gg[1]) / (ng * ng);
        lines.push(`\\text{ângulo entre as setas} = ${angle < 90 ? 0 : 180}^\\circ: \\quad \\nabla ${fname} = ${numTex(lam, 2)}\\,\\nabla ${gname}`);
      } else {
        lines.push(`\\text{ângulo entre as setas} \\approx ${numTex(angle, 1)}^\\circ \\text{ (não são paralelas)}`);
      }
    }
  }
  const status = flat
    ? `Aqui a curva de nível tracejada encosta na restrição: andando sobre a restrição, o valor de ${fname} fica parado neste ponto.`
    : `A curva de nível tracejada cruza a restrição: andando sobre a restrição ${sentido}, o valor de ${fname} ${rate > 0 ? 'sobe' : 'desce'}.`;
  asList(readout && readout(P[0], P[1])).forEach((s) => lines.push(s));

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure style={{margin: '0 0 0.5rem'}}>
        <MapaDeNivel
          f={f}
          grad={grad}
          x={x}
          y={y}
          n={n}
          width={width}
          levels={allLevels}
          bands={bands}
          axisLabels={axisLabels}
          fname={fname}
          constraint={{g, c, tone: 3, ...(constraintLabel || {})}}
          arrows={arrows}
          segments={segments}
          points={[{at: P, label: 'P', tone: 2, r: 6, dx: -14, dy: -14}]}
        />
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {lines.map((s, k) => (
          <p key={k} className={shared.formula}>
            <Formula math={s} />
          </p>
        ))}
        <p>
          <strong>{status}</strong>
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição de P sobre a restrição, {paramText} = <strong>{numText(tp, 2)}</strong>
          </span>
          <input
            type="range"
            min={t0}
            max={t1}
            step={step}
            value={tt}
            disabled={playing}
            onChange={(ev) => setTt(Number(ev.target.value))}
            aria-label="Posição do ponto P sobre a curva de restrição"
          />
        </label>
      </div>
      {animate && (
        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setTt(at);
              play();
            }}
          >
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
