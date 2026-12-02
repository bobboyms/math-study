import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex} from '../probabilidade/distribuicoes';

// Monte Carlo com pontos no quadrado [0, 1] × [0, 1] (12.16 Lei dos grandes
// números). Cada ponto (u, v) é sorteado uniforme e independente; os que caem
// abaixo da curva ficam no tom 1, os de cima em cinza. A fração dos pontos
// abaixo da curva estima a área sob ela:
//   curva="gauss":   y = e^{-x²}, área ∫_0^1 e^{-x²} dx ≈ 0,746824;
//   curva="circulo": y = √(1 − x²), área π/4, e 4 × fração estima π.
// Semente fixa (sorteio.js): a figura é a mesma no build, na captura e no
// celular. Botões: +100, +1 000 pontos, recomeçar e sortear de novo.

const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const CINZA = 'var(--ifm-color-emphasis-500)';
const W = 320;
const H = 320;
const PL = 34;
const PR = 14;
const PT = 14;
const PB = 30;
const L = W - PL - PR; // lado do quadrado na tela

const CURVAS = {
  gauss: {
    f: (x) => Math.exp(-x * x),
    area: 0.7468241328124271,
    rotulo: 'y = e^{-x^2}',
    rotuloXY: [0.62 + 0.02, Math.exp(-0.62 * 0.62) + 0.045],
    anchor: 'start',
    nome: 'abaixo da curva',
  },
  circulo: {
    f: (x) => Math.sqrt(Math.max(0, 1 - x * x)),
    area: Math.PI / 4,
    rotulo: 'x^2 + y^2 = 1',
    rotuloXY: [0.985, 0.95],
    anchor: 'end',
    nome: 'dentro do quarto de círculo',
  },
};

export default function MonteCarloQuadrado({
  curva = 'gauss',
  inicial = 500,
  nMax = 5000,
  seed = 1,
  animar = true,
  explorer = 'monte-carlo-quadrado',
  caption,
}) {
  const c = CURVAS[curva] ?? CURVAS.gauss;
  const [semente, setSemente] = useState(seed);
  const [n, setN] = useState(inicial);
  const [mexeu, setMexeu] = useState(false);
  const anim = useAnimation({duration: 3, autoplay: animar});

  // todos os pontos da semente, de uma vez; os botões só mostram mais deles
  const pontos = useMemo(() => {
    const s = criarSorteio(semente * 7919 + 13);
    const lista = new Array(nMax);
    for (let i = 0; i < nMax; i += 1) {
      const u = s.uniforme();
      const v = s.uniforme();
      lista[i] = {u, v, dentro: v <= c.f(u)};
    }
    return lista;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semente, nMax, curva]);

  const nMostrado = animar && !mexeu ? Math.round(inicial * Math.min(1, anim.t / anim.total)) : n;
  let k = 0;
  for (let i = 0; i < nMostrado; i += 1) if (pontos[i].dentro) k += 1;
  const fracao = nMostrado > 0 ? k / nMostrado : 0;

  const X = (u) => PL + u * L;
  const Y = (v) => PT + (1 - v) * L;
  const curvaPath = Array.from({length: 201}, (_, i) => {
    const x = i / 200;
    return `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(c.f(x)).toFixed(1)}`;
  }).join(' ');
  const areaPath = `${curvaPath} L ${X(1)} ${Y(0)} L ${X(0)} ${Y(0)} Z`;
  const r = nMostrado > 2000 ? 1.1 : nMostrado > 800 ? 1.5 : 2;

  const somar = (d) => {
    setMexeu(true);
    anim.stop();
    setN(Math.min(nMax, (mexeu ? n : nMostrado) + d));
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Quadrado de lado 1 com ${nMostrado} pontos sorteados; ${k} deles ${c.nome}.`}
        >
          {[0.25, 0.5, 0.75].map((v) => (
            <g key={v}>
              <line x1={X(0)} x2={X(1)} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <line x1={X(v)} x2={X(v)} y1={Y(0)} y2={Y(1)} stroke={GRID} strokeWidth={0.8} />
            </g>
          ))}
          <path d={areaPath} fill="var(--mv-tone-1)" opacity={0.1} />
          {pontos.slice(0, nMostrado).map((p, i) => (
            <circle key={i} cx={X(p.u)} cy={Y(p.v)} r={r} fill={p.dentro ? 'var(--mv-tone-1)' : CINZA} opacity={p.dentro ? 0.9 : 0.75} />
          ))}
          <path d={curvaPath} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
          <rect x={X(0)} y={Y(1)} width={L} height={L} fill="none" stroke={INK} strokeWidth={1.2} />
          {[0, 0.5, 1].map((v) => (
            <g key={`m${v}`}>
              <SvgMath x={X(v)} y={Y(0) + 14} math={numTex(v)} fontSize={11} space={40} />
              {v > 0 && <SvgMath x={X(0) - 6} y={Y(v)} anchor="end" math={numTex(v)} fontSize={11} space={30} />}
            </g>
          ))}
          <SvgMath x={X(0.75)} y={Y(0) + 14} math="x" fontSize={12} space={20} />
          <SvgMath x={X(0) - 8} y={Y(0.75)} anchor="end" math="y" fontSize={12} space={20} />
          <SvgMath x={X(c.rotuloXY[0])} y={Y(c.rotuloXY[1])} anchor={c.anchor} math={c.rotulo} fontSize={13} halo space={c.anchor === 'end' ? L : W - X(c.rotuloXY[0])} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p>
          {nMostrado === 0 ? (
            'Nenhum ponto sorteado ainda.'
          ) : (
            <>
              <strong>{numTex(nMostrado).replace(/\\,/g, ' ')}</strong> pontos sorteados;{' '}
              <span style={{color: 'var(--mv-tone-1)'}}>
                <strong>{numTex(k).replace(/\\,/g, ' ')}</strong> {c.nome}
              </span>
              .
            </>
          )}
        </p>
        {nMostrado > 0 && (
          <p className={shared.formula}>
            {curva === 'circulo' ? (
              <Formula
                math={`\\text{fração} = \\tfrac{${k}}{${nMostrado}} \\approx ${numTex(fracao, 4, true)}, \\quad 4 \\times \\text{fração} \\approx ${numTex(4 * fracao, 4, true)} \\quad (\\pi \\approx 3{,}1416)`}
              />
            ) : (
              <Formula
                math={`\\text{fração} = \\tfrac{${k}}{${nMostrado}} \\approx ${numTex(fracao, 4, true)} \\quad (\\text{área} \\approx ${numTex(c.area, 4, true)})`}
              />
            )}
          </p>
        )}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => somar(100)}>+100 pontos</button>
        <button type="button" onClick={() => somar(1000)}>+1 000</button>
        <button
          type="button"
          onClick={() => {
            setMexeu(true);
            anim.stop();
            setN(0);
          }}
        >
          Recomeçar
        </button>
        <button
          type="button"
          onClick={() => {
            setMexeu(true);
            anim.stop();
            setSemente((s) => s + 1);
            setN(inicial);
          }}
        >
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
