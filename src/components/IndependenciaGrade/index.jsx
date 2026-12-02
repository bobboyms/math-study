import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Figuras da 12.4 Independência: um espaço de resultados equiprováveis em
// grade (dois dados: 6 por 6; duas moedas: 2 por 2), com até três eventos
// desenhados e a interseção escolhida pintada no tom 2. O painel CONTA as
// células e compara a chance da interseção com o produto das chances, em
// frações exatas; com dois eventos, compara também a fração do segundo
// dentro do primeiro com a chance do segundo.
//
// Eventos: o primeiro é preenchido no tom 1, o segundo é contornado no tom 3,
// o terceiro é contornado em cinza tracejado. `pertence(c, l)` recebe os
// índices da coluna e da linha, a partir de 0 (linha 0 embaixo).
//
// Cenários (botões): cada um escolhe os eventos desenhados e a interseção
// pintada (`destaque`, lista de nomes).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-600)';

const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
const frac = (n, d) => (n === 0 ? '0' : d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);
const simpl = (n, d) => {
  const g = mdc(n, d) || 1;
  return [n / g, d / g];
};
const fracSimpl = (n, d) => {
  const [a, b] = simpl(n, d);
  return a === n ? frac(n, d) : `${frac(n, d)} = ${frac(a, b)}`;
};

export default function IndependenciaGrade({
  colunas,
  linhas,
  tituloColunas,
  tituloLinhas,
  eventos: eventosPadrao = [],
  cenarios,
  celula,
  inicial = 0,
  explorer = 'independencia-grade',
  caption,
}) {
  const lista = cenarios ?? [{botao: null, eventos: eventosPadrao, destaque: eventosPadrao.map((e) => e.nome)}];
  const [qual, setQual] = useState(inicial);
  const cen = lista[qual];
  const eventos = cen.eventos ?? eventosPadrao;
  const dest = cen.destaque ?? eventos.map((e) => e.nome);
  const evDe = (nome) => eventos.find((e) => e.nome === nome);
  const nomeTex = (nome) => evDe(nome)?.tex ?? nome;

  const nc = colunas.length;
  const nl = linhas.length;
  const N = nc * nl;
  const CS = Math.min(240 / Math.max(nc, nl), 90);
  const X0 = 64;
  const Y0 = 34;
  const W = X0 + nc * CS + 16;
  const H = Y0 + nl * CS + 58;
  const cx = (c) => X0 + c * CS;
  const cy = (l) => Y0 + (nl - 1 - l) * CS;

  const celulas = [];
  for (let c = 0; c < nc; c += 1) for (let l = 0; l < nl; l += 1) celulas.push([c, l]);
  const n = (pred) => celulas.filter(([c, l]) => pred(c, l)).length;
  const em = (nome) => (c, l) => evDe(nome).pertence(c, l);
  const naInter = (c, l) => dest.every((nm) => evDe(nm).pertence(c, l));

  const kInter = n(naInter);
  const ks = dest.map((nm) => n(em(nm)));
  const numProd = ks.reduce((s, k) => s * k, 1);
  const denProd = N ** dest.length;
  const [pa, pb] = simpl(numProd, denProd);
  const [ia, ib] = simpl(kInter, N);
  const iguais = pa * ib === ia * pb;

  const interTex = dest.map(nomeTex).join(' \\cap ');
  const prodTex = dest.map((nm) => `P(${nomeTex(nm)})`).join('\\,');
  const fatoresTex = ks.map((k) => frac(k, N)).join(' \\times ');

  const marcaEvento = (ev, i) =>
    celulas
      .filter(([c, l]) => ev.pertence(c, l))
      .map(([c, l]) => {
        if (i === 0) return <rect key={`e${i}-${c}-${l}`} x={cx(c)} y={cy(l)} width={CS} height={CS} fill={tone(1)} opacity={0.22} />;
        const ins = i === 1 ? 3 : 7;
        return (
          <rect
            key={`e${i}-${c}-${l}`}
            x={cx(c) + ins}
            y={cy(l) + ins}
            width={CS - 2 * ins}
            height={CS - 2 * ins}
            fill="none"
            stroke={i === 1 ? tone(3) : INK}
            strokeWidth={i === 1 ? 2.6 : 2}
            strokeDasharray={i === 1 ? undefined : '5 3'}
          />
        );
      });

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${Math.round(W * 1.15)}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Grade de ${N} resultados igualmente prováveis, com os eventos marcados.`}
        >
          {eventos.length > 0 && marcaEvento(eventos[0], 0)}
          {celulas
            .filter(([c, l]) => naInter(c, l))
            .map(([c, l]) => (
              <rect key={`d${c}-${l}`} x={cx(c)} y={cy(l)} width={CS} height={CS} fill={tone(2)} opacity={0.55} />
            ))}
          {celulas.map(([c, l]) => (
            <rect key={`g${c}-${l}`} x={cx(c)} y={cy(l)} width={CS} height={CS} fill="none" stroke={INK} strokeWidth={0.8} />
          ))}
          {eventos.slice(1).map((ev, i) => marcaEvento(ev, i + 1))}
          {celula &&
            celulas.map(([c, l]) => (
              <SvgMath key={`t${c}-${l}`} x={cx(c) + CS / 2} y={cy(l) + CS / 2} math={celula(c, l)} fontSize={CS > 60 ? 14 : 11} space={CS - 4} />
            ))}
          {colunas.map((t, c) => (
            <SvgMath key={`c${c}`} x={cx(c) + CS / 2} y={Y0 + nl * CS + 13} math={t} fontSize={13} space={CS + 10} />
          ))}
          {linhas.map((t, l) => (
            <SvgMath key={`l${l}`} x={X0 - 8} y={cy(l) + CS / 2} anchor="end" math={t} fontSize={13} space={X0 - 10} />
          ))}
          {tituloColunas && <SvgMath x={X0 + (nc * CS) / 2} y={Y0 + nl * CS + 38} math={tituloColunas} fontSize={13} space={nc * CS + 60} />}
          {tituloLinhas && <SvgMath x={X0 - 8} y={Y0 - 16} anchor="start" math={tituloLinhas} fontSize={13} space={W - X0} />}
        </svg>
        <ul className={shared.legend} style={{listStyle: 'none', padding: 0, margin: '0.6rem 0 0', display: 'grid', gap: '0.2rem'}}>
          {eventos.map((ev, i) => (
            <li key={ev.nome}>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: '0.9em',
                  height: '0.9em',
                  verticalAlign: '-0.1em',
                  marginRight: '0.35em',
                  background: i === 0 ? 'color-mix(in srgb, var(--mv-tone-1) 30%, transparent)' : 'transparent',
                  border: i === 0 ? 'none' : i === 1 ? `2px solid ${tone(3)}` : `2px dashed ${INK}`,
                }}
              />
              <Formula math={ev.tex ?? ev.nome} />: {ev.descricao} ({n(em(ev.nome))} de {N} resultados)
            </li>
          ))}
          <li>
            <span aria-hidden="true" style={{display: 'inline-block', width: '0.9em', height: '0.9em', verticalAlign: '-0.1em', marginRight: '0.35em', background: tone(2), opacity: 0.75}} />
            <Formula math={interTex} />: {kInter} de {N} resultados
          </li>
        </ul>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`P(${interTex}) = ${fracSimpl(kInter, N)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`${prodTex} = ${fatoresTex} = ${frac(pa, pb)}`} />
        </p>
        {dest.length === 2 && (
          <p className={shared.formula}>
            <Formula
              math={`P(${nomeTex(dest[1])} \\mid ${nomeTex(dest[0])}) = \\frac{${kInter}}{${ks[0]}}${simpl(kInter, ks[0])[0] !== kInter ? ` = ${frac(...simpl(kInter, ks[0]))}` : ''},\\quad P(${nomeTex(dest[1])}) = ${fracSimpl(ks[1], N)}`}
            />
          </p>
        )}
        <p>
          {iguais ? 'Iguais: ' : 'Diferentes: '}
          {dest.length === 2
            ? iguais
              ? 'os dois eventos são independentes.'
              : 'os dois eventos não são independentes.'
            : iguais
              ? 'o produto das chances vale para os três juntos.'
              : 'o produto das chances não vale para os três juntos.'}
        </p>
      </div>
      {lista.length > 1 && (
        <div className={shared.buttons}>
          {lista.map((cc, i) => (
            <button
              key={cc.botao}
              type="button"
              aria-pressed={qual === i}
              onClick={() => setQual(i)}
              style={qual === i ? {borderColor: tone(1), fontWeight: 700} : undefined}
            >
              {cc.botao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
