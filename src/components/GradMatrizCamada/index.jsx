import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {Brackets, Cell, factor, num} from '../MatrixKit';
import Camada, {GEO, alturaCamada} from './Camada';
import styles from './styles.module.css';

// A camada z = Wx + b e a perda L, percorridas para a frente e para trás
// (lição 9.38). Três modos:
//
// - 'caminho' (parado): o aluno escolhe um peso w_ij; o caminho w_ij → z_i → L
//   acende (tom 1) e a outra saída se apaga, porque não depende desse peso. O
//   painel escreve a regra da cadeia com um caminho só: g_i × x_j.
// - 'pesos' (animado): ligação por ligação, a entrada x_j (tom 1) e o sinal
//   g_i que voltou à saída i (tom 2) se encontram, e o produto g_i x_j (tom 3)
//   fica escrito na ligação e na tabela embaixo, que vira g xᵀ.
// - 'ida-e-volta' (animado): primeiro a ida (x → z → L, tom 1), depois a volta
//   (L → g → x, tom 2). Na volta, cada entrada j recolhe o sinal pelas duas
//   ligações que saem dela (a coluna j de W): w_1j g_1 + w_2j g_2, que é a
//   coordenada j de Wᵀg. Parado, o aluno escolhe a entrada e vê a conta dela.

const sub = (i, j) => `${i + 1}${j + 1}`;

export default function GradMatrizCamada({
  modo = 'caminho',
  weights = [
    [1, 0, 2],
    [-1, 3, 1],
  ],
  bias = [1, -2],
  input = [2, 1, 3],
  target = [8, 4],
  peso: pesoInicial = [0, 1],
  entrada: entradaInicial = 0,
  caption,
  label,
}) {
  const nOut = weights.length;
  const nIn = weights[0].length;
  const z = weights.map((row, i) => row.reduce((s, w, j) => s + w * input[j], 0) + bias[i]);
  const L = z.reduce((s, zi, i) => s + (zi - target[i]) ** 2, 0);
  const g = z.map((zi, i) => 2 * (zi - target[i]));
  const G = g.map((gi) => input.map((xj) => gi * xj));
  const back = input.map((_, j) => weights.reduce((s, row, i) => s + row[j] * g[i], 0));

  const [peso, setPeso] = useState(pesoInicial);
  const [foco, setFoco] = useState(entradaInicial);
  const [casa, setCasa] = useState(null);

  // Linha do tempo das animações
  const pares = [];
  for (let i = 0; i < nOut; i += 1) for (let j = 0; j < nIn; j += 1) pares.push([i, j]);
  const D = 0.75;
  let duration = 0.1;
  if (modo === 'pesos') duration = 0.3 + pares.length * D + 0.4;
  if (modo === 'ida-e-volta') duration = 0.2 + nOut * 0.8 + 0.6 + 0.7 + nIn * 0.9 + 0.4;
  const anim = useAnimation({duration, autoplay: modo !== 'caminho'});
  const {ref, t, play, playing} = anim;

  const xs = input.map((v) => num(v));
  const zs = z.map((v) => num(v));
  let figura;
  let painel;
  let botoes = null;
  let H = alturaCamada(nIn);
  const W_SVG = GEO.W;

  if (modo === 'caminho') {
    const [pi, pj] = peso;
    figura = (
      <Camada
        nIn={nIn}
        nOut={nOut}
        xs={xs}
        zs={zs}
        Lmath={num(L)}
        lig={(i, j) =>
          i === pi && j === pj
            ? {tone: 1, width: 3.2, seta: 'frente', rotulo: `w_{${sub(i, j)}}`, rotuloTone: 1}
            : {opacity: 0.35, rotulo: `w_{${sub(i, j)}}`, rotuloOpacity: 0.55}
        }
        ent={(j) => (j === pj ? {tone: 1, strong: true} : {opacity: 0.55})}
        sai={(i) => (i === pi ? {tone: 1, strong: true} : {opacity: 0.3})}
        ligL={(i) => (i === pi ? {tone: 1, width: 3.2, seta: 'frente'} : {opacity: 0.3})}
        perda={{tone: 1}}
      />
    );
    const outra = nOut === 2 ? 1 - pi : null;
    painel = (
      <>
        <p className={styles.small}>
          O peso <Formula math={`w_{${sub(pi, pj)}}`} /> liga a entrada <Formula math={`x_${pj + 1}`} /> à saída{' '}
          <Formula math={`z_${pi + 1}`} />. Ele aparece só na conta de <Formula math={`z_${pi + 1}`} />
          {outra !== null && (
            <>
              ; a saída <Formula math={`z_${outra + 1}`} /> não depende dele
            </>
          )}
          . Há um caminho só até a perda.
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\frac{\\partial L}{\\partial w_{${sub(pi, pj)}}} = \\frac{\\partial L}{\\partial z_${pi + 1}} \\times \\frac{\\partial z_${pi + 1}}{\\partial w_{${sub(pi, pj)}}} = g_${pi + 1} \\times x_${pj + 1} = ${factor(g[pi])} \\times ${factor(input[pj])} = ${num(G[pi][pj])}`}
          />
        </p>
      </>
    );
    botoes = pares.map(([i, j]) => (
      <button
        key={`b${i}${j}`}
        type="button"
        className={i === pi && j === pj ? styles.active : undefined}
        aria-pressed={i === pi && j === pj}
        onClick={() => setPeso([i, j])}
      >
        w{['₁', '₂', '₃', '₄'][i]}{['₁', '₂', '₃', '₄'][j]}
      </button>
    ));
  } else if (modo === 'pesos') {
    const tt = t - 0.3;
    const k = playing ? Math.floor(tt / D) : pares.length;
    const local = playing ? tt - k * D : D;
    const atual = playing && k >= 0 && k < pares.length ? pares[k] : null;
    const feito = (i, j) => {
      const idx = i * nIn + j;
      return !playing || idx < k || (idx === k && local > 0.45);
    };
    const sel = playing ? atual : casa;
    figura = (
      <>
        <Camada
          nIn={nIn}
          nOut={nOut}
          xs={xs}
          zs={zs}
          Lmath={num(L)}
          lig={(i, j) => {
            const on = sel && sel[0] === i && sel[1] === j;
            const done = feito(i, j);
            return {
              tone: on ? 3 : 0,
              width: on ? 3.2 : 1.4,
              opacity: sel && !on ? 0.3 : 1,
              rotulo: done ? num(G[i][j]) : null,
              rotuloTone: 3,
              rotuloOpacity: on ? 1 : sel ? 0.45 : 1,
            };
          }}
          ent={(j) => (sel && sel[1] === j ? {tone: 1, strong: true} : {opacity: sel ? 0.5 : 1})}
          sai={(i) =>
            sel && sel[0] === i
              ? {tone: 2, strong: true, g: `g_${i + 1} = ${num(g[i])}`}
              : {opacity: sel ? 0.5 : 1, g: `g_${i + 1} = ${num(g[i])}`}
          }
          ligL={() => ({opacity: 0.5})}
          perda={{opacity: 0.6}}
        />
        {/* a tabela g xᵀ */}
        {(() => {
          const cw = 50;
          const ch = 30;
          const x0 = 190;
          const y0 = alturaCamada(nIn) + 16;
          return (
            <g>
              <SvgMath x={x0 - 14} y={y0 + (nOut * ch) / 2} math={'\\frac{\\partial L}{\\partial W} ='} fontSize={15} anchor="end" />
              {pares.map(([i, j]) => {
                const on = sel && sel[0] === i && sel[1] === j;
                const done = feito(i, j);
                return (
                  <g
                    key={`c${i}${j}`}
                    className={playing ? undefined : styles.clickable}
                    role={playing ? undefined : 'button'}
                    tabIndex={playing ? undefined : 0}
                    aria-label={`Ver a conta da casa da linha ${i + 1}, coluna ${j + 1}`}
                    onClick={() => !playing && setCasa([i, j])}
                    onKeyDown={(e) => {
                      if (!playing && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setCasa([i, j]);
                      }
                    }}
                  >
                    <Cell
                      x={x0 + j * cw}
                      y={y0 + i * ch}
                      w={cw}
                      h={ch}
                      math={done ? num(G[i][j]) : ''}
                      tone={on ? 3 : 0}
                      fill={on && done ? 3 : 0}
                      strong={on}
                      dashed={!done}
                      fontSize={15}
                    />
                  </g>
                );
              })}
              <Brackets x0={x0 - 6} y0={y0 - 5} x1={x0 + nIn * cw + 6} y1={y0 + nOut * ch + 5} />
            </g>
          );
        })()}
      </>
    );
    H = alturaCamada(nIn) + 16 + nOut * 30 + 14;
    if (sel) {
      const [i, j] = sel;
      painel = (
        <p className={shared.formula}>
          Ligação de <span className={styles.c1}>entrada {j + 1}</span> a <span className={styles.c2}>saída {i + 1}</span>:{' '}
          <Formula math={`\\frac{\\partial L}{\\partial w_{${sub(i, j)}}} = g_${i + 1} \\times x_${j + 1} = ${factor(g[i])} \\times ${factor(input[j])} = ${num(G[i][j])}`} />
        </p>
      );
    } else {
      painel = (
        <p className={styles.small}>
          Cada ligação recebeu o sinal que voltou à sua saída vezes a entrada que passou por ela. Clique numa casa da tabela para ver a conta dela.
        </p>
      );
    }
  } else {
    // ida-e-volta
    const t0 = 0.2;
    const ida = (i) => [t0 + i * 0.8, t0 + (i + 1) * 0.8];
    const tL = [t0 + nOut * 0.8, t0 + nOut * 0.8 + 0.6];
    const tG = [tL[1], tL[1] + 0.7];
    const volta = (j) => [tG[1] + j * 0.9, tG[1] + (j + 1) * 0.9];
    const em = (iv) => playing && t >= iv[0] && t < iv[1];
    const ap = (iv) => (playing ? stage(t, iv[1] - 0.35, iv[1]) : 1);
    const idaAtiva = Array.from({length: nOut}, (_, i) => em(ida(i)));
    const voltaAtiva = Array.from({length: nIn}, (_, j) => em(volta(j)));
    const jFoco = playing ? voltaAtiva.findIndex(Boolean) : foco;
    const naIda = playing && t < tL[1];
    const naVolta = !playing || t >= tG[0];
    figura = (
      <Camada
        nIn={nIn}
        nOut={nOut}
        xs={xs}
        zs={z.map((v, i) => (ap(ida(i)) > 0.5 ? num(v) : null))}
        Lmath={ap(tL) > 0.5 ? num(L) : null}
        lig={(i, j) => {
          if (idaAtiva[i]) return {tone: 1, width: 2.6, seta: 'frente', rotulo: num(weights[i][j]), rotuloTone: 1};
          if (jFoco === j && jFoco >= 0 && naVolta) return {tone: 2, width: 2.8, seta: 'tras', rotulo: num(weights[i][j]), rotuloTone: 2};
          const apagado = (playing && (idaAtiva.some(Boolean) || voltaAtiva.some(Boolean))) || (!playing && jFoco >= 0);
          return {opacity: apagado ? 0.3 : 1, rotulo: num(weights[i][j]), rotuloOpacity: apagado ? 0.45 : 1};
        }}
        ent={(j) => ({
          tone: jFoco === j && naVolta ? 2 : 0,
          strong: jFoco === j && naVolta,
          volta: naVolta && ap(volta(j)) > 0.5 ? num(back[j]) : null,
        })}
        sai={(i) => ({
          tone: idaAtiva[i] ? 1 : 0,
          strong: idaAtiva[i],
          g: naVolta && ap(tG) > 0.5 ? `g_${i + 1} = ${num(g[i])}` : null,
        })}
        ligL={() => (em(tL) ? {tone: 1, width: 2.4, seta: 'frente'} : em(tG) ? {tone: 2, width: 2.4, seta: 'tras'} : {opacity: 0.6})}
        perda={{tone: em(tL) ? 1 : em(tG) ? 2 : 0, strong: em(tL) || em(tG)}}
      />
    );
    if (naIda) {
      painel = <p className={styles.small}>Ida: as entradas passam pelos pesos, cada saída soma o que chegou e o viés, e a perda compara as saídas com o alvo.</p>;
    } else if (playing && jFoco < 0) {
      painel = (
        <p className={styles.small}>
          Volta: a perda devolve a cada saída a sua derivada, <Formula math={`\\vec{g} = ${'('}${g.map(num).join(',\\ ')})`} />.
        </p>
      );
    } else {
      const j = jFoco;
      painel = (
        <>
          <p className={styles.small}>
            A entrada <Formula math={`x_${j + 1}`} /> chega às {nOut} saídas pelas ligações da <strong>coluna {j + 1}</strong> de{' '}
            <Formula math="W" />. Na volta, o sinal de cada saída passa por essas mesmas ligações, no sentido contrário, e os caminhos se somam.
          </p>
          <p className={shared.formula}>
            <Formula
              math={`\\frac{\\partial L}{\\partial x_${j + 1}} = ${weights
                .map((_, i) => `w_{${sub(i, j)}}\\,g_${i + 1}`)
                .join(' + ')} = ${weights.map((row, i) => `${factor(row[j])} \\times ${factor(g[i])}`).join(' + ')} = ${num(back[j])}`}
            />
          </p>
        </>
      );
    }
    botoes = input.map((_, j) => (
      <button
        key={`e${j}`}
        type="button"
        disabled={playing}
        className={!playing && foco === j ? styles.active : undefined}
        aria-pressed={!playing && foco === j}
        onClick={() => setFoco(j)}
      >
        Volta até x{['₁', '₂', '₃', '₄'][j]}
      </button>
    ));
  }

  const aria =
    label ??
    (modo === 'caminho'
      ? 'Camada com três entradas, duas saídas e a perda; o caminho de um peso até a perda está destacado'
      : modo === 'pesos'
        ? 'Camada em que cada ligação recebe o produto do sinal que voltou pela entrada que passou, formando a tabela do gradiente'
        : 'Camada percorrida para a frente, das entradas até a perda, e para trás, da perda até as entradas');

  return (
    <div className={shared.wrapper} data-explorer={`grad-matriz-camada-${modo}`}>
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${W_SVG} ${H}`} style={{maxWidth: `${W_SVG + 40}px`}} role="img" aria-label={aria}>
          {figura}
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {painel}
      </div>
      <div className={shared.buttons}>
        {botoes}
        {modo !== 'caminho' && (
          <button type="button" onClick={() => play()} disabled={playing}>
            {modo === 'pesos' ? 'Ver as ligações de novo' : 'Ver a ida e a volta de novo'}
          </button>
        )}
      </div>
    </div>
  );
}
