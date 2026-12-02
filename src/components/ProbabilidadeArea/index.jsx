import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Probabilidade como área (componente-base da Probabilidade, 12.2 a 12.5).
//
// O quadrado tem área 1, e cada evento é uma região dentro dele: a chance do
// evento é a área da região. Quatro modos:
//
// - 'eventos' (padrão): até três eventos, cada um feito de retângulos, e uma
//   região destacada por uma expressão em LaTeX ('A \\cap B', 'A^c',
//   'A \\cup B \\cup C', '(A \\cup B)^c', 'A \\cap B^c'). As áreas são exatas:
//   o quadrado é cortado nas bordas de todos os retângulos, e cada pedaço está
//   inteiro dentro ou inteiro fora de cada evento.
// - 'condicional' (animado): o evento dado (B, um retângulo) cresce até ocupar
//   o quadrado todo, levando A ∩ B junto; o resto some. No fim, a área de
//   A ∩ B é P(A | B).
// - 'independencia' (interativo): A em faixa vertical, B em faixa horizontal;
//   a interseção é o retângulo de área P(A)P(B). O deslizante “torção” deixa B
//   torto (mais alto dentro de A do que fora, ou o contrário) sem mudar P(B).
// - 'grade': uma população em quadradinhos (10 000 pessoas, por exemplo), com
//   grupos pintados e a contagem de cada um, para Bayes.

const tone = (k) => (k ? `var(--mv-tone-${k})` : 'var(--ifm-color-emphasis-600)');
const INK = 'var(--ifm-color-emphasis-700)';
const W = 340;
const S0X = 26;
const S0Y = 26;
const L = 290;
const TONS_PADRAO = [1, 3, 0];

const px = (u) => S0X + u * L;
const py = (w) => S0Y + (1 - w) * L;

// --------------------------------------------------------- regiões

function retangulosDe(ev) {
  return ev.retangulos ?? [ev.ret];
}

function interRet(r, s) {
  const x0 = Math.max(r[0], s[0]);
  const x1 = Math.min(r[1], s[1]);
  const y0 = Math.max(r[2], s[2]);
  const y1 = Math.min(r[3], s[3]);
  return x1 > x0 && y1 > y0 ? [x0, x1, y0, y1] : null;
}

// r menos s, em até quatro retângulos
function menosRet(r, s) {
  const i = interRet(r, s);
  if (!i) return [r];
  const out = [];
  if (r[0] < i[0]) out.push([r[0], i[0], r[2], r[3]]);
  if (i[1] < r[1]) out.push([i[1], r[1], r[2], r[3]]);
  if (r[2] < i[2]) out.push([i[0], i[1], r[2], i[2]]);
  if (i[3] < r[3]) out.push([i[0], i[1], i[3], r[3]]);
  return out;
}

// Pedaços do quadrado, cada um inteiro dentro ou fora de cada evento.
function pedacos(eventos) {
  const xs = new Set([0, 1]);
  const ys = new Set([0, 1]);
  eventos.forEach((ev) =>
    retangulosDe(ev).forEach((r) => {
      xs.add(r[0]);
      xs.add(r[1]);
      ys.add(r[2]);
      ys.add(r[3]);
    }),
  );
  const X = [...xs].filter((v) => v >= 0 && v <= 1).sort((a, b) => a - b);
  const Y = [...ys].filter((v) => v >= 0 && v <= 1).sort((a, b) => a - b);
  const lista = [];
  for (let i = 0; i + 1 < X.length; i += 1) {
    for (let j = 0; j + 1 < Y.length; j += 1) {
      const cu = (X[i] + X[i + 1]) / 2;
      const cw = (Y[j] + Y[j + 1]) / 2;
      const dentro = {};
      eventos.forEach((ev) => {
        dentro[ev.nome] = retangulosDe(ev).some((r) => cu > r[0] && cu < r[1] && cw > r[2] && cw < r[3]);
      });
      lista.push({r: [X[i], X[i + 1], Y[j], Y[j + 1]], area: (X[i + 1] - X[i]) * (Y[j + 1] - Y[j]), dentro});
    }
  }
  return lista;
}

// Expressão em LaTeX: nomes, \cap, \cup, ^c ou ^{c}, parênteses.
// \cap tem precedência sobre \cup, como na aritmética (e antes de ou).
function lerExpressao(texto) {
  const tokens = [];
  const s = texto.replace(/\\left|\\right/g, '').replace(/\s+/g, '');
  let i = 0;
  while (i < s.length) {
    if (s.startsWith('\\cap', i)) {
      tokens.push('∩');
      i += 4;
    } else if (s.startsWith('\\cup', i)) {
      tokens.push('∪');
      i += 4;
    } else if (s.startsWith('^{c}', i) || s.startsWith('^{\\complement}', i)) {
      tokens.push('c');
      i += s.startsWith('^{c}', i) ? 4 : 14;
    } else if (s.startsWith('^c', i)) {
      tokens.push('c');
      i += 2;
    } else if ('()'.includes(s[i])) {
      tokens.push(s[i]);
      i += 1;
    } else {
      const m = /^[A-Za-z][A-Za-z0-9_']*/.exec(s.slice(i));
      if (!m) throw new Error(`ProbabilidadeArea: não entendi “${texto}”`);
      tokens.push({nome: m[0]});
      i += m[0].length;
    }
  }
  let k = 0;
  const atomo = () => {
    let no;
    if (tokens[k] === '(') {
      k += 1;
      no = uniao();
      k += 1;
    } else {
      no = tokens[k];
      k += 1;
    }
    while (tokens[k] === 'c') {
      const dentro = no;
      no = {nao: dentro};
      k += 1;
    }
    return no;
  };
  const inter = () => {
    let no = atomo();
    while (tokens[k] === '∩') {
      k += 1;
      no = {e: [no, atomo()]};
    }
    return no;
  };
  const uniao = () => {
    let no = inter();
    while (tokens[k] === '∪') {
      k += 1;
      no = {ou: [no, inter()]};
    }
    return no;
  };
  return uniao();
}

function vale(no, dentro) {
  if (no.nome) return Boolean(dentro[no.nome]);
  if (no.nao) return !vale(no.nao, dentro);
  if (no.e) return vale(no.e[0], dentro) && vale(no.e[1], dentro);
  return vale(no.ou[0], dentro) || vale(no.ou[1], dentro);
}

// --------------------------------------------------------- desenho

const RetSvg = ({r, ...rest}) => <rect x={px(r[0])} y={py(r[3])} width={(r[1] - r[0]) * L} height={(r[3] - r[2]) * L} {...rest} />;

function valorTex(p, casas, denominador) {
  if (denominador) {
    const k = Math.round(p * denominador);
    return `= \\frac{${numTex(k)}}{${numTex(denominador)}} ${igualOuAprox(p, casas)} ${numTex(p, casas)}`;
  }
  return `${igualOuAprox(p, casas)} ${numTex(p, casas)}`;
}

function Quadrado({children, extra = 0, label = true}) {
  return (
    <>
      <rect x={S0X} y={S0Y} width={L} height={L} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.4} />
      {children}
      {label && <SvgMath x={S0X} y={S0Y - 12} anchor="start" math="\Omega \ (\text{área } 1)" fontSize={13} space={160} />}
      {extra}
    </>
  );
}

function desenhoEventos({eventos, celulas, destaqueNo, tomDestaque, uid}) {
  return (
    <>
      {eventos.map((ev) =>
        retangulosDe(ev).map((r, j) => <RetSvg key={`f${ev.nome}${j}`} r={r} fill={tone(ev.tone)} opacity={0.2} />),
      )}
      {destaqueNo && (
        <g opacity={0.62}>
          {celulas
            .filter((c) => vale(destaqueNo, c.dentro))
            .map((c, j) => (
              <rect key={`d${j}`} x={px(c.r[0]) - 0.3} y={py(c.r[3]) - 0.3} width={(c.r[1] - c.r[0]) * L + 0.6} height={(c.r[3] - c.r[2]) * L + 0.6} fill={tone(tomDestaque)} />
            ))}
        </g>
      )}
      {eventos.map((ev) =>
        retangulosDe(ev).map((r, j) => (
          <RetSvg key={`s${ev.nome}${j}`} r={r} fill="none" stroke={tone(ev.tone)} strokeWidth={2.2} strokeDasharray={ev.tone ? undefined : '6 4'} />
        )),
      )}
      <rect x={S0X} y={S0Y} width={L} height={L} fill="none" stroke={INK} strokeWidth={1.4} key={uid} />
    </>
  );
}

function rotulosEventos(eventos) {
  return eventos.map((ev) => {
    const r0 = retangulosDe(ev)[0];
    const [u, w] = ev.rotulo ?? [r0[0] + 0.04, r0[3] - 0.06];
    return <SvgMath key={`r${ev.nome}`} x={px(u)} y={py(w)} anchor="start" math={ev.tex ?? ev.nome} fontSize={17} tone={ev.tone || undefined} halo space={120} />;
  });
}

// --------------------------------------------------------- componente

export default function ProbabilidadeArea({
  modo = 'eventos',
  eventos: eventosProp,
  destaque,
  tomDestaque = 2,
  rotuloDestaque,
  dado = 'B',
  pA: pAInicial = 0.4,
  pB: pBInicial = 0.5,
  torcao: torcaoInicial = 0,
  deslizantes = false,
  grupos = [],
  colunas = 100,
  unidade = 'um por pessoa',
  destaqueGrupos,
  razao,
  casas = 4,
  denominador,
  explorer,
  caption,
}) {
  const uid = useId().replace(/:/g, '');
  const [pA, setPA] = useState(pAInicial);
  const [pB, setPB] = useState(pBInicial);
  const [tor, setTor] = useState(torcaoInicial);
  const anim = useAnimation({duration: 3.4, autoplay: modo === 'condicional'});

  // ------------------------------------------------ grade de população
  if (modo === 'grade') {
    const N = grupos.reduce((s, g) => s + g.n, 0);
    const cel = L / colunas;
    const linhas = Math.ceil(N / colunas);
    const Hg = S0Y + linhas * cel + 10;
    let inicio = 0;
    const blocos = grupos.map((g, gi) => {
      const rets = [];
      let a = inicio;
      const b = inicio + g.n;
      while (a < b) {
        const lin = Math.floor(a / colunas);
        const col = a % colunas;
        if (col === 0 && b - a >= colunas) {
          const nl = Math.floor((b - a) / colunas);
          rets.push([0, colunas, lin, lin + nl]);
          a += nl * colunas;
        } else {
          const fimCol = Math.min(colunas, col + (b - a));
          rets.push([col, fimCol, lin, lin + 1]);
          a += fimCol - col;
        }
      }
      inicio = b;
      return {g, gi, rets};
    });
    const apagado = (gi) => destaqueGrupos && !destaqueGrupos.includes(gi);
    const soma = (lista) => lista.reduce((s, i) => s + grupos[i].n, 0);
    return (
      <div className={shared.wrapper} data-explorer={explorer ?? 'probabilidade-grade'}>
        <figure style={{margin: 0}}>
          <svg viewBox={`0 0 ${W} ${Hg}`} style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto', margin: '0 auto'}} role="img" aria-label={`${N} quadradinhos, ${unidade}, pintados por grupo.`}>
            <defs>
              <pattern id={`p${uid}`} x={S0X} y={S0Y} width={cel} height={cel} patternUnits="userSpaceOnUse">
                <path d={`M ${cel} 0 L 0 0 0 ${cel}`} fill="none" stroke="var(--mv-paper)" strokeWidth={Math.min(1, cel * 0.18)} />
              </pattern>
            </defs>
            {blocos.map(({g, gi, rets}) =>
              rets.map((r, j) => (
                <rect
                  key={`${gi}-${j}`}
                  x={S0X + r[0] * cel}
                  y={S0Y + r[2] * cel}
                  width={(r[1] - r[0]) * cel}
                  height={(r[3] - r[2]) * cel}
                  fill={g.tone ? tone(g.tone) : 'var(--ifm-color-emphasis-300)'}
                  opacity={apagado(gi) ? 0.25 : g.claro ? 0.45 : 1}
                />
              )),
            )}
            <rect x={S0X} y={S0Y} width={colunas * cel} height={linhas * cel} fill={`url(#p${uid})`} />
            <rect x={S0X} y={S0Y} width={colunas * cel} height={linhas * cel} fill="none" stroke={INK} strokeWidth={1} />
            <SvgMath x={S0X} y={S0Y - 12} anchor="start" math={`${numTex(N)} \\text{ quadradinhos, ${unidade}}`} fontSize={12} space={300} />
          </svg>
          <ul className={shared.legend} style={{listStyle: 'none', padding: 0, margin: '0.5rem 0 0', display: 'grid', gap: '0.2rem'}}>
            {grupos.map((g, gi) => (
              <li key={gi} style={{opacity: apagado(gi) ? 0.55 : 1}}>
                <span style={{color: g.tone ? tone(g.tone) : 'var(--ifm-color-emphasis-400)', opacity: g.claro ? 0.6 : 1}}>■</span> {g.nome}: <strong>{numTex(g.n).replace('\\,', ' ')}</strong>
              </li>
            ))}
          </ul>
          {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
        </figure>
        {razao && (
          <div className={shared.readout} aria-live="polite">
            <p className={shared.formula}>
              <Formula
                math={`${razao.tex ? `${razao.tex} = ` : ''}\\frac{${numTex(soma(razao.num))}}{${razao.den.map((i) => numTex(grupos[i].n)).join(' + ')}}${razao.den.length > 1 ? ` = \\frac{${numTex(soma(razao.num))}}{${numTex(soma(razao.den))}}` : ''} ${igualOuAprox(soma(razao.num) / soma(razao.den), casas)} ${numTex(soma(razao.num) / soma(razao.den), casas, true)}`}
              />
            </p>
          </div>
        )}
      </div>
    );
  }

  // ------------------------------------------------ independência
  let eventos;
  let h1 = 0;
  let h2 = 0;
  if (modo === 'independencia') {
    const dMax = Math.min((1 - pB) / (1 - pA || 1e-9), pB / pA);
    const dMin = Math.max(-pB / (1 - pA || 1e-9), (pB - 1) / pA);
    const d = tor >= 0 ? tor * dMax : -tor * dMin;
    h1 = pB + d * (1 - pA);
    h2 = pB - d * pA;
    eventos = [
      {nome: 'A', ret: [0, pA, 0, 1], tone: 1, rotulo: [0.03, 0.95]},
      {nome: 'B', retangulos: [[0, pA, 0, h1], [pA, 1, 0, h2]].filter((r) => r[3] > 0 && r[1] > r[0]), tone: 3, rotulo: [Math.min(pA + 0.04, 0.85), Math.max(h2, 0.08) - 0.06]},
    ];
    if (eventos[1].retangulos.length === 0) eventos[1].retangulos = [[0, 1, 0, 0]];
  } else {
    eventos = (eventosProp ?? []).map((ev, i) => ({...ev, tone: ev.tone ?? TONS_PADRAO[i]}));
  }
  const celulas = pedacos(eventos);
  const area = (no) => celulas.reduce((s, c) => s + (vale(no, c.dentro) ? c.area : 0), 0);
  const destTex =
    destaque ?? (modo === 'independencia' ? 'A \\cap B' : modo === 'condicional' ? `${eventos.find((e) => e.nome !== dado)?.nome ?? 'A'} \\cap ${dado}` : null);
  const destaqueNo = destTex ? lerExpressao(destTex) : null;
  const pDest = destaqueNo ? area(destaqueNo) : null;

  // ------------------------------------------------ condicional (animado)
  if (modo === 'condicional') {
    const B = eventos.find((e) => e.nome === dado);
    const rb = retangulosDe(B)[0];
    const s = stage(anim.t, 0.6, 2.9);
    const alvo = [rb[0] * (1 - s), rb[1] + (1 - rb[1]) * s, rb[2] * (1 - s), rb[3] + (1 - rb[3]) * s];
    const leva = (r) => [
      alvo[0] + ((r[0] - rb[0]) / (rb[1] - rb[0])) * (alvo[1] - alvo[0]),
      alvo[0] + ((r[1] - rb[0]) / (rb[1] - rb[0])) * (alvo[1] - alvo[0]),
      alvo[2] + ((r[2] - rb[2]) / (rb[3] - rb[2])) * (alvo[3] - alvo[2]),
      alvo[2] + ((r[3] - rb[2]) / (rb[3] - rb[2])) * (alvo[3] - alvo[2]),
    ];
    const pB0 = area({nome: dado});
    const outros = eventos.filter((e) => e !== B);
    const dentroB = celulas.filter((c) => c.dentro[dado]);
    return (
      <div className={shared.wrapper} data-explorer={explorer ?? 'probabilidade-condicional'}>
        <figure ref={anim.ref} style={{margin: 0}}>
          <svg viewBox={`0 0 ${W} ${W}`} style={{display: 'block', width: '100%', maxWidth: '380px', height: 'auto', margin: '0 auto'}} role="img" aria-label={`O evento ${dado} cresce até ocupar o quadrado todo, levando a interseção junto.`}>
            <Quadrado>
              {/* o que está fora de B some */}
              <g opacity={1 - s}>
                {outros.map((ev) =>
                  retangulosDe(ev).flatMap((r) => menosRet(r, rb)).map((r, j) => <RetSvg key={`fo${ev.nome}${j}`} r={r} fill={tone(ev.tone)} opacity={0.2} />),
                )}
                {outros.map((ev) =>
                  retangulosDe(ev).map((r, j) => <RetSvg key={`so${ev.nome}${j}`} r={r} fill="none" stroke={tone(ev.tone)} strokeWidth={2.2} />),
                )}
                {rotulosEventos(outros)}
              </g>
              {/* B e o que está dentro dele, levados juntos */}
              <RetSvg r={leva(rb)} fill={tone(B.tone)} opacity={0.2} />
              {outros.map((ev) =>
                retangulosDe(ev)
                  .map((r) => interRet(r, rb))
                  .filter(Boolean)
                  .map((r, j) => <RetSvg key={`fi${ev.nome}${j}`} r={leva(r)} fill={tone(ev.tone)} opacity={0.2} />),
              )}
              {destaqueNo && (
                <g opacity={0.62}>
                  {dentroB
                    .filter((c) => vale(destaqueNo, c.dentro))
                    .map((c, j) => {
                      const r = leva(c.r);
                      return <rect key={`d${j}`} x={px(r[0]) - 0.3} y={py(r[3]) - 0.3} width={(r[1] - r[0]) * L + 0.6} height={(r[3] - r[2]) * L + 0.6} fill={tone(tomDestaque)} />;
                    })}
                </g>
              )}
              {outros.map((ev) =>
                retangulosDe(ev)
                  .map((r) => interRet(r, rb))
                  .filter(Boolean)
                  .map((r, j) => <RetSvg key={`si${ev.nome}${j}`} r={leva(r)} fill="none" stroke={tone(ev.tone)} strokeWidth={2} />),
              )}
              <RetSvg r={leva(rb)} fill="none" stroke={tone(B.tone)} strokeWidth={2.6} />
              {(() => {
                const [u, w] = B.rotulo ?? [rb[1] - 0.04, rb[2] + 0.06];
                const [lu, , lw] = leva([u, u, w, w]);
                return <SvgMath x={px(lu)} y={py(lw)} anchor={B.rotulo ? 'start' : 'end'} math={B.tex ?? B.nome} fontSize={17} tone={B.tone || undefined} halo space={120} />;
              })()}
              {(() => {
                const c = dentroB.filter((q) => destaqueNo && vale(destaqueNo, q.dentro));
                if (!c.length || s < 0.95) return null;
                const r = leva(c[0].r);
                return <SvgMath x={px((r[0] + r[1]) / 2)} y={py((r[2] + r[3]) / 2)} math={rotuloDestaque ?? destTex} fontSize={15} halo space={150} />;
              })()}
            </Quadrado>
          </svg>
          {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
        </figure>
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula}>
            <Formula math={`P(${dado}) ${valorTex(pB0, casas, denominador)},\\quad P(${destTex}) ${valorTex(pDest, casas, denominador)}`} />
          </p>
          <p className={shared.formula} style={{color: tone(tomDestaque)}}>
            <Formula
              math={`P(${eventos.find((e) => e.nome !== dado)?.nome ?? 'A'} \\mid ${dado}) = \\frac{P(${destTex})}{P(${dado})} = \\frac{${numTex(pDest, casas)}}{${numTex(pB0, casas)}} ${igualOuAprox(pDest / pB0, casas)} ${numTex(pDest / pB0, casas)}`}
            />
          </p>
        </div>
        <div className={shared.buttons}>
          <button type="button" onClick={() => anim.play()}>
            Ver de novo
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------ eventos e independência
  const Hs = W;
  const interativo = modo === 'independencia' && deslizantes;
  return (
    <div className={shared.wrapper} data-explorer={explorer ?? (modo === 'independencia' ? 'probabilidade-independencia' : 'probabilidade-area')}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${Hs}`} style={{display: 'block', width: '100%', maxWidth: '380px', height: 'auto', margin: '0 auto'}} role="img" aria-label="Quadrado de área 1 com os eventos desenhados como regiões.">
          <Quadrado>
            {desenhoEventos({eventos, celulas, destaqueNo, tomDestaque, uid})}
            {rotulosEventos(eventos)}
            {rotuloDestaque && destaqueNo && (
              <SvgMath x={px(rotuloDestaque[0])} y={py(rotuloDestaque[1])} math={rotuloDestaque[2] ?? destTex} fontSize={15} halo space={150} />
            )}
          </Quadrado>
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={eventos.map((ev) => `P(${ev.tex ?? ev.nome}) ${valorTex(area({nome: ev.nome}), casas, denominador)}`).join(',\\quad ')} />
        </p>
        {destaqueNo && (
          <p className={shared.formula} style={{color: tone(tomDestaque)}}>
            <Formula math={`P(${destTex}) ${valorTex(pDest, casas, denominador)}`} />
            {modo === 'independencia' && (
              <span style={{color: 'var(--ifm-font-color-base)'}}>
                <Formula math={`\\qquad P(A)\\,P(B) ${igualOuAprox(pA * pB, casas)} ${numTex(pA * pB, casas)}`} />
              </span>
            )}
          </p>
        )}
        {modo === 'independencia' && (
          <>
            <p className={shared.formula}>
              <Formula math={`P(B \\mid A) ${igualOuAprox(h1, casas)} ${numTex(h1, casas)},\\quad P(B \\mid A^{c}) ${igualOuAprox(h2, casas)} ${numTex(h2, casas)}`} />
            </p>
            <p>
              {Math.abs(h1 - h2) < 1e-9
                ? 'A e B são independentes: B ocupa a mesma fração dentro e fora de A, e a interseção é o retângulo do produto.'
                : 'A e B não são independentes: saber que A aconteceu muda a chance de B.'}
            </p>
          </>
        )}
      </div>
      {interativo && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              <Formula math={`P(A) = ${numTex(pA, 2)}`} />
            </span>
            <input type="range" min={0.1} max={0.9} step={0.05} value={pA} onChange={(e) => setPA(Number(e.target.value))} aria-label="probabilidade de A" />
          </label>
          <label className={shared.control}>
            <span>
              <Formula math={`P(B) = ${numTex(pB, 2)}`} />
            </span>
            <input type="range" min={0.1} max={0.9} step={0.05} value={pB} onChange={(e) => setPB(Number(e.target.value))} aria-label="probabilidade de B" />
          </label>
          <label className={shared.control}>
            <span>
              Torção de <Formula math="B" />: <strong>{numTex(tor, 2).replace('{,}', ',').replace('-', '−')}</strong> (0 é a faixa reta)
            </span>
            <input type="range" min={-1} max={1} step={0.05} value={tor} onChange={(e) => setTor(Number(e.target.value))} aria-label="torção do evento B" />
          </label>
        </div>
      )}
    </div>
  );
}
