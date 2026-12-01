import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// A pilha de livros na beira da mesa (lição 9.54).
//
// Livros iguais, de comprimento 1, empilhados um por andar. O livro de cima
// avança 1/2 sobre o de baixo, o segundo avança 1/4 sobre o terceiro, e assim
// por diante: o livro de número i (contando de cima) avança 1/(2i) sobre o
// livro de baixo, e o último avança 1/(2n) sobre a mesa. É a pilha no limite
// do equilíbrio. O avanço total do livro de cima, a partir da borda da mesa,
// é 1/2 + 1/4 + … + 1/(2n), metade da soma harmônica.
//
// A animação monta a pilha como ela é construída: cada livro novo entra por
// baixo, e a pilha que já estava pronta desliza 1/(2n) para a direita em cima
// dele. Deslizante: o número de livros (mostrado direto, sem animação).

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const SOFT = 'var(--ifm-color-emphasis-400)';
const W = 460;
const H = 290;
const S = 118; // pixels por comprimento de livro
const X0 = 168; // borda da mesa
const YT = H - 64; // tampo da mesa
const ALTURA = 176; // altura disponível para a pilha
const NMAX = 31;

const avanco = (i, m) => {
  let s = 0;
  for (let j = i; j <= m; j++) s += 1 / (2 * j);
  return s;
};

function pilha(m, s, grossura) {
  // m livros assentados; o livro m + 1 entra por baixo com progresso s.
  const livros = [];
  const desloca = s > 0 ? s / (2 * (m + 1)) : 0;
  for (let i = 1; i <= m; i++) {
    livros.push({i, R: avanco(i, m) + desloca, y: (m - i + s) * grossura, op: 1});
  }
  if (s > 0) livros.push({i: m + 1, R: 1 / (2 * (m + 1)) - (1 - s) * 0.9, y: 0, op: s});
  return livros;
}

export default function ConvergenciaLivros({nInicial = 4, caption, explorer = 'livros-pilha'}) {
  const [n, setN] = useState(nInicial);
  const [direto, setDireto] = useState(false);
  const DUR = 4;
  const {ref, t, play} = useAnimation({duration: DUR});
  const grossura = Math.min(24, ALTURA / n);

  let livros;
  const fim = direto || t >= DUR;
  if (fim) livros = pilha(n, 0, grossura);
  else {
    const dt = DUR / n;
    const j = Math.min(n - 1, Math.floor(t / dt));
    const s = ease((t - j * dt) / (dt * 0.8));
    livros = pilha(j, s, grossura);
  }

  const total = avanco(1, n);
  const topo = YT - n * grossura;
  const yChave = topo - 14;

  const mudar = (v) => {
    setDireto(true);
    setN(v);
  };
  const verDeNovo = () => {
    setDireto(false);
    play();
  };

  const termos = Array.from({length: n}, (_, k) => `\\tfrac{1}{${2 * (k + 1)}}`);
  const somaTex = n <= 5 ? termos.join(' + ') : `${termos.slice(0, 3).join(' + ')} + \\cdots + \\tfrac{1}{${2 * n}}`;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Pilha de ${n} livros na beira de uma mesa; o livro de cima avança ${texNum(total, 3)} comprimentos de livro além da borda.`}
        >
          {/* mesa */}
          <rect x={4} y={YT} width={X0 - 4} height={14} fill={SOFT} fillOpacity={0.5} stroke={INK} strokeWidth={1.1} />
          <rect x={30} y={YT + 14} width={10} height={22} fill={SOFT} fillOpacity={0.5} stroke={INK} strokeWidth={1} />
          {/* borda da mesa e marcas de 1 e 2 livros */}
          <line x1={X0} y1={14} x2={X0} y2={YT + 40} stroke={INK} strokeWidth={1} strokeDasharray="4 4" />
          {[1, 2].map((m) => (
            <line key={m} x1={X0 + m * S} y1={14} x2={X0 + m * S} y2={YT + 40} stroke={SOFT} strokeWidth={1} strokeDasharray="2 5" />
          ))}
          <line x1={X0} y1={YT + 40} x2={X0 + 2 * S} y2={YT + 40} stroke={INK} strokeWidth={1} />
          {[0, 1, 2].map((m) => (
            <g key={`r${m}`}>
              <line x1={X0 + m * S} y1={YT + 36} x2={X0 + m * S} y2={YT + 44} stroke={INK} strokeWidth={1} />
              <SvgMath x={X0 + m * S} y={YT + 54} math={String(m)} fontSize={12} space={30} />
            </g>
          ))}
          <SvgMath x={X0 - 8} y={YT + 54} math="\text{borda}" fontSize={12} anchor="end" space={X0 - 10} />
          <SvgMath x={X0 + 2 * S + 8} y={YT + 40} math="\text{livros}" fontSize={12} anchor="start" space={W - X0 - 2 * S - 10} />

          {/* livros */}
          {livros.map((b) => {
            const x = X0 + (b.R - 1) * S;
            const y = YT - b.y - grossura;
            const cor = b.i === 1 ? 2 : 1;
            return (
              <rect
                key={b.i}
                x={x}
                y={y + 0.5}
                width={S}
                height={Math.max(1, grossura - 1)}
                rx={grossura > 8 ? 2 : 0.5}
                fill={toneVar(cor)}
                fillOpacity={0.3 * b.op}
                stroke={toneVar(cor)}
                strokeOpacity={b.op}
                strokeWidth={grossura > 8 ? 1.3 : 0.8}
              />
            );
          })}

          {/* o avanço de cada livro sobre o de baixo, quando cabe */}
          {fim && n <= 6 &&
            livros.map((b) => (
              <SvgMath
                key={`a${b.i}`}
                x={X0 + b.R * S + 5}
                y={YT - b.y - grossura / 2}
                math={`\\tfrac{1}{${2 * b.i}}`}
                fontSize={12}
                anchor="start"
                space={60}
                halo
              />
            ))}

          {/* avanço total */}
          {fim && (
            <g>
              <line x1={X0} y1={yChave} x2={X0 + total * S} y2={yChave} stroke={toneVar(2)} strokeWidth={1.6} />
              <line x1={X0} y1={yChave - 5} x2={X0} y2={yChave + 5} stroke={toneVar(2)} strokeWidth={1.6} />
              <line x1={X0 + total * S} y1={yChave - 5} x2={X0 + total * S} y2={yChave + 5} stroke={toneVar(2)} strokeWidth={1.6} />
              <SvgMath
                x={Math.min(X0 + (total * S) / 2, W - 70)}
                y={yChave - 13}
                math={`\\text{avanço} \\approx ${texNum(total, 3)}`}
                fontSize={12}
                tone={2}
                halo
                space={140}
              />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{avanço com } ${n} \\text{ livro${n > 1 ? 's' : ''}} = ${somaTex} \\approx ${texNum(total, 4)}`} />
        </p>
        <p>
          {total > 2
            ? 'O avanço já passou de 2 livros: o livro de cima está mais de um livro inteiro além da marca 1.'
            : total > 1
              ? 'O avanço passou de 1 livro: o livro de cima está inteiro além da borda da mesa, sem nada embaixo dele.'
              : 'O avanço ainda não chegou a 1 livro: parte do livro de cima continua em cima da mesa.'}
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Livros: <strong>n = {n}</strong>
          </span>
          <input type="range" min={1} max={NMAX} step={1} value={n} onChange={(e) => mudar(Number(e.target.value))} aria-label="Número de livros" />
        </label>
      </div>
      <div className={shared.buttons}>
        {[1, 4, 10, 31].map((v) => (
          <button key={v} type="button" onClick={() => mudar(v)}>
            {v} {v === 1 ? 'livro' : 'livros'}
          </button>
        ))}
        <button type="button" onClick={verDeNovo}>
          Empilhar de novo
        </button>
      </div>
    </div>
  );
}
