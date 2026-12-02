import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Duas variáveis contínuas com valores em [0, 1] (lição 12.13): o quadrado
// [0, 1] × [0, 1] visto de cima, com a densidade de cada variável sozinha
// (a marginal) desenhada em cima (X) e à direita (Y).
//
// - `cenarios`: pontos (X, Y) sorteados com semente fixa, um botão por
//   cenário: 'independentes' (X e Y sorteados separados), 'iguais' (Y = X) e
//   'opostos' (Y = 1 − X). As marginais saem como histogramas dos próprios
//   pontos (10 faixas, altura reescalada para densidade), com a densidade
//   teórica tracejada. O painel conta os pontos que caem na `regiao`.
// - `regioes`: polígonos sombreados no tom 2; com mais de um, botões.
// - `suporte`: polígono onde a densidade é positiva (tom 1 claro).
// - `margX`, `margY`, `margMax`: densidades marginais desenhadas nas bordas.
// - `faixa`: a faixa y0 ≤ y ≤ y0 + h, que encolhe (animação na entrada e
//   deslizante em h). A parte da faixa dentro do suporte fica no tom 2 claro,
//   a parte com x ≤ a no tom 2 forte; a reta x = a é tracejada (tom 3). O
//   painel mostra P(X ≤ a | y0 ≤ Y ≤ y0 + h) por `razao(h)`, e o limite.
// - `pontos`, `guias`: pontos marcados; uma guia `{from: [x, y], ate:
//   'margX' | 'margY', tex, tone}` é um tracejado que sai do ponto e sobe até a
//   curva da marginal de cima (ou vai até a da direita), com uma bolinha e o
//   valor `tex` lá.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const MUTED = 'var(--ifm-color-emphasis-500)';

const S = 240; // lado do quadrado em px
const L = 40; // margem esquerda
const T = 74; // topo do quadrado (painel da marginal de X acima)
const MH = 52; // altura dos painéis das marginais
const GAP = 10;
const W = L + S + GAP + MH + 44;
const H = T + S + 34;

const sx = (x) => L + x * S;
const sy = (y) => T + S - y * S;
// painel de cima: altura v (densidade) → y em px
const topY = (v, vmax) => T - GAP - (v / vmax) * MH;
// painel da direita: densidade v → x em px
const dirX = (v, vmax) => L + S + GAP + (v / vmax) * MH;

const poly = (pts) => pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ');

function gerar(tipo, n, semente) {
  const s = criarSorteio(semente);
  const out = [];
  for (let k = 0; k < n; k += 1) {
    const u = s.uniforme();
    const v = s.uniforme();
    if (tipo === 'iguais') out.push([u, u]);
    else if (tipo === 'opostos') out.push([u, 1 - u]);
    else out.push([u, v]);
  }
  return out;
}

function dentroPoligono([x, y], pts) {
  let dentro = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

export default function ConjuntaPlano({
  cenarios,
  n = 300,
  semente = 12,
  regioes = [],
  suporte,
  margX,
  margY,
  margMax = 1.5,
  margXTex = 'p_X(x)',
  margYTex = 'p_Y(y)',
  faixa,
  pontos = [],
  guias = [],
  eixos = ['x', 'y'],
  explorer = 'conjunta-plano',
  caption,
}) {
  const [cen, setCen] = useState(0);
  const [reg, setReg] = useState(0);
  const [seed, setSeed] = useState(semente);
  const hMin = faixa?.hMin ?? 0.01;
  const hMax = faixa?.hMax ?? 0.3;
  const [hManual, setHManual] = useState(null);
  const {ref, t, play, playing} = useAnimation({duration: faixa ? 3.2 : 0.1, autoplay: Boolean(faixa)});
  const hAnim = hMax + (hMin - hMax) * Math.min(1, t / 3.2);
  const h = hManual ?? hAnim;

  const tipo = cenarios?.[cen]?.tipo;
  const pts = useMemo(() => (cenarios ? gerar(tipo, n, seed) : []), [cenarios, tipo, n, seed]);
  const regiao = regioes[reg];
  const kDentro = regiao ? pts.filter((pt) => dentroPoligono(pt, regiao.poligono)).length : 0;

  // histogramas das marginais (densidade: contagem / (n × largura))
  const NB = 10;
  const histX = Array(NB).fill(0);
  const histY = Array(NB).fill(0);
  for (const [x, y] of pts) {
    histX[Math.min(NB - 1, Math.floor(x * NB))] += 1;
    histY[Math.min(NB - 1, Math.floor(y * NB))] += 1;
  }
  const dens = (c) => c / (pts.length * (1 / NB) || 1);

  const curvaTopo = (f) => {
    const out = [];
    for (let k = 0; k <= 100; k += 1) {
      const x = k / 100;
      out.push(`${sx(x).toFixed(1)},${topY(Math.min(f(x), margMax), margMax).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const curvaDir = (f) => {
    const out = [];
    for (let k = 0; k <= 100; k += 1) {
      const y = k / 100;
      out.push(`${dirX(Math.min(f(y), margMax), margMax).toFixed(1)},${sy(y).toFixed(1)}`);
    }
    return out.join(' ');
  };

  const clipId = `clip-${explorer}`;
  const temMarg = Boolean(margX || margY || cenarios);

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${Math.round(W * 1.25)}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="O quadrado de lado 1 com os pares (x, y) e a densidade de cada variável nas bordas."
        >
          <defs>
            {suporte && (
              <clipPath id={clipId}>
                <polygon points={poly(suporte)} />
              </clipPath>
            )}
          </defs>
          {/* chão do quadrado */}
          <rect x={sx(0)} y={sy(1)} width={S} height={S} fill="none" stroke={INK} strokeWidth={1.2} />
          {suporte && <polygon points={poly(suporte)} fill={tone(1)} opacity={0.22} stroke={tone(1)} strokeWidth={1.6} />}
          {regiao && <polygon points={poly(regiao.poligono)} fill={tone(2)} opacity={0.3} stroke={tone(2)} strokeWidth={2} />}

          {faixa && (
            <g>
              <rect x={sx(0)} y={sy(faixa.y0 + h)} width={S} height={h * S} fill={tone(2)} opacity={0.12} />
              <g clipPath={suporte ? `url(#${clipId})` : undefined}>
                <rect x={sx(0)} y={sy(faixa.y0 + h)} width={S} height={h * S} fill={tone(2)} opacity={0.3} />
                <rect x={sx(0)} y={sy(faixa.y0 + h)} width={faixa.a * S} height={h * S} fill={tone(2)} opacity={0.6} />
              </g>
              <line x1={sx(0)} y1={sy(faixa.y0)} x2={sx(1)} y2={sy(faixa.y0)} stroke={tone(2)} strokeWidth={1.2} />
              <line x1={sx(0)} y1={sy(faixa.y0 + h)} x2={sx(1)} y2={sy(faixa.y0 + h)} stroke={tone(2)} strokeWidth={1.2} />
              <line x1={sx(faixa.a)} y1={sy(0)} x2={sx(faixa.a)} y2={sy(1)} stroke={tone(3)} strokeWidth={2} strokeDasharray="6 4" />
              <SvgMath x={sx(faixa.a) + 4} y={sy(0) - 14} anchor="start" math={`x = ${numTex(faixa.a, 2)}`} fontSize={12} tone={3} space={90} halo />
              <SvgMath x={sx(0) - 4} y={sy(faixa.y0)} anchor="end" math={numTex(faixa.y0, 2)} fontSize={11} space={36} tone={2} />
            </g>
          )}

          {pts.map(([x, y], k) => (
            <circle key={k} cx={sx(x)} cy={sy(y)} r={2.1} fill={tone(1)} opacity={0.75} />
          ))}

          {regiao?.tex && <SvgMath x={sx(regiao.at[0])} y={sy(regiao.at[1])} math={regiao.tex} fontSize={13} space={140} halo tone={2} />}

          {guias.map((g, k) => {
            // destino: 'margX' sobe até a curva de cima; 'margY' vai até a curva da direita (com bolinha)
            const x1 = sx(g.from[0]);
            const y1 = sy(g.from[1]);
            let x2 = x1;
            let y2 = y1;
            if (g.ate === 'margX') y2 = topY(Math.min(margX(g.from[0]), margMax), margMax);
            if (g.ate === 'margY') x2 = dirX(Math.min(margY(g.from[1]), margMax), margMax);
            const cor = g.tone ? tone(g.tone) : MUTED;
            return (
              <g key={`gu${k}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={1.2} strokeDasharray="4 3" />
                <circle cx={x2} cy={y2} r={3.6} fill={cor} />
                {g.tex && (
                  <SvgMath
                    x={x2 + (g.ate === 'margY' ? 6 : 0)}
                    y={y2 + (g.ate === 'margX' ? -13 : 0)}
                    anchor={g.ate === 'margY' ? 'start' : 'middle'}
                    math={g.tex}
                    fontSize={11}
                    space={60}
                    tone={g.tone}
                    halo
                  />
                )}
              </g>
            );
          })}
          {pontos.map((p, k) => (
            <g key={`p${k}`}>
              <circle cx={sx(p.at[0])} cy={sy(p.at[1])} r={4.5} fill={tone(p.tone ?? 3)} stroke="var(--mv-paper)" strokeWidth={1.2} />
              {p.tex && (
                <SvgMath x={sx(p.at[0]) + (p.dx ?? 8)} y={sy(p.at[1]) + (p.dy ?? -14)} anchor={p.anchor ?? 'start'} math={p.tex} fontSize={12.5} space={150} halo tone={p.tone ?? 3} />
              )}
            </g>
          ))}

          {/* eixos do quadrado */}
          {[0, 0.5, 1].map((v) => (
            <g key={`tk${v}`}>
              <line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(0) + 4} stroke={INK} />
              <SvgMath x={sx(v)} y={sy(0) + 14} math={numTex(v, 1)} fontSize={11} space={30} />
              <line x1={sx(0) - 4} y1={sy(v)} x2={sx(0)} y2={sy(v)} stroke={INK} />
              {!(faixa && Math.abs(v - faixa.y0) < 0.08) && <SvgMath x={sx(0) - 7} y={sy(v)} anchor="end" math={numTex(v, 1)} fontSize={11} space={30} />}
            </g>
          ))}
          <SvgMath x={sx(1) - 4} y={sy(0) + 28} anchor="end" math={eixos[0]} fontSize={13} space={40} />
          <SvgMath x={sx(0) - 24} y={sy(1) + 2} math={eixos[1]} fontSize={13} space={30} />

          {/* marginais */}
          {temMarg && (
            <g>
              <line x1={sx(0)} y1={topY(0, margMax)} x2={sx(1)} y2={topY(0, margMax)} stroke={INK} strokeWidth={1} />
              <line x1={dirX(0, margMax)} y1={sy(0)} x2={dirX(0, margMax)} y2={sy(1)} stroke={INK} strokeWidth={1} />
              {cenarios &&
                histX.map((c, k) => (
                  <rect
                    key={`hx${k}`}
                    x={sx(k / NB) + 0.5}
                    y={topY(Math.min(dens(c), margMax), margMax)}
                    width={S / NB - 1}
                    height={topY(0, margMax) - topY(Math.min(dens(c), margMax), margMax)}
                    fill={tone(1)}
                    opacity={0.45}
                  />
                ))}
              {cenarios &&
                histY.map((c, k) => (
                  <rect
                    key={`hy${k}`}
                    x={dirX(0, margMax)}
                    y={sy((k + 1) / NB) + 0.5}
                    width={dirX(Math.min(dens(c), margMax), margMax) - dirX(0, margMax)}
                    height={S / NB - 1}
                    fill={tone(1)}
                    opacity={0.45}
                  />
                ))}
              {margX && <polyline points={curvaTopo(margX)} fill="none" stroke={tone(cenarios ? 3 : 1)} strokeWidth={2} strokeDasharray={cenarios ? '5 3' : undefined} />}
              {margY && <polyline points={curvaDir(margY)} fill="none" stroke={tone(cenarios ? 3 : 1)} strokeWidth={2} strokeDasharray={cenarios ? '5 3' : undefined} />}
              <SvgMath x={sx(0) - 4} y={topY(margMax, margMax) + 2} anchor="end" math={margXTex} fontSize={11.5} space={L + 4} />
              <SvgMath x={dirX(margMax, margMax)} y={sy(1) - 14} anchor="end" math={margYTex} fontSize={11.5} space={110} />
              {/* referência: densidade 1 */}
              <line x1={sx(0)} y1={topY(1, margMax)} x2={sx(1) + 4} y2={topY(1, margMax)} stroke={MUTED} strokeWidth={0.8} strokeDasharray="2 3" />
              <SvgMath x={sx(1) + 7} y={topY(1, margMax)} anchor="start" math="1" fontSize={10.5} space={20} />
              <line x1={dirX(1, margMax)} y1={sy(1)} x2={dirX(1, margMax)} y2={sy(0) + 4} stroke={MUTED} strokeWidth={0.8} strokeDasharray="2 3" />
              <SvgMath x={dirX(1, margMax)} y={sy(0) + 14} math="1" fontSize={10.5} space={20} />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        {cenarios && cenarios[cen].painel && cenarios[cen].painel.map((m, k) => (
          <p key={`cp${k}`} className={shared.formula}>
            <Formula math={m} />
          </p>
        ))}
        {cenarios && regiao && (
          <p>
            Pontos sorteados dentro da região: {kDentro} de {pts.length} (fração {numTex(kDentro / pts.length, 3, true).replace('{,}', ',')}).
          </p>
        )}
        {!cenarios && regiao?.painel && regiao.painel.map((m, k) => (
          <p key={`rp${k}`} className={shared.formula} style={{color: tone(2)}}>
            <Formula math={m} />
          </p>
        ))}
        {faixa && (
          <>
            <label className={shared.control}>
              <span>
                Largura da faixa: <Formula math={`h = ${numTex(h, 3)}`} />
              </span>
              <input
                type="range"
                min={hMin}
                max={hMax}
                step={0.005}
                value={h}
                onChange={(e) => setHManual(Number(e.target.value))}
              />
            </label>
            <p className={shared.formula} style={{color: tone(2)}}>
              <Formula math={`${faixa.tex} ${igualOuAprox(faixa.razao(h), 4)} ${numTex(faixa.razao(h), 4)}`} />
            </p>
            {faixa.limiteTex && (
              <p className={shared.formula}>
                <Formula math={faixa.limiteTex} />
              </p>
            )}
          </>
        )}
      </div>

      {(cenarios && cenarios.length > 1) && (
        <div className={shared.buttons}>
          {cenarios.map((c, k) => (
            <button key={c.botao} type="button" aria-pressed={cen === k} onClick={() => setCen(k)} style={cen === k ? {borderColor: tone(1), fontWeight: 700} : undefined}>
              {c.botao}
            </button>
          ))}
          <button type="button" onClick={() => setSeed((v) => v + 1)}>
            Sortear de novo
          </button>
        </div>
      )}
      {regioes.length > 1 && (
        <div className={shared.buttons}>
          {regioes.map((r, k) => (
            <button key={r.botao} type="button" aria-pressed={reg === k} onClick={() => setReg(k)} style={reg === k ? {borderColor: tone(2), fontWeight: 700} : undefined}>
              {r.botao}
            </button>
          ))}
        </div>
      )}
      {faixa && (
        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setHManual(null);
              play();
            }}
          >
            Ver a faixa encolher de novo
          </button>
        </div>
      )}
    </div>
  );
}
