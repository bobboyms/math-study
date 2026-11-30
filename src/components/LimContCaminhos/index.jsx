import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Dois lados na reta, infinitos caminhos no plano (lição 9.32).
//
// À esquerda, a reta do Cálculo 1: um ponto a e as duas únicas maneiras de
// chegar a ele, pela esquerda (tom 1) e pela direita (tom 2). À direita, o
// plano: o ponto (a, b) e vários caminhos chegando a ele, por retas de
// várias direções (tom 1) e por curvas, uma parábola e uma espiral (tom 2).
// O tom 3 fica só para o disco. A animação leva uma bolinha por cada
// caminho até perto do ponto;
// no quadro final aparece o disco tracejado em volta de (a, b), que é o que
// “perto de (a, b)” quer dizer no plano.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const DUR = 4.2;

// geometria (unidades do viewBox)
const W = 470;
const H = 268;
const LINE_Y = 150;
const LX0 = 18;
const LX1 = 168;
const LA = (LX0 + LX1) / 2;
const PX = 340; // centro do painel do plano
const PY = 140;
const R = 98; // meio lado do quadrado do plano

// caminhos no plano, em coordenadas relativas (−1 a 1, y para cima),
// cada um de s = 0 (longe) a s = 1 (no ponto)
const CAMINHOS = [
  {tone: 1, p: (s) => [-0.95 * (1 - s), 0.95 * (1 - s)]},
  {tone: 1, p: (s) => [0.98 * (1 - s), 0]},
  {tone: 1, p: (s) => [0.35 * (1 - s), -0.95 * (1 - s)]},
  {tone: 1, p: (s) => [-0.98 * (1 - s), -0.3 * (1 - s)]},
  {tone: 2, p: (s) => {
    const u = 0.95 * (1 - s);
    return [u, (u * u) / 0.95];
  }},
  {tone: 2, p: (s) => {
    const rr = 0.82 * (1 - s);
    const a = -2.4 + 3.4 * Math.PI * s;
    return [rr * Math.cos(a), rr * Math.sin(a)];
  }},
];

const toSvg = ([u, v]) => [PX + u * R, PY - v * R];

function trilha(fn, s1) {
  const n = 80;
  const pts = [];
  for (let k = 0; k <= n; k += 1) {
    const s = (s1 * k) / n;
    pts.push(toSvg(fn(s)));
  }
  return pts.map((p, k) => `${k ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

const SMAX = 0.93; // as bolinhas param um pouco antes do ponto

export default function LimContCaminhos({caption, explorer = 'lim-cont-caminhos'}) {
  const {ref, t, play, playing} = useAnimation({duration: DUR});
  const s = SMAX * ease(Math.min(1, t / (DUR - 0.9)));
  const disco = ease((t - (DUR - 0.8)) / 0.8);

  // na reta: bolinhas vindo de cada lado
  const xl = LX0 + 6 + (LA - 12 - LX0 - 6) * (s / SMAX);
  const xr = LX1 - 6 - (LX1 - 6 - LA - 12) * (s / SMAX);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: '0 0 0.5rem'}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: 560, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="À esquerda, uma reta com um ponto a e duas setas chegando a ele, uma de cada lado. À direita, um plano com o ponto (a, b) e seis caminhos chegando a ele: quatro retas de direções diferentes, uma parábola e uma espiral."
        >
          <defs>
            {[1, 2, 3].map((k) => (
              <marker key={k} id={`lcc-seta-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill={toneVar(k)} />
              </marker>
            ))}
          </defs>

          {/* títulos */}
          <SvgMath x={(LX0 + LX1) / 2} y={22} math="\text{na reta: dois lados}" fontSize={15} />
          <SvgMath x={PX} y={22} math="\text{no plano: infinitos caminhos}" fontSize={15} />

          {/* a reta */}
          <line x1={LX0} y1={LINE_Y} x2={LX1} y2={LINE_Y} stroke={INK} strokeWidth={1.4} />
          <line x1={LX0 + 6} y1={LINE_Y} x2={xl} y2={LINE_Y} stroke={toneVar(1)} strokeWidth={3.2} markerEnd="url(#lcc-seta-1)" />
          <line x1={LX1 - 6} y1={LINE_Y} x2={xr} y2={LINE_Y} stroke={toneVar(2)} strokeWidth={3.2} markerEnd="url(#lcc-seta-2)" />
          <circle cx={LA} cy={LINE_Y} r={4.5} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.8} />
          <SvgMath x={LA} y={LINE_Y + 20} math="a" fontSize={16} />
          <SvgMath x={LX0 + 28} y={LINE_Y - 22} math="\text{esquerda}" fontSize={13} tone={1} />
          <SvgMath x={LX1 - 26} y={LINE_Y - 22} math="\text{direita}" fontSize={13} tone={2} />

          {/* o plano */}
          <rect x={PX - R} y={PY - R} width={2 * R} height={2 * R} fill="none" stroke="var(--mv-guide)" strokeWidth={1} />
          {disco > 0 && (
            <circle
              cx={PX}
              cy={PY}
              r={0.3 * R}
              fill={toneVar(3)}
              fillOpacity={0.1 * disco}
              stroke={toneVar(3)}
              strokeOpacity={disco}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          )}
          {CAMINHOS.map((c, k) => {
            const tip = toSvg(c.p(s));
            return (
              <g key={k}>
                <path d={trilha(c.p, s)} fill="none" stroke={toneVar(c.tone)} strokeWidth={2.4} strokeLinecap="round" />
                <circle cx={tip[0]} cy={tip[1]} r={4} fill={toneVar(c.tone)} stroke="var(--mv-paper)" strokeWidth={1.5} />
              </g>
            );
          })}
          <circle cx={PX} cy={PY} r={4.5} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.8} />
          <SvgMath x={PX + 30} y={PY + 16} math="(a, b)" fontSize={15} halo />
          {disco > 0.5 && (
            <SvgMath x={PX} y={PY + R + 16} math="\text{disco em volta de } (a, b)" fontSize={13} tone={3} />
          )}
        </svg>
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
