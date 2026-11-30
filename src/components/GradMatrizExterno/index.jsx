import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {Brackets, Cell, factor, num} from '../MatrixKit';
import styles from '../GradMatrizCamada/styles.module.css';

// Coluna vezes linha e linha vezes coluna (lição 9.38).
//
// Os dois produtos de dois vetores pela regra linha por coluna da 11.7, no
// arranjo de tabuada: o fator da direita em cima, o da esquerda à esquerda,
// o resultado no cruzamento.
//
// - modo 'externo': u (coluna, tom 1) vezes vᵀ (linha, tom 2). Cada casa
//   (i, j) do resultado é u_i × v_j, um par só; a tabela se preenche casa por
//   casa (tom 3). Parada, a figura aceita clique numa casa e mostra a conta.
// - modo 'interno': uᵀ (linha) vezes v (coluna). Há uma casa só, e nela
//   entram todos os pares: u_1 v_1 + u_2 v_2 + ..., o produto escalar.

export default function GradMatrizExterno({
  u = [2, -4],
  v = [2, 1, 3],
  modo = 'externo',
  nomeU = '\\vec{u}',
  nomeV = '\\vec{v}',
  cell = 46,
  cellH = 34,
  caption,
}) {
  const externo = modo === 'externo';
  const A = externo ? u.map((a) => [a]) : [u];
  const B = externo ? [v] : v.map((b) => [b]);
  const nomeA = externo ? nomeU : `${nomeU}^{\\mathsf{T}}`;
  const nomeB = externo ? `${nomeV}^{\\mathsf{T}}` : nomeV;
  const nomeAB = externo ? `${nomeU}\\,${nomeV}^{\\mathsf{T}}` : `${nomeU}^{\\mathsf{T}}${nomeV}`;
  const m = A.length;
  const k = A[0].length;
  const n = B[0].length;
  const C = A.map((row) => B[0].map((_, j) => row.reduce((s, a, q) => s + a * B[q][j], 0)));
  const entries = A.flatMap((_, i) => B[0].map((__, j) => [i, j]));
  const pairDur = externo ? 0.3 : 0.6;
  const D = 0.2 + k * pairDur + 0.3;
  const duration = 0.2 + entries.length * D + 0.3;
  const [selected, setSelected] = useState(null);
  const {ref, t, play, playing} = useAnimation({duration});

  let cur = null;
  let pairK = -1;
  let fade = 1;
  const filled = new Set();
  if (playing) {
    const tt = t - 0.2;
    const e = Math.floor(tt / D);
    for (let q = 0; q < Math.min(e, entries.length); q += 1) filled.add(entries[q].join(','));
    if (e >= 0 && e < entries.length) {
      cur = entries[e];
      const local = tt - e * D;
      fade = ease(local / 0.2);
      pairK = local < 0.2 ? -1 : Math.min(k, Math.floor((local - 0.2) / pairDur));
    }
  } else {
    entries.forEach((en) => filled.add(en.join(',')));
  }
  const focus = playing ? cur : selected;
  const shown = playing ? pairK : k;

  // geometria
  const cw = cell;
  const ch = cellH;
  const gap = 20;
  const xA = 14;
  const X0 = xA + k * cw + gap; // coluna do resultado e de B
  const yB = 14;
  const Y0 = yB + k * ch + gap; // linha do resultado e de A
  const nameSpace = 96;
  const W = X0 + n * cw + nameSpace;
  const H = Y0 + m * ch + 32;
  const ax = (q) => xA + q * cw;
  const ay = (i) => Y0 + i * ch;
  const bx = (j) => X0 + j * cw;
  const by = (q) => yB + q * ch;

  let panel;
  if (focus) {
    const [i, j] = focus;
    const row = A[i];
    const col = B.map((r) => r[j]);
    const q = Math.min(shown, k);
    const partes = row.slice(0, q).map((a, p) => `${factor(a)} \\times ${factor(col[p])}`).join(' + ');
    const total = q >= k ? ` = ${num(C[i][j])}` : '';
    panel = (
      <>
        <p className={styles.small}>
          {externo ? (
            <>
              Casa da linha {i + 1} e coluna {j + 1}: o número <span className={styles.c1}>{i + 1}º de <Formula math={nomeU} /></span> vezes o{' '}
              <span className={styles.c2}>{j + 1}º de <Formula math={nomeV} /></span>. Há um par só.
            </>
          ) : (
            <>
              A única casa: a <span className={styles.c1}>linha <Formula math={nomeA} /></span> com a{' '}
              <span className={styles.c2}>coluna <Formula math={nomeB} /></span>, par a par, somando.
            </>
          )}
        </p>
        <p className={shared.formula}>
          <Formula math={q <= 0 ? '\\phantom{0}' : `${partes}${total}`} />
        </p>
      </>
    );
  } else if (externo) {
    panel = (
      <p className={styles.small}>
        Cada linha da tabela é a linha <Formula math={nomeB} /> multiplicada por um número de <Formula math={nomeU} />, e cada coluna é a coluna{' '}
        <Formula math={nomeU} /> multiplicada por um número de <Formula math={nomeV} />. Clique numa casa para ver a conta dela.
      </p>
    );
  } else {
    panel = (
      <p className={shared.formula}>
        <Formula math={`${nomeAB} = ${A[0].map((a, p) => `${factor(a)} \\times ${factor(B[p][0])}`).join(' + ')} = ${num(C[0][0])}`} />
      </p>
    );
  }

  return (
    <div className={shared.wrapper} data-explorer={`grad-matriz-externo-${modo}`}>
      <figure className={styles.figure} ref={ref}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${Math.round(W * 1.15)}px`}}
          role="img"
          aria-label={externo ? 'Uma coluna vezes uma linha preenche uma tabela, casa por casa' : 'Uma linha vezes uma coluna dá uma casa só, a soma dos produtos dos pares'}
        >
          {focus && (
            <g opacity={fade}>
              <rect x={ax(0) - 3} y={ay(focus[0]) - 3} width={k * cw + 6} height={ch + 6} rx={6} fill="var(--mv-tone-1)" fillOpacity={0.14} stroke="var(--mv-tone-1)" strokeWidth={1.6} />
              <rect x={bx(focus[1]) - 3} y={by(0) - 3} width={cw + 6} height={k * ch + 6} rx={6} fill="var(--mv-tone-2)" fillOpacity={0.14} stroke="var(--mv-tone-2)" strokeWidth={1.6} />
              <line x1={ax(k - 1) + cw + 3} y1={ay(focus[0]) + ch / 2} x2={bx(focus[1])} y2={ay(focus[0]) + ch / 2} stroke="var(--mv-tone-1)" strokeWidth={1.4} strokeDasharray="4 4" />
              <line x1={bx(focus[1]) + cw / 2} y1={by(k - 1) + ch + 3} x2={bx(focus[1]) + cw / 2} y2={ay(focus[0])} stroke="var(--mv-tone-2)" strokeWidth={1.4} strokeDasharray="4 4" />
            </g>
          )}
          {A.map((row, i) =>
            row.map((a, q) => {
              const on = focus && focus[0] === i;
              const par = on && playing && q === pairK;
              return <Cell key={`a${i}${q}`} x={ax(q)} y={ay(i)} w={cw} h={ch} math={num(a)} tone={par ? 3 : on ? 1 : 1} fill={par ? 3 : 0} strong={par} opacity={focus && !on ? 0.55 : 1} fontSize={15} />;
            }),
          )}
          <Brackets x0={ax(0) - 6} y0={ay(0) - 5} x1={ax(k - 1) + cw + 6} y1={ay(m - 1) + ch + 5} tone={1} />
          <SvgMath x={xA + (k * cw) / 2} y={ay(m - 1) + ch + 19} math={nomeA} fontSize={15} tone={1} />
          {B.map((row, q) =>
            row.map((b, j) => {
              const on = focus && focus[1] === j;
              const par = on && playing && q === pairK;
              return <Cell key={`b${q}${j}`} x={bx(j)} y={by(q)} w={cw} h={ch} math={num(b)} tone={par ? 3 : 2} fill={par ? 3 : 0} strong={par} opacity={focus && !on ? 0.55 : 1} fontSize={15} />;
            }),
          )}
          <Brackets x0={bx(0) - 6} y0={by(0) - 5} x1={bx(n - 1) + cw + 6} y1={by(k - 1) + ch + 5} tone={2} />
          <SvgMath x={bx(n - 1) + cw + 12} y={by(0) + (k * ch) / 2} math={nomeB} fontSize={15} tone={2} anchor="start" space={nameSpace - 14} />
          {entries.map(([i, j]) => {
            const key = `${i},${j}`;
            const isFocus = focus && focus[0] === i && focus[1] === j;
            const landing = playing && isFocus && pairK >= k;
            const show = filled.has(key) || landing;
            return (
              <g
                key={`r${key}`}
                className={playing ? undefined : styles.clickable}
                role={playing ? undefined : 'button'}
                tabIndex={playing ? undefined : 0}
                aria-label={`Ver a conta da casa da linha ${i + 1}, coluna ${j + 1}`}
                onClick={() => !playing && setSelected([i, j])}
                onKeyDown={(e) => {
                  if (!playing && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setSelected([i, j]);
                  }
                }}
              >
                <Cell x={bx(j)} y={ay(i)} w={cw} h={ch} math={show ? num(C[i][j]) : ''} tone={3} fill={isFocus && show ? 3 : 0} strong={isFocus} dashed={!show} fontSize={15} />
              </g>
            );
          })}
          <Brackets x0={bx(0) - 6} y0={ay(0) - 5} x1={bx(n - 1) + cw + 6} y1={ay(m - 1) + ch + 5} tone={3} />
          <SvgMath x={bx(n - 1) + cw + 12} y={ay(0) + (m * ch) / 2} math={nomeAB} fontSize={15} tone={3} anchor="start" space={nameSpace - 14} />
          <SvgMath x={bx(0) + (n * cw) / 2} y={ay(m - 1) + ch + 19} math={`${m} \\times ${n}`} fontSize={13} />
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {panel}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          {externo ? 'Ver a tabela se preencher de novo' : 'Ver a conta de novo'}
        </button>
      </div>
    </div>
  );
}
