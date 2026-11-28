import React, {useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Três bases, três alturas, a mesma área.
//
// O triângulo de lados 5, 5 e 8 (área 12). O aluno escolhe qual lado é a base
// e o triângulo gira até esse lado ficar deitado embaixo: "base" não quer
// dizer "o lado que está embaixo no desenho", e sim o lado que escolhemos. A
// altura relativa a esse lado desce do vértice oposto em ângulo reto.
//
// Com a base de 8, a altura é 3 e cai dentro do triângulo. Com uma base de 5,
// a altura é 4,8 e cai FORA: o ângulo entre os dois lados de 5 é obtuso, e a
// base precisa ser prolongada (tracejado) para receber a perpendicular. Nos
// três casos, base × altura ÷ 2 dá 12.

const A = [0, 0];
const B = [8, 0];
const C = [4, 3];
const G = [4, 1]; // centroide: o triângulo gira em torno dele
const OPTIONS = [
  {key: 'AB', label: 'Base de 8 (o lado de baixo)', p: A, q: B, r: C, base: 8, height: 3},
  {key: 'BC', label: 'Base de 5 (o lado da direita)', p: B, q: C, r: A, base: 5, height: 4.8},
  {key: 'CA', label: 'Base de 5 (o lado da esquerda)', p: C, q: A, r: B, base: 5, height: 4.8},
];

const UNIT = 34;
// Raio do enquadramento, em unidades, em volta do centroide. O giro entre as
// duas bases de 5 passa por todas as direções, e os vértices A e B ficam a
// 4,12 do centroide: o quadro precisa caber o círculo inteiro.
const RAD = 4.35;
const PAD = 26;
const SIZE = 2 * RAD * UNIT + 2 * PAD;
const DURATION = 1.4;

// Ângulo que deixa o lado pq deitado, com o vértice r acima dele.
function targetAngle({p, q, r}) {
  let a = -Math.atan2(q[1] - p[1], q[0] - p[0]);
  const rotY = (pt) => Math.sin(a) * (pt[0] - G[0]) + Math.cos(a) * (pt[1] - G[1]);
  if (rotY(r) < rotY(p)) a += Math.PI;
  return a;
}

const rot = (pt, a) => {
  const x = pt[0] - G[0];
  const y = pt[1] - G[1];
  return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y];
};
const P = ([x, y]) => [PAD + (x + RAD) * UNIT, PAD + (RAD - y) * UNIT];

const text = (v) => mathNumber(v, 2).replace('{,}', ',');

export default function AreaTriangleBases({initial = 'AB'}) {
  const [choice, setChoice] = useState(initial);
  const from = useRef(targetAngle(OPTIONS.find((o) => o.key === initial)));
  const to = useRef(from.current);
  const {t, play} = useAnimation({duration: DURATION, autoplay: false});

  const k = ease(t / DURATION);
  const angle = from.current + (to.current - from.current) * k;
  const opt = OPTIONS.find((o) => o.key === choice);
  const settled = t >= DURATION - 1e-6;

  const choose = (key) => {
    if (key === choice) return;
    const o = OPTIONS.find((x) => x.key === key);
    from.current = angle;
    let target = targetAngle(o);
    // Gira pelo caminho mais curto.
    while (target - from.current > Math.PI) target -= 2 * Math.PI;
    while (target - from.current < -Math.PI) target += 2 * Math.PI;
    to.current = target;
    setChoice(key);
    play();
  };

  const tri = [A, B, C].map((pt) => rot(pt, angle));
  const p = rot(opt.p, angle);
  const q = rot(opt.q, angle);
  const r = rot(opt.r, angle);

  // Pé da perpendicular de r sobre a reta pq.
  const d = [q[0] - p[0], q[1] - p[1]];
  const len2 = d[0] * d[0] + d[1] * d[1];
  const u = ((r[0] - p[0]) * d[0] + (r[1] - p[1]) * d[1]) / len2;
  const foot = [p[0] + u * d[0], p[1] + u * d[1]];
  const outside = u < 0 || u > 1;
  const nearEnd = u < 0 ? p : q;

  const path = tri.map((pt, i) => `${i ? 'L' : 'M'} ${P(pt).join(' ')}`).join(' ') + ' Z';
  const [fx, fy] = P(foot);
  const [rx, ry] = P(r);
  const [px, py] = P(p);
  const [qx, qy] = P(q);
  // Quadradinho do ângulo reto, virado para o lado da base.
  const toward = u > 0.5 ? P(p) : P(q);
  const bl = Math.hypot(toward[0] - fx, toward[1] - fy) || 1;
  const hl = Math.hypot(rx - fx, ry - fy) || 1;
  const e1 = [((toward[0] - fx) / bl) * 11, ((toward[1] - fy) / bl) * 11];
  const e2 = [((rx - fx) / hl) * 11, ((ry - fy) / hl) * 11];

  const area = (opt.base * opt.height) / 2;

  return (
    <div className={shared.wrapper} data-explorer="area-triangle-bases">
      <figure className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{maxWidth: `${SIZE}px`}}
          role="img"
          aria-label="Triângulo de lados 5, 5 e 8 que gira até o lado escolhido ficar embaixo, com a altura relativa a esse lado."
        >
          {settled && outside && (
            <line x1={P(nearEnd)[0]} y1={P(nearEnd)[1]} x2={fx} y2={fy} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.5} strokeDasharray="5 4" />
          )}
          <path d={path} style={{fill: 'var(--mv-tone-1)', fillOpacity: 'var(--mv-fill-opacity)', stroke: 'var(--mv-tone-1)', strokeWidth: 2, strokeLinejoin: 'round'}} />
          {/* a base escolhida */}
          <line x1={px} y1={py} x2={qx} y2={qy} stroke="var(--mv-tone-2)" strokeWidth={4.5} strokeLinecap="round" />
          {settled && (
            <>
              <line x1={rx} y1={ry} x2={fx} y2={fy} stroke="var(--mv-tone-3)" strokeWidth={2.2} strokeDasharray="6 4" />
              <path d={`M ${fx + e1[0]} ${fy + e1[1]} L ${fx + e1[0] + e2[0]} ${fy + e1[1] + e2[1]} L ${fx + e2[0]} ${fy + e2[1]}`} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.6} />
              <SvgMath x={(px + qx) / 2} y={(py + qy) / 2 + 20} math={`b = ${mathNumber(opt.base)}`} tone={2} fontSize={14} halo />
              <SvgMath
                x={(rx + fx) / 2 + (u > 0.5 ? 14 : -14)}
                // Mais perto do pé que do vértice: ali o triângulo é mais
                // largo e o rótulo não cobre os lados.
                y={fy + (ry - fy) * 0.32}
                math={`h = ${mathNumber(opt.height)}`}
                anchor={u > 0.5 ? 'start' : 'end'}
                space={90}
                tone={3}
                fontSize={14}
                halo
              />
            </>
          )}
        </svg>
        <figcaption className={geo.caption}>
          Qualquer lado pode ser a base. A altura relativa a ele sai do vértice oposto e cai em ângulo reto sobre a reta desse lado, prolongada em tracejado quando o pé cai fora.
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Base escolhida: <strong>{text(opt.base)}</strong>. Altura relativa a ela: <strong>{text(opt.height)}</strong>.
        </p>
        <div className={shared.formula}>
          <Formula math={`A = \\frac{b \\times h}{2} = \\frac{${mathNumber(opt.base)} \\times ${mathNumber(opt.height)}}{2} = ${mathNumber(area)}`} />
        </div>
        <p className={shared.hint}>
          {opt.key === 'AB'
            ? 'A altura cai dentro do triângulo, no meio da base.'
            : 'O pé da altura caiu fora do lado escolhido: o ângulo entre os dois lados de 5 é obtuso. A base foi prolongada só para receber a perpendicular, e a área continua 12.'}
        </p>
      </div>

      <div className={shared.buttons} role="group" aria-label="Escolha a base">
        {OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => choose(o.key)}
            aria-pressed={o.key === choice}
            style={o.key === choice ? {borderColor: 'var(--mv-tone-2)', fontWeight: 600} : undefined}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
