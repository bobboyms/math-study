import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// O teste da diferenciabilidade em gráfico (lição 9.33).
// Para um ponto e um plano candidato, o erro do plano num passo (h, k) é
// E(h, k) = f(a + h, b + k) − plano. O gráfico mostra, para oito direções
// (de 45° em 45°), a razão |E| ÷ ρ em função do tamanho do passo ρ = √(h² + k²).
// Diferenciável quer dizer: todas as curvas descem a 0 quando ρ vai a 0.
//
// Três casos (botões):
// - certo:  f = x²y em (1, 2), plano tangente 2 + 4h + k;
// - errado: f = x²y em (1, 2), plano 2 + 3h + k (inclinação errada em x);
// - sem:    f = xy/√(x² + y²), com 0 na origem, e o plano z = 0 das parciais.
// O deslizante escolhe ρ; o painel dá o maior |E| e o maior |E| ÷ ρ entre as
// oito direções.

const CASES = {
  certo: {
    button: 'x²y com o plano tangente',
    E: (h, k) => 2 * h * h + 2 * h * k + h * h * k,
    tex: 'E = f(1 + h,\\ 2 + k) - (2 + 4h + k)',
  },
  errado: {
    button: 'x²y com um plano errado',
    E: (h, k) => h + 2 * h * h + 2 * h * k + h * h * k,
    tex: 'E = f(1 + h,\\ 2 + k) - (2 + 3h + k)',
  },
  sem: {
    button: 'xy/√(x² + y²) na origem',
    E: (h, k) => (h === 0 && k === 0 ? 0 : (h * k) / Math.hypot(h, k)),
    tex: 'E = \\frac{hk}{\\sqrt{h^2 + k^2}} - 0',
  },
};
const ORDER = ['certo', 'errado', 'sem'];

const W = 480;
const H = 290;
const ML = 52;
const MR = 18;
const MT = 18;
const MB = 44;
const RMAX = 0.5;
const YMAX = 2.2;
const DIRS = [0, 45, 90, 135, 180, 225, 270, 315];

const px = (r) => ML + (r / RMAX) * (W - ML - MR);
const py = (v) => H - MB - (v / YMAX) * (H - MT - MB);

const num = (v, d = 3) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};

export default function PlanoTangenteRazao({caption, explorer = 'plano-tangente-razao', initial = 'certo'}) {
  const [which, setWhich] = useState(initial);
  const [rho, setRho] = useState(0.3);
  const c = CASES[which];

  const ratio = (deg, r) => {
    const a = (deg * Math.PI) / 180;
    return Math.abs(c.E(r * Math.cos(a), r * Math.sin(a))) / r;
  };

  const paths = DIRS.map((deg) => {
    const pts = [];
    for (let i = 1; i <= 120; i += 1) {
      const r = (RMAX * i) / 120;
      pts.push(`${i === 1 ? 'M' : 'L'} ${px(r).toFixed(1)} ${py(Math.min(ratio(deg, r), YMAX * 1.05)).toFixed(1)}`);
    }
    return pts.join(' ');
  });

  let maxE = 0;
  let maxR = 0;
  DIRS.forEach((deg) => {
    const v = ratio(deg, rho);
    maxR = Math.max(maxR, v);
    maxE = Math.max(maxE, v * rho);
  });

  const xt = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const yt = [0, 0.5, 1, 1.5, 2];

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.6rem'}}>
        {ORDER.map((key) => (
          <button key={key} type="button" aria-pressed={which === key} onClick={() => setWhich(key)} style={which === key ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600} : undefined}>
            {CASES[key].button}
          </button>
        ))}
      </div>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label="Para oito direções de passo, o erro do plano dividido pelo tamanho do passo, em função do tamanho do passo.">
          <defs>
            <clipPath id={`clip-${explorer}`}>
              <rect x={ML} y={MT - 2} width={W - ML - MR} height={H - MT - MB + 2} />
            </clipPath>
          </defs>
          {yt.map((v) => (
            <g key={`y${v}`}>
              <line x1={ML} y1={py(v)} x2={W - MR} y2={py(v)} stroke="var(--mv-guide)" strokeWidth={0.6} strokeOpacity={0.5} />
              <SvgMath x={ML - 8} y={py(v)} math={num(v, 1)} anchor="end" fontSize={12} />
            </g>
          ))}
          {xt.map((v) => (
            <g key={`x${v}`}>
              <line x1={px(v)} y1={H - MB} x2={px(v)} y2={H - MB + 5} stroke="var(--ifm-font-color-base)" strokeWidth={1} />
              <SvgMath x={px(v)} y={H - MB + 16} math={num(v, 1)} fontSize={12} />
            </g>
          ))}
          <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} stroke="var(--ifm-font-color-base)" strokeWidth={1.2} />
          <line x1={ML} y1={H - MB} x2={ML} y2={MT - 4} stroke="var(--ifm-font-color-base)" strokeWidth={1.2} />
          <SvgMath x={(ML + W - MR) / 2} y={H - 10} math="\text{tamanho do passo } \rho = \sqrt{h^2 + k^2}" fontSize={13} />
          <SvgMath x={ML + 8} y={MT + 4} math="\lvert E \rvert \div \rho" anchor="start" fontSize={13} halo />

          <g clipPath={`url(#clip-${explorer})`}>
            {paths.map((d, i) => (
              <path key={DIRS[i]} d={d} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2} strokeOpacity={0.85} />
            ))}
          </g>
          <line x1={px(rho)} y1={MT} x2={px(rho)} y2={H - MB} stroke="var(--mv-tone-2)" strokeWidth={1.6} strokeDasharray="5 4" />
          {DIRS.map((deg) => {
            const v = ratio(deg, rho);
            if (v > YMAX) return null;
            return <circle key={`p${deg}`} cx={px(rho)} cy={py(v)} r={3.6} fill="var(--mv-tone-2)" stroke="var(--mv-paper)" strokeWidth={1.2} />;
          })}
        </svg>
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={c.tex} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{com } \\rho = ${num(rho, 3)}\\text{: maior } \\lvert E \\rvert \\approx ${num(maxE, 4)}, \\qquad \\text{maior } \\lvert E \\rvert \\div \\rho \\approx ${num(maxR, 3)}`} />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Tamanho do passo: <strong>ρ = {num(rho, 3).replace('{,}', ',')}</strong>
          </span>
          <input type="range" min={0.005} max={0.5} step={0.005} value={rho} onChange={(e) => setRho(Number(e.target.value))} aria-label="Tamanho do passo" />
        </label>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
