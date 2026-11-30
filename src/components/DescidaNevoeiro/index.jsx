import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {num} from '../DescidaDados';

// Problema motivador da lição 1.3: descer um vale no nevoeiro.
//
// O perfil do vale é h(s) = 1,2 + 0,16 (s − 6,2)² − 0,012 (s − 6,2)³, com
// s de 0 a 11: um vale só, mais íngreme à esquerda, com o fundo em s = 6,2.
// (O termo cúbico só cria outro ponto crítico em s ≈ −2,7, fora do desenho.)
// O caminhante não vê o perfil: o nevoeiro cobre tudo, menos um círculo em
// volta dele. A cada passo ele sente a inclinação h'(s) sob os pés e anda
// 0,8 × h'(s) para o lado que desce. Os passos são calculados aqui, com a
// mesma regra que a lição ensina; conferidos com Python: 0,6; 2,937; 4,079;
// 4,751; 5,183; 5,473; 5,674; 5,817; 5,919; 5,993.

const S0 = 0.6;
const ETA = 0.8;
const PASSOS = 9;
const MEIO = 6.2;

const h = (s) => 1.2 + 0.16 * (s - MEIO) ** 2 - 0.012 * (s - MEIO) ** 3;
const dh = (s) => 0.32 * (s - MEIO) - 0.036 * (s - MEIO) ** 2;

const PASSOS_S = (() => {
  const ss = [S0];
  let s = S0;
  for (let k = 0; k < PASSOS; k += 1) {
    s -= ETA * dh(s);
    ss.push(s);
  }
  return ss;
})();

const W = 600;
const H = 290;
const X = (s) => 30 + s * 49;
const Ypx = (v) => 262 - v * 22;
const RAIO = 62;

const perfil = (() => {
  const pts = [];
  for (let s = 0; s <= 11.001; s += 0.05) pts.push(`${X(s).toFixed(1)},${Ypx(h(s)).toFixed(1)}`);
  return `M ${pts.join(' L ')}`;
})();

const DURACAO = 4.5;

export default function DescidaNevoeiro({caption}) {
  const uid = useId().replace(/:/g, '-');
  const [semNevoeiro, setSemNevoeiro] = useState(false);
  const {ref, t, play} = useAnimation({duration: DURACAO});

  // Cada passo ocupa a mesma fatia do tempo; dentro dela o caminhante desliza
  // de s_k até s_{k+1} sobre o perfil.
  const fatia = DURACAO / PASSOS;
  const k = Math.min(PASSOS, Math.floor(t / fatia + 1e-9));
  const progresso = k >= PASSOS ? 0 : ease((t - k * fatia) / (fatia * 0.8));
  const s = k >= PASSOS ? PASSOS_S[PASSOS] : PASSOS_S[k] + (PASSOS_S[k + 1] - PASSOS_S[k]) * progresso;
  const px = X(s);
  const py = Ypx(h(s));

  // Inclinação sob os pés: um trecho curto da tangente, em pixels.
  const incl = dh(s);
  const ds = 0.75;
  const tg = [
    [X(s - ds), Ypx(h(s) - incl * ds)],
    [X(s + ds), Ypx(h(s) + incl * ds)],
  ];

  const pegadas = PASSOS_S.slice(0, k + 1);
  const passoAtual = Math.min(k, PASSOS - 1);
  const final = k >= PASSOS;

  return (
    <div className={shared.wrapper} data-explorer="descida-nevoeiro">
      <figure ref={ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{width: '100%', height: 'auto', display: 'block'}} role="img"
          aria-label="Um caminhante desce um vale coberto de nevoeiro. Ele só enxerga um círculo em volta de si e sente a inclinação do chão sob os pés.">
          <defs>
            <radialGradient id={`furo-${uid}`}>
              <stop offset="0%" stopColor="black" />
              <stop offset="72%" stopColor="black" />
              <stop offset="100%" stopColor="white" />
            </radialGradient>
            <mask id={`mascara-${uid}`}>
              <rect x="0" y="0" width={W} height={H} fill="white" />
              <circle cx={px} cy={py} r={RAIO} fill={`url(#furo-${uid})`} />
            </mask>
          </defs>

          {/* chão do vale */}
          <path d={`${perfil} L ${X(11)} ${H} L ${X(0)} ${H} Z`} fill="var(--mv-tone-1)" opacity="0.12" />
          <path d={perfil} fill="none" stroke="var(--mv-tone-1)" strokeWidth="3" strokeLinecap="round" />

          {/* nevoeiro: cobre tudo, menos o círculo em volta do caminhante */}
          {!semNevoeiro && (
            <rect x="0" y="0" width={W} height={H} fill="var(--ifm-color-emphasis-200)" mask={`url(#mascara-${uid})`} />
          )}

          {/* pegadas: onde o caminhante já pisou (ele lembra delas) */}
          {pegadas.map((sp, i) => (
            <circle key={i} cx={X(sp)} cy={Ypx(h(sp)) - 4} r="4" fill="var(--mv-tone-2)" opacity="0.75" />
          ))}

          {/* a inclinação sob os pés */}
          <line x1={tg[0][0]} y1={tg[0][1] - 4} x2={tg[1][0]} y2={tg[1][1] - 4} stroke="var(--mv-tone-3)" strokeWidth="3.5" strokeLinecap="round" />

          {/* o caminhante */}
          <circle cx={px} cy={py - 15} r="7" fill="var(--mv-tone-2)" />
          <line x1={px} y1={py - 8} x2={px} y2={py - 3} stroke="var(--mv-tone-2)" strokeWidth="3" />

          {!semNevoeiro && (
            <SvgMath x={400} y={40} math="\text{nevoeiro: o fundo do vale não aparece}" fontSize={19} />
          )}
          <SvgMath x={px < 110 ? px + 18 : px} y={py + 30} anchor={px < 110 ? 'start' : 'middle'} math="\text{inclinação sob os pés}" fontSize={17} tone={3} halo />
        </svg>
      </figure>

      <div className={shared.readout}>
        <p className={shared.hint}>
          {final
            ? `Depois de ${PASSOS} passos, a inclinação sob os pés é quase zero (${num(dh(s), 2)}): o caminhante está no fundo, sem nunca ter visto o vale inteiro. Repare nas pegadas: os passos encolhem quando o chão fica plano.`
            : `Passo ${passoAtual + 1}: o chão desce para a direita (inclinação ${num(dh(PASSOS_S[passoAtual]), 2)}), então o passo vai para a direita. Chão mais inclinado, passo maior.`}
        </p>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>Ver de novo</button>
        <button type="button" onClick={() => setSemNevoeiro((v) => !v)}>
          {semNevoeiro ? 'Pôr o nevoeiro de volta' : 'Tirar o nevoeiro'}
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
