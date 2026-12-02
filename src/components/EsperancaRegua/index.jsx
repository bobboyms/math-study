import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// A régua equilibrada da esperança (lição 12.7, Esperança).
//
// Cada valor x da distribuição é um bloco em pé sobre uma régua, na posição
// x, com altura (peso) proporcional a p(x). A régua está sobre um apoio (o
// triângulo cheio, tom 2) na posição c. Cada bloco empurra a régua para o seu
// lado com força de giro (x − c)·p(x); a soma é E[X] − c, porque os pesos somam
// 1. Por isso a régua pende para a direita quando c < E[X], para a esquerda
// quando c > E[X], e fica horizontal só com o apoio em E[X]. A inclinação
// desenhada é proporcional a E[X] − c (limitada a 9 graus): é um indicador do
// lado para onde a régua gira, e não uma simulação física.
//
//   apoioLivre: deslizante na posição c do apoio, triângulo vazado em E[X] e
//               botão “Pôr o apoio na esperança” (animado).
//   ajustavel:  índice de um valor cuja chance tem deslizante; as outras
//               chances são reescaladas na mesma proporção para a soma
//               continuar 1.
//   marca:      {x, tex}: um losango no chão (tom 3) com rótulo, por exemplo
//               g(E[X]) para comparar com E[g(X)].
// Sem apoioLivre, o apoio fica sempre na esperança.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const REGUA = 'var(--ifm-color-emphasis-200)';
const W = 480;
const L = 30;
const R = W - 30;
const YR = 168;
const RH = 18;
const HB = 118;
const TRI = 36;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function EsperancaRegua({
  valores,
  probs,
  valoresTex,
  probsTex,
  marcasRegua,
  janela,
  nome = 'X',
  apoio,
  apoioLivre = false,
  faixaApoio,
  ajustavel,
  faixaPeso = [0.02, 0.9, 0.01],
  marca,
  pMax,
  caption,
  explorer = 'esperanca-regua',
}) {
  const j = ajustavel;
  const [w, setW] = useState(j == null ? null : probs[j]);
  const ps =
    j == null
      ? probs
      : probs.map((p, i) => (i === j ? w : (p * (1 - w)) / (1 - probs[j])));
  const E = valores.reduce((s, x, i) => s + x * ps[i], 0);
  const E0 = valores.reduce((s, x, i) => s + x * probs[i], 0);

  const [c, setC] = useState(apoio ?? E0);
  const [anim, setAnim] = useState({from: c, to: c});
  const {ref, t, total, playing, play, stop} = useAnimation({duration: 1.4, autoplay: false});
  const cLivre = playing ? anim.from + (anim.to - anim.from) * ease(t / total) : c;
  const cAgora = apoioLivre ? cLivre : E;

  const [x0, x1] = janela ?? [Math.min(...valores), Math.max(...valores)];
  const folga = (x1 - x0) * 0.06 || 1;
  const a = x0 - folga;
  const b = x1 + folga;
  const X = (v) => L + ((v - a) / (b - a)) * (R - L);

  const ordenados = [...valores].sort((u, v) => u - v);
  let menor = Infinity;
  for (let i = 1; i < ordenados.length; i += 1) {
    menor = Math.min(menor, X(ordenados[i]) - X(ordenados[i - 1]));
  }
  const bw = clamp(Number.isFinite(menor) ? menor * 0.62 : 36, 6, 36);
  const topo = pMax ?? Math.max(...probs);
  const altura = (p) => (p / topo) * HB;

  const diff = E - cAgora;
  const cx = X(cAgora);
  // inclinação máxima: a ponta mais longe da régua não pode descer abaixo do
  // chão (o chão fica TRI pixels abaixo da régua)
  const braco = Math.max(cx - (L - 8), R + 8 - cx);
  const angMax = Math.min(9, (Math.asin(Math.min(1, (TRI - 6) / braco)) * 180) / Math.PI);
  const ang = Math.abs(diff) < 1e-9 ? 0 : clamp((diff / (b - a)) * 90, -angMax, angMax);
  const cy = YR + RH;
  const rad = (ang * Math.PI) / 180;
  const rot = (px, py) => [
    cx + (px - cx) * Math.cos(rad) - (py - cy) * Math.sin(rad),
    cy + (px - cx) * Math.sin(rad) + (py - cy) * Math.cos(rad),
  ];

  const vTex = (i) => (valoresTex ? valoresTex[i] : numTex(valores[i], 2));
  const pTex = (i) => (probsTex && j == null ? probsTex[i] : numTex(ps[i], 2));
  const ticks = marcasRegua ?? valores;
  // 1 000 e 1 200 com o mesmo espaço fino dos milhares (o numTex só o põe a
  // partir de cinco algarismos)
  const milhar = (v) => numTex(v, 2).replace(/^(-?\d)(\d{3})(?=$|\{)/, '$1\\,$2');
  const tickTex = (v) => {
    const i = valores.indexOf(v);
    return i >= 0 ? vTex(i) : milhar(v);
  };

  const chao = cy + TRI;
  const linhas = [];
  linhas.push({
    x: cx,
    tex: apoioLivre ? '\\text{apoio}' : `\\text{apoio em } \\mathbb{E}[${nome}] ${igualOuAprox(E, 2)} ${numTex(E, 2)}`,
    tom: 2,
  });
  if (apoioLivre) linhas.push({x: X(E), tex: `\\mathbb{E}[${nome}]`, tom: 2});
  if (marca) linhas.push({x: X(marca.x), tex: marca.tex, tom: 3});
  const H = chao + 20 * linhas.length + 12;

  const lado = Math.abs(diff) < 0.005 ? 'fica em equilíbrio' : diff > 0 ? 'pende para a direita' : 'pende para a esquerda';
  const termos = valores.map((x, i) => `${vTex(i)} \\times ${pTex(i)}`).join(' + ');
  const eTex = numTex(E, 2);

  const moverApoio = (v) => {
    if (playing) stop();
    setC(v);
  };
  const levarAoCentro = () => {
    setAnim({from: cLivre, to: E});
    setC(E);
    play();
  };
  const [fa0, fa1, fpasso] = faixaApoio ?? [x0, x1, (x1 - x0) / 100];

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Blocos com altura igual à chance de cada valor, em pé sobre uma régua apoiada num triângulo. A esperança é ${eTex.replace('{,}', ',')}; a régua ${lado}.`}
        >
          <line x1={L - 14} y1={chao} x2={R + 14} y2={chao} stroke={INK} strokeWidth={1.2} />
          <g transform={`rotate(${ang.toFixed(3)} ${cx.toFixed(2)} ${cy})`}>
            <rect x={L - 8} y={YR} width={R - L + 16} height={RH} fill={REGUA} stroke={INK} strokeWidth={1.2} rx={2} />
            {ticks.map((v) => (
              <line key={`t${v}`} x1={X(v)} y1={YR} x2={X(v)} y2={YR + 5} stroke={INK} strokeWidth={1} />
            ))}
            {valores.map((x, i) => (
              <rect
                key={`b${i}`}
                x={X(x) - bw / 2}
                y={YR - altura(ps[i])}
                width={bw}
                height={Math.max(altura(ps[i]), 0.5)}
                fill={tone(1)}
                fillOpacity={0.45}
                stroke={tone(1)}
                strokeWidth={1.4}
              />
            ))}
          </g>
          {ticks.map((v) => {
            const [px, py] = rot(X(v), YR + RH / 2 + 1);
            return <SvgMath key={`n${v}`} x={px} y={py} math={tickTex(v)} fontSize={11} space={44} />;
          })}
          {valores.map((x, i) => {
            const [px, py] = rot(X(x), YR - altura(ps[i]) - 11);
            return <SvgMath key={`p${i}`} x={px} y={py} math={pTex(i)} fontSize={12} tone={1} space={56} />;
          })}
          {apoioLivre && (
            <path
              d={`M ${X(E).toFixed(1)} ${cy + 3} L ${(X(E) - 9).toFixed(1)} ${chao} L ${(X(E) + 9).toFixed(1)} ${chao} Z`}
              fill="none"
              stroke={tone(2)}
              strokeWidth={1.6}
              strokeDasharray="3 2"
            />
          )}
          <path
            d={`M ${cx.toFixed(1)} ${cy} L ${(cx - 11).toFixed(1)} ${chao} L ${(cx + 11).toFixed(1)} ${chao} Z`}
            fill={tone(2)}
            stroke={tone(2)}
            strokeWidth={1.4}
          />
          {marca && (
            <path
              d={`M ${X(marca.x)} ${chao - 6} L ${X(marca.x) + 6} ${chao} L ${X(marca.x)} ${chao + 6} L ${X(marca.x) - 6} ${chao} Z`}
              fill={tone(3)}
            />
          )}
          {linhas.map((li, k) => {
            const y = chao + 14 + 20 * k;
            // O rótulo do apoio vai para o lado oposto ao das outras marcas, e
            // cada marca escreve o seu rótulo para longe do apoio: assim a
            // linha tracejada de uma marca não atravessa o rótulo do apoio.
            const outras = linhas.slice(1);
            let anchor = 'middle';
            let x = li.x;
            if (k === 0 && outras.length) {
              const esquerda = outras.some((o) => o.x < cx - 1);
              anchor = esquerda ? 'start' : 'end';
              x = esquerda ? cx + 13 : cx - 13;
            } else if (k > 0) {
              anchor = li.x < cx - 1 ? 'end' : 'start';
              x = anchor === 'end' ? li.x + 8 : li.x - 8;
            }
            if (anchor === 'start') x = Math.min(x, W - 170);
            if (anchor === 'end') x = Math.max(x, 170);
            if (anchor === 'middle') x = clamp(x, 85, W - 85);
            return (
              <g key={`l${k}`}>
                {k > 0 && <line x1={li.x} y1={chao + 2} x2={li.x} y2={y - 8} stroke={tone(li.tom)} strokeWidth={1} strokeDasharray="2 2" />}
                <SvgMath x={x} y={y} math={li.tex} fontSize={12} tone={li.tom} anchor={anchor} space={170} halo />
              </g>
            );
          })}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\mathbb{E}[${nome}] = ${termos} ${igualOuAprox(E, 2)} ${eTex}`} />
        </p>
        {apoioLivre && (
          <p className={shared.formula}>
            <Formula
              math={`\\textstyle\\sum (x - c)\\,p(x) = \\mathbb{E}[${nome}] - c ${igualOuAprox(E - cAgora, 2)} ${eTex} - ${numTex(cAgora, 2)} ${igualOuAprox(E - cAgora, 2)} ${numTex(E - cAgora, 2)}`}
            />
          </p>
        )}
        {apoioLivre && <p style={{color: tone(2)}}>A régua {lado}.</p>}
      </div>

      {(apoioLivre || j != null) && (
        <div className={shared.controls}>
          {apoioLivre && (
            <label className={shared.control}>
              <span>
                Posição do apoio: <strong>c = {numTex(c, 2).replace('{,}', ',')}</strong>
              </span>
              <input
                type="range"
                min={fa0}
                max={fa1}
                step={fpasso}
                value={c}
                onChange={(e) => moverApoio(Number(e.target.value))}
                aria-label="Posição do apoio"
              />
            </label>
          )}
          {j != null && (
            <label className={shared.control}>
              <span>
                Chance do valor {String(valores[j]).replace('.', ',')}: <strong>{numTex(w, 2).replace('{,}', ',')}</strong>
              </span>
              <input
                type="range"
                min={faixaPeso[0]}
                max={faixaPeso[1]}
                step={faixaPeso[2]}
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
                aria-label={`Chance do valor ${valores[j]}`}
              />
            </label>
          )}
        </div>
      )}
      {apoioLivre && (
        <div className={shared.buttons}>
          <button type="button" onClick={levarAoCentro}>
            Pôr o apoio na esperança
          </button>
        </div>
      )}
    </div>
  );
}
