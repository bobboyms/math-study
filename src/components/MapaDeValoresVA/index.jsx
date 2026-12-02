import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Setas de uma coluna para outra, com as chances (lição 12.6).
//
// À esquerda, uma lista de itens (resultados de Ω ou valores de uma
// variável), cada um com a sua chance escrita ao lado. À direita, os valores
// de uma variável. De cada item da esquerda sai UMA seta até o seu valor
// (animado), e depois a barra de cada valor da direita cresce com a soma das
// chances que chegaram nele.
//
// Dois usos:
// - `mapa`: uma regra só. Ex.: Y = |S − 7| juntando os valores 6 e 8 de S no
//   valor 1 de Y (a distribuição de uma função de uma variável aleatória);
// - `alternativas`: várias regras sobre a mesma coluna da esquerda, trocadas
//   por botões. Ex.: a face de cima X e a face de baixo 7 − X de um dado: as
//   setas mudam, as barras não (duas variáveis diferentes com a mesma
//   distribuição). Nesse modo as barras ficam paradas e só as setas animam.
//
// Props:
//   esquerda: [{tex, p}]   rótulo LaTeX e chance (LaTeX) de cada item;
//   pesos: [números]       chance de cada item da esquerda (para as barras);
//   direita: [tex]         rótulos LaTeX dos valores da direita;
//   rotulosDir: [tex]      chance de cada valor da direita (LaTeX), em cima da barra;
//   mapa: [j]              índice da direita para cada item da esquerda;
//   alternativas: [{botao, titulo, mapa}]  (botao em texto simples, titulo em LaTeX);
//   tituloEsq, tituloDir: LaTeX dos títulos das colunas;
//   destaqueDir: índice da direita cujas setas vão no tom 2.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 440;
const RH = 28; // altura de uma linha da esquerda
const TOP = 44;
const XL = 104; // centro das caixas da esquerda
const XR = 254; // centro das caixas da direita
const BW = 56; // largura de uma caixa
const BH = 22; // altura de uma caixa
const BAR0 = XR + BW / 2 + 8;
const BARMAX = 96;

function Seta({x1, y1, x2, y2, prog, cor, largura, opacidade}) {
  if (prog <= 0) return null;
  const x = x1 + (x2 - x1) * prog;
  const y = y1 + (y2 - y1) * prog;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const L = 7;
  const p1 = [x - L * Math.cos(ang - 0.38), y - L * Math.sin(ang - 0.38)];
  const p2 = [x - L * Math.cos(ang + 0.38), y - L * Math.sin(ang + 0.38)];
  return (
    <g opacity={opacidade}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={cor} strokeWidth={largura} />
      {prog > 0.97 && <polygon points={`${x},${y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={cor} />}
    </g>
  );
}

export default function MapaDeValoresVA({
  esquerda,
  pesos,
  direita,
  rotulosDir,
  mapa,
  alternativas,
  tituloEsq,
  tituloDir,
  destaqueDir = null,
  caption,
  explorer = 'mapa-de-valores',
}) {
  const [alt, setAlt] = useState(0);
  const modoAlt = Array.isArray(alternativas) && alternativas.length > 0;
  const m = modoAlt ? alternativas[alt].mapa : mapa;
  const titDir = modoAlt ? alternativas[alt].titulo : tituloDir;
  const nL = esquerda.length;
  const nR = direita.length;
  const passo = Math.min(0.22, 1.6 / nL);
  const durSetas = passo * nL + 0.7;
  const dur = modoAlt ? durSetas : durSetas + 1.1;
  const {ref, t, play} = useAnimation({duration: dur});

  const alturaL = nL * RH;
  const espR = Math.max(RH, alturaL / nR);
  const alturaR = nR * espR;
  const alturaCorpo = Math.max(alturaL, alturaR);
  const yL = (i) => TOP + (alturaCorpo - alturaL) / 2 + (i + 0.5) * RH;
  const yR = (j) => TOP + (alturaCorpo - alturaR) / 2 + (j + 0.5) * espR;
  const H = TOP + alturaCorpo + 10;

  const somas = direita.map((_, j) => esquerda.reduce((s, _e, i) => s + (m[i] === j ? pesos[i] : 0), 0));
  const maior = Math.max(...somas);
  const cresce = modoAlt ? 1 : stage(t, durSetas, durSetas + 0.9);

  const trocar = (k) => {
    setAlt(k);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Setas ligando cada item da coluna da esquerda a um valor da coluna da direita; ao lado de cada valor da direita, uma barra com a soma das chances que chegaram nele."
        >
          {tituloEsq && <SvgMath x={XL} y={16} math={tituloEsq} fontSize={14} space={170} />}
          {titDir && <SvgMath x={XR + 30} y={16} math={titDir} fontSize={14} space={200} />}

          {/* setas */}
          {esquerda.map((e, i) => {
            const prog = stage(t, passo * i, passo * i + 0.7);
            const dest = destaqueDir !== null && m[i] === destaqueDir;
            return (
              <Seta
                key={`s${i}`}
                x1={XL + BW / 2 + 2}
                y1={yL(i)}
                x2={XR - BW / 2 - 3}
                y2={yR(m[i])}
                prog={prog}
                cor={dest ? toneVar(2) : INK}
                largura={dest ? 1.8 : 1.1}
                opacidade={dest ? 1 : destaqueDir !== null ? 0.4 : 0.75}
              />
            );
          })}

          {/* esquerda: caixas e chances */}
          {esquerda.map((e, i) => (
            <g key={`l${i}`}>
              <rect x={XL - BW / 2} y={yL(i) - BH / 2} width={BW} height={BH} rx={4} fill="var(--mv-paper)" stroke={INK} strokeWidth={1} />
              <SvgMath x={XL} y={yL(i)} math={e.tex} fontSize={13} space={BW + 30} />
              {e.p && <SvgMath x={XL - BW / 2 - 8} y={yL(i)} anchor="end" math={e.p} fontSize={12} tone={1} space={XL - BW / 2 - 10} />}
            </g>
          ))}

          {/* direita: caixas, barras e chances */}
          {direita.map((d, j) => {
            const dest = destaqueDir === j;
            const comp = maior > 0 ? (BARMAX * somas[j] * cresce) / maior : 0;
            return (
              <g key={`r${j}`}>
                <rect
                  x={XR - BW / 2}
                  y={yR(j) - BH / 2}
                  width={BW}
                  height={BH}
                  rx={4}
                  fill={dest ? toneVar(2) : 'var(--mv-paper)'}
                  fillOpacity={dest ? 0.22 : 1}
                  stroke={dest ? toneVar(2) : INK}
                  strokeWidth={1.2}
                />
                <SvgMath x={XR} y={yR(j)} math={d} fontSize={13} space={BW + 30} />
                {comp > 0.5 && (
                  <rect x={BAR0} y={yR(j) - 8} width={comp} height={16} fill={toneVar(dest ? 2 : 1)} fillOpacity={0.45} stroke={toneVar(dest ? 2 : 1)} strokeWidth={1} />
                )}
                {rotulosDir && cresce > 0.9 && (
                  <SvgMath x={BAR0 + comp + 6} y={yR(j)} anchor="start" math={rotulosDir[j]} fontSize={12} tone={dest ? 2 : undefined} space={W - BAR0 - comp - 6} />
                )}
              </g>
            );
          })}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        {modoAlt &&
          alternativas.map((a, k) => (
            <button key={a.botao} type="button" onClick={() => trocar(k)} aria-pressed={k === alt} style={k === alt ? {fontWeight: 700, borderColor: toneVar(1)} : undefined}>
              {a.botao}
            </button>
          ))}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
