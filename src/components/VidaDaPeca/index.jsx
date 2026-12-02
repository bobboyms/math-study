import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// A vida T (em horas) de uma peça com vida média de 1 000 h, a mesma das
// lições 9.50 e 9.51: densidade p(t) = λ e^{−λt}, com λ = 1/1 000 (lição 12.11).
//
// Quatro modos:
//
// - `histograma`: as vidas de muitas peças sorteadas com semente, agrupadas em
//   faixas cada vez mais finas (animado: uma largura por segundo). Com
//   `altura="fracao"`, a altura é a fração das peças na faixa, e as barras
//   afundam quando a faixa estreita. Com `altura="densidade"`, a altura é a
//   fração dividida pela largura, e as barras se acomodam na curva p(t), que
//   aparece no último quadro. A faixa que começa em `destaque` fica no tom 2,
//   e o painel dá a fração dela (e a fração por hora). Botões escolhem a
//   largura e sorteiam outras peças.
// - `esperanca`: as mesmas faixas, agora com a chance exata de cada uma (sem
//   sorteio). O triângulo no tom 2 é o ponto de equilíbrio das barras, a soma
//   de (meio da faixa) × (chance da faixa), que se aproxima de 1 000 quando a
//   faixa estreita.
// - `acumulada`: em cima, a área de p até x (tom 1); embaixo, F(t) com o ponto
//   (x, F(x)) e um trecho da reta tangente (tom 2), de inclinação p(x).
//   Deslizante em x.
// - `memoria`: a cauda da densidade a partir de m (tom 1) é copiada (tom 2),
//   deslocada m horas para a esquerda e esticada por e^{λm}; a cópia cai em
//   cima da curva inteira (falta de memória). Deslizante em m.
//
// Os números de sorteio (modo histograma) só aparecem no painel; o texto da
// lição cita os valores teóricos.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const TEXTO = 'var(--ifm-font-color-base)';
const W = 460;
const PL = 62;
const PR = 16;

// Número com vírgula decimal e espaço fino no milhar (também com 4 algarismos).
function num(v, casas = 4, fixo = false) {
  return numTex(v, casas, fixo).replace(/^(-?)(\d)(\d{3})(?=$|\{,\})/, '$1$2\\,$3');
}

const svgStyle = {display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'};

// Eixos de um gráfico: devolve as escalas e os elementos de fundo.
function eixos({x0, x1, yTopo, topo, base, marcasX, marcasY, casasY = 6, nomeX, nomeY}) {
  const X = (x) => PL + ((x - x0) / (x1 - x0)) * (W - PL - PR);
  const Y = (y) => topo + (1 - Math.min(y, yTopo * 1.03) / yTopo) * (base - topo);
  const fundo = (
    <g>
      {marcasY.map((m) => (
        <g key={`y${m}`}>
          <line x1={PL} x2={W - PR} y1={Y(m)} y2={Y(m)} stroke={GRID} strokeWidth={0.8} />
          <SvgMath x={PL - 6} y={Y(m)} anchor="end" math={num(m, casasY)} fontSize={11} space={56} />
        </g>
      ))}
      <line x1={PL} x2={PL} y1={topo - 4} y2={base} stroke={INK} />
      <line x1={PL} x2={W - PR} y1={base} y2={base} stroke={INK} />
      {marcasX.map((m) => (
        <g key={`x${m}`}>
          <line x1={X(m)} x2={X(m)} y1={base} y2={base + 3} stroke={INK} />
          <SvgMath x={X(m)} y={base + 13} math={num(m, 0)} fontSize={11} space={50} />
        </g>
      ))}
      {nomeX && <SvgMath x={W - PR} y={base + 28} anchor="end" math={nomeX} fontSize={11} space={200} />}
      {nomeY && <SvgMath x={PL - 54} y={topo - 16} anchor="start" math={nomeY} fontSize={11} space={360} />}
    </g>
  );
  return {X, Y, fundo};
}

const rotuloLargura = (w) => `faixas de ${w >= 1000 ? `${Math.floor(w / 1000)} ${String(w % 1000).padStart(3, '0')}` : w} h`;

// ------------------------------------------------------------------ histograma

function Histograma({altura, larguras, amostras, semente: sementeInicial, taxa, janela, destaque, yMax, explorer, caption}) {
  const [semente, setSemente] = useState(sementeInicial);
  const [escolha, setEscolha] = useState(null);
  const vidas = useMemo(() => {
    const s = criarSorteio(semente);
    const v = new Float64Array(amostras);
    for (let i = 0; i < amostras; i += 1) v[i] = s.exponencial(taxa);
    return v;
  }, [semente, amostras, taxa]);
  const contagens = useMemo(
    () =>
      larguras.map((w) => {
        const nB = Math.ceil((janela[1] - janela[0]) / w);
        const c = new Array(nB).fill(0);
        for (let i = 0; i < vidas.length; i += 1) {
          const k = Math.floor((vidas[i] - janela[0]) / w);
          if (k >= 0 && k < nB) c[k] += 1;
        }
        return c;
      }),
    [vidas, larguras, janela],
  );

  const PASSO = 1;
  const dur = PASSO * larguras.length;
  const {ref, t, play, playing} = useAnimation({duration: dur});
  const idx = playing ? Math.min(larguras.length - 1, Math.floor(t / PASSO)) : escolha ?? larguras.length - 1;
  const w = larguras[idx];
  const c = contagens[idx];
  const dens = altura === 'densidade';
  const yTopo = yMax ?? (dens ? 0.0012 : 0.7);
  const marcasY = dens ? [0.0002, 0.0004, 0.0006, 0.0008, 0.001, 0.0012] : [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
  const topo = 34;
  const base = 226;
  const H = base + 40;
  const {X, Y, fundo} = eixos({
    x0: janela[0],
    x1: janela[1],
    yTopo,
    topo,
    base,
    marcasX: [0, 1000, 2000, 3000, 4000, 5000].filter((m) => m >= janela[0] && m <= janela[1]),
    marcasY: marcasY.filter((m) => m <= yTopo + 1e-12),
    casasY: dens ? 6 : 2,
    nomeX: '\\text{vida } t \\text{ (horas)}',
    nomeY: dens ? '\\text{fração} \\div \\text{largura (por hora)}' : '\\text{fração das peças}',
  });
  const kDest = Math.floor((destaque - janela[0]) / w);
  const fracDest = c[kDest] / amostras;
  const curvaOpac = dens ? (playing ? stage(t, dur - PASSO, dur - PASSO + 0.5) : 1) : 0;
  const curva = [];
  for (let k = 0; k <= 300; k += 1) {
    const x = janela[0] + ((janela[1] - janela[0]) * k) / 300;
    curva.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(taxa * Math.exp(-taxa * x)).toFixed(1)}`);
  }
  const vao = w >= 250 ? 1 : 0;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label={`Histograma das vidas de ${amostras} peças, com faixas de ${w} horas.`}>
          {fundo}
          {c.map((n, k) => {
            const fr = n / amostras;
            const h = dens ? fr / w : fr;
            const x0 = X(janela[0] + k * w);
            const x1 = X(janela[0] + (k + 1) * w);
            const dest = k === kDest;
            return (
              <rect
                key={`b${k}`}
                x={x0 + vao}
                y={Y(h)}
                width={Math.max(0.5, x1 - x0 - 2 * vao)}
                height={Math.max(0, base - Y(h))}
                fill={tone(dest ? 2 : 1)}
                fillOpacity={dest ? 0.75 : 0.4}
                stroke={vao ? tone(dest ? 2 : 1) : 'none'}
                strokeWidth={0.8}
              />
            );
          })}
          {curvaOpac > 0 && <path d={curva.join(' ')} fill="none" stroke={TEXTO} strokeWidth={2} opacity={curvaOpac} />}
          {curvaOpac > 0 && (
            <SvgMath x={X(1500)} y={Y(0.00085)} anchor="start" math="p(t) = \tfrac{1}{1\,000}\,e^{-t/1\,000}" fontSize={13} halo space={220} />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p>
          Faixas de <Formula math={num(w, 0)} /> horas; <Formula math={num(amostras, 0)} /> peças sorteadas.
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula
            math={`\\text{Faixa de } ${num(destaque, 0)} \\text{ a } ${num(destaque + w, 0)} \\text{ h: fração} \\approx ${num(fracDest, 4, true)}`}
          />
        </p>
        {dens && (
          <p className={shared.formula} style={{color: tone(2)}}>
            <Formula math={`\\text{fração} \\div \\text{largura} \\approx ${num(fracDest / w, 6, true)} \\text{ por hora}`} />
          </p>
        )}
        {dens && (
          <p className={shared.formula}>
            <Formula math={`\\text{Curva: } p(${num(destaque, 0)}) \\approx ${num(taxa * Math.exp(-taxa * destaque), 6, true)}`} />
          </p>
        )}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => { setEscolha(null); play(); }}>
          Ver de novo
        </button>
        {larguras.map((lw, i) => (
          <button key={lw} type="button" aria-pressed={!playing && idx === i} onClick={() => { setEscolha(i); }}>
            {rotuloLargura(lw)}
          </button>
        ))}
        <button type="button" onClick={() => setSemente((s) => s + 1)}>
          Sortear outras peças
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ esperança

function Esperanca({larguras, taxa, janela, explorer, caption}) {
  const [escolha, setEscolha] = useState(null);
  const PASSO = 1;
  const dur = PASSO * larguras.length;
  const {ref, t, play, playing} = useAnimation({duration: dur});
  const idx = playing ? Math.min(larguras.length - 1, Math.floor(t / PASSO)) : escolha ?? larguras.length - 1;
  const w = larguras[idx];
  const media = 1 / taxa;
  // chance exata de cada faixa, até onde a cauda não pesa mais nada
  const faixas = [];
  let soma = 0;
  for (let k = 0; k * w < 80 * media; k += 1) {
    const a = k * w;
    const b = a + w;
    const pr = Math.exp(-taxa * a) - Math.exp(-taxa * b);
    soma += ((a + b) / 2) * pr;
    if (a < janela[1]) faixas.push({a, b, pr});
  }
  const topo = 30;
  const base = 214;
  const H = base + 58;
  const {X, Y, fundo} = eixos({
    x0: janela[0],
    x1: janela[1],
    yTopo: 0.0012,
    topo,
    base,
    marcasX: [0, 1000, 2000, 3000, 4000, 5000],
    marcasY: [0.0002, 0.0004, 0.0006, 0.0008, 0.001, 0.0012],
    nomeX: null,
    nomeY: '\\text{chance da faixa} \\div \\text{largura}',
  });
  const curva = [];
  for (let k = 0; k <= 300; k += 1) {
    const x = janela[0] + ((janela[1] - janela[0]) * k) / 300;
    curva.push(`${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(taxa * Math.exp(-taxa * x)).toFixed(1)}`);
  }
  const vao = w >= 250 ? 1 : 0;
  const xs = X(soma);
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label={`Faixas de ${w} horas com a chance exata de cada uma e o ponto de equilíbrio das barras.`}>
          {fundo}
          {faixas.map(({a, b, pr}) => (
            <rect
              key={`f${a}`}
              x={X(a) + vao}
              y={Y(pr / w)}
              width={Math.max(0.5, X(b) - X(a) - 2 * vao)}
              height={Math.max(0, base - Y(pr / w))}
              fill={tone(1)}
              fillOpacity={0.38}
              stroke={vao ? tone(1) : 'none'}
              strokeWidth={0.8}
            />
          ))}
          <path d={curva.join(' ')} fill="none" stroke={TEXTO} strokeWidth={1.6} />
          <line x1={X(media)} x2={X(media)} y1={topo} y2={base} stroke={TEXTO} strokeWidth={1} strokeDasharray="4 3" />
          <SvgMath x={X(media) + 5} y={topo + 6} anchor="start" math={`\\mathbb{E}[T] = ${num(media, 0)}`} fontSize={12} halo space={140} />
          <polygon points={`${xs},${base + 27} ${xs - 9},${base + 42} ${xs + 9},${base + 42}`} fill={tone(2)} />
          <SvgMath x={xs + 14} y={base + 36} anchor="start" math={`\\text{equilíbrio: } ${num(soma, 2, true)}`} fontSize={11} tone={2} halo space={220} />
          <SvgMath x={W - PR} y={base + 50} anchor="end" math="\text{vida } t \text{ (horas)}" fontSize={11} space={120} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{Faixas de } ${num(w, 0)} \\text{ horas}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\sum (\\text{meio da faixa}) \\times (\\text{chance da faixa}) ${igualOuAprox(soma, 2)} ${num(soma, 2, true)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\int_0^{+\\infty} t\\,p(t)\\,dt = ${num(media, 0)}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => { setEscolha(null); play(); }}>
          Ver de novo
        </button>
        {larguras.map((lw, i) => (
          <button key={lw} type="button" aria-pressed={!playing && idx === i} onClick={() => setEscolha(i)}>
            {rotuloLargura(lw)}
          </button>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ acumulada

function Acumulada({taxa, x: xInicial, explorer, caption}) {
  const [x, setX] = useState(xInicial);
  const x0 = -500;
  const x1 = 5000;
  const p = (s) => (s < 0 ? 0 : taxa * Math.exp(-taxa * s));
  const F = (s) => (s <= 0 ? 0 : 1 - Math.exp(-taxa * s));
  // gráfico de cima: densidade
  const topoA = 30;
  const baseA = 170;
  const A = eixos({
    x0, x1, yTopo: 0.0012, topo: topoA, base: baseA,
    marcasX: [0, 1000, 2000, 3000, 4000, 5000],
    marcasY: [0.0004, 0.0008, 0.0012],
    nomeY: '\\text{densidade } p(t)',
  });
  // gráfico de baixo: acumulada
  const topoB = baseA + 60;
  const baseB = topoB + 140;
  const B = eixos({
    x0, x1, yTopo: 1.1, topo: topoB, base: baseB,
    marcasX: [0, 1000, 2000, 3000, 4000, 5000],
    marcasY: [0.5, 1],
    casasY: 2,
    nomeX: '\\text{vida } t \\text{ (horas)}',
    nomeY: '\\text{acumulada } F(t) = P(T \\le t)',
  });
  const H = baseB + 40;
  const pts = [];
  for (let k = 0; k <= 400; k += 1) pts.push(x0 + ((x1 - x0) * k) / 400);
  pts.push(-1e-9, 0);
  pts.sort((u, v) => u - v);
  const caminho = (E, g) => {
    const out = [];
    let ant = null;
    pts.forEach((s, i) => {
      const quebra = ant !== null && ant < 0 && s >= 0 && E === A; // salto da densidade em 0
      out.push(`${i === 0 || quebra ? 'M' : 'L'} ${E.X(s).toFixed(1)} ${E.Y(g(s)).toFixed(1)}`);
      ant = s;
    });
    return out.join(' ');
  };
  const areaPts = pts.filter((s) => s >= 0 && s <= x);
  const area =
    x > 0
      ? `M ${A.X(0)} ${A.Y(0)} ${[0, ...areaPts, x].map((s) => `L ${A.X(s).toFixed(1)} ${A.Y(p(Math.max(s, 1e-9))).toFixed(1)}`).join(' ')} L ${A.X(x).toFixed(1)} ${A.Y(0)} Z`
      : '';
  // tangente: só onde p é contínua (fora de t = 0)
  const D = 700;
  const inclin = p(x);
  const tan = x !== 0 ? [Math.max(x0, x - D), Math.min(x1, x + D)] : null;
  const Fx = F(x);
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="Em cima, a densidade com a área até x pintada; embaixo, a acumulada F com o ponto (x, F(x)) e a reta tangente.">
          {A.fundo}
          {area && <path d={area} fill={tone(1)} opacity={0.35} />}
          <path d={caminho(A, p)} fill="none" stroke={TEXTO} strokeWidth={2} />
          <line x1={A.X(x)} x2={A.X(x)} y1={topoA} y2={baseA} stroke={tone(1)} strokeWidth={1.4} strokeDasharray="4 3" />
          {B.fundo}
          <path d={caminho(B, F)} fill="none" stroke={TEXTO} strokeWidth={2} />
          <line x1={B.X(x)} x2={B.X(x)} y1={topoB} y2={baseB} stroke={tone(1)} strokeWidth={1.4} strokeDasharray="4 3" />
          {tan && (
            <line
              x1={B.X(tan[0])}
              x2={B.X(tan[1])}
              y1={B.Y(Math.max(-0.05, Fx + inclin * (tan[0] - x)))}
              y2={B.Y(Math.min(1.08, Fx + inclin * (tan[1] - x)))}
              stroke={tone(2)}
              strokeWidth={2}
            />
          )}
          <circle cx={B.X(x)} cy={B.Y(Fx)} r={4.5} fill={tone(1)} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`F(${num(x, 0)}) = \\text{área até } ${num(x, 0)} ${igualOuAprox(Fx, 4)} ${num(Fx, 4, true)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          {x !== 0 ? (
            <Formula math={`\\text{inclinação de } F \\text{ em } ${num(x, 0)} = p(${num(x, 0)}) ${igualOuAprox(inclin, 6)} ${num(inclin, 6, true)}`} />
          ) : (
            <Formula math="\text{em } t = 0 \text{ a densidade salta de } 0 \text{ para } 0{,}001\text{: } F \text{ tem um bico}" />
          )}
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`x = ${num(x, 0)} \\text{ horas}`} />
          </span>
          <input type="range" min={x0} max={x1} step={50} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="valor de x" />
        </label>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ memória

function Memoria({taxa, m: mInicial, explorer, caption}) {
  const [m, setM] = useState(mInicial);
  const {ref, t, play, playing} = useAnimation({duration: 3.6});
  const s1 = playing ? stage(t, 0.3, 1.6) : 1;
  const s2 = playing ? stage(t, 1.9, 3.3) : 1;
  const fator = Math.exp(taxa * m);
  const esc = 1 + (fator - 1) * s2;
  const x0 = 0;
  const x1 = 5000;
  const topo = 30;
  const base = 214;
  const H = base + 40;
  const {X, Y, fundo} = eixos({
    x0, x1, yTopo: 0.0012, topo, base,
    marcasX: [0, 1000, 2000, 3000, 4000, 5000],
    marcasY: [0.0002, 0.0004, 0.0006, 0.0008, 0.001, 0.0012],
    nomeX: '\\text{vida } t \\text{ (horas)}',
    nomeY: '\\text{densidade } p(t)',
  });
  const p = (s) => taxa * Math.exp(-taxa * s);
  const curva = [];
  for (let k = 0; k <= 300; k += 1) {
    const s = x0 + ((x1 - x0) * k) / 300;
    curva.push(`${k ? 'L' : 'M'} ${X(s).toFixed(1)} ${Y(p(s)).toFixed(1)}`);
  }
  // cauda original (de m até o fim da janela)
  const cauda = [];
  for (let k = 0; k <= 200; k += 1) cauda.push(m + ((x1 - m) * k) / 200);
  const areaCauda = `M ${X(m).toFixed(1)} ${Y(0)} ${cauda.map((s) => `L ${X(s).toFixed(1)} ${Y(p(s)).toFixed(1)}`).join(' ')} L ${X(x1)} ${Y(0)} Z`;
  // cópia: pontos de m até x1 + m, deslocados e esticados
  const copia = [];
  for (let k = 0; k <= 300; k += 1) {
    const s = m + (x1 * k) / 300;
    copia.push([s - m * s1, p(s) * esc]);
  }
  const linhaCopia = copia.map(([u, v], k) => `${k ? 'L' : 'M'} ${X(u).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  const areaCopia = `M ${X(copia[0][0]).toFixed(1)} ${Y(0)} ${copia.map(([u, v]) => `L ${X(u).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')} L ${X(copia[copia.length - 1][0]).toFixed(1)} ${Y(0)} Z`;
  const uid = `mem-${explorer}`;
  const cauTex = num(Math.exp(-taxa * m), 4, true);
  const final = !playing;
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={svgStyle} role="img" aria-label="A cauda da densidade a partir de m, deslocada para o zero e esticada, cai em cima da curva inteira.">
          <defs>
            <clipPath id={uid}>
              <rect x={PL} y={topo - 4} width={W - PL - PR} height={base - topo + 4} />
            </clipPath>
          </defs>
          {fundo}
          <g clipPath={`url(#${uid})`}>
            <path d={areaCauda} fill={tone(1)} opacity={0.35} />
            {m > 0 && playing && <path d={areaCopia} fill={tone(2)} opacity={0.12} />}
            <path d={curva.join(' ')} fill="none" stroke={TEXTO} strokeWidth={2} />
            {m > 0 && <path d={linhaCopia} fill="none" stroke={tone(2)} strokeWidth={2.4} strokeDasharray="7 4" />}
          </g>
          <line x1={X(m)} x2={X(m)} y1={base} y2={Y(p(m))} stroke={tone(1)} strokeWidth={1.6} />
          <SvgMath x={X(m) + 8} y={Y(p(m)) - 14} anchor="start" math={`P(T > ${num(m, 0)}) ${igualOuAprox(Math.exp(-taxa * m), 4)} ${cauTex}`} fontSize={12} tone={1} halo space={200} />
          {final && m > 0 && (
            <SvgMath x={X(250)} y={Y(0.00112)} anchor="start" math={`\\text{cauda movida } ${num(m, 0)} \\text{ h e esticada } \\times ${num(fator, 2, true)}`} fontSize={12} tone={2} halo space={330} />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`P(T > ${num(m, 0)}) = e^{-${num(m / 1000, 1)}} ${igualOuAprox(Math.exp(-taxa * m), 4)} ${cauTex}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{esticar por } \\frac{1}{P(T > ${num(m, 0)})} = e^{${num(m / 1000, 1)}} ${igualOuAprox(fator, 4)} ${num(fator, 4, true)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`P(T > ${num(m, 0)} + s \\mid T > ${num(m, 0)}) = e^{-s/1\\,000} = P(T > s)`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`m = ${num(m, 0)} \\text{ horas já vividas}`} />
          </span>
          <input type="range" min={0} max={3000} step={100} value={m} onChange={(e) => setM(Number(e.target.value))} aria-label="horas já vividas" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}

export default function VidaDaPeca({
  modo = 'histograma',
  altura = 'densidade',
  larguras = [1000, 500, 250, 100, 50],
  amostras = 50000,
  semente = 11,
  taxa = 0.001,
  janela = [0, 5000],
  destaque = 1000,
  yMax,
  x = 1000,
  m = 1000,
  explorer = 'vida-da-peca',
  caption,
}) {
  if (modo === 'esperanca') return <Esperanca larguras={larguras} taxa={taxa} janela={janela} explorer={explorer} caption={caption} />;
  if (modo === 'acumulada') return <Acumulada taxa={taxa} x={x} explorer={explorer} caption={caption} />;
  if (modo === 'memoria') return <Memoria taxa={taxa} m={m} explorer={explorer} caption={caption} />;
  return (
    <Histograma
      altura={altura}
      larguras={larguras}
      amostras={amostras}
      semente={semente}
      taxa={taxa}
      janela={janela}
      destaque={destaque}
      yMax={yMax}
      explorer={explorer}
      caption={caption}
    />
  );
}
