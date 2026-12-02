import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {criarSorteio, misturarSemente} from '../probabilidade/sorteio';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Chamadas chegando a uma central de atendimento (lição 12.10).
//
// Dois modos:
//
// - `horas`: várias horas, uma por linha, com cada chamada como um ponto no
//   instante em que chegou e a contagem da hora à direita. As chegadas são
//   sorteadas com semente (esperas exponenciais com a taxa dada, que é o
//   modelo de Poisson). Com `grupo={2}`, cada chegada traz duas chamadas
//   juntas (dois pontos empilhados, no tom 3), com a mesma média por hora: é
//   o caso em que o modelo de Poisson falha. Animação: um cursor varre a hora
//   e os pontos aparecem quando ele passa.
// - `pedacos`: uma hora só, cortada em n pedaços iguais (deslizante). Pedaço
//   com uma chamada fica no tom 2; pedaço com duas ou mais, no tom 3, porque
//   ali contar pedaços com chamada erra a contagem de chamadas. O painel dá a
//   chance de chamada em cada pedaço, λ/n, e a chance de nenhuma chamada no
//   modelo de n pedaços, (1 − λ/n)^n, contra e^{−λ}.
//
// Os números da amostra (contagens, pedaços com chamada) só aparecem no
// painel e no desenho: o texto da lição cita só os valores teóricos.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-300)';
const W = 460;
const PL = 58;
const PR = 40;

function chegadas(semente, linha, taxa) {
  const s = criarSorteio(misturarSemente(semente, linha));
  const lista = [];
  let t = s.exponencial(taxa);
  while (t < 1) {
    lista.push(t);
    t += s.exponencial(taxa);
  }
  return lista;
}

const N_PADRAO = [6, 12, 30, 60, 240, 3600];

export default function ChamadasNaHora({
  modo = 'horas',
  taxa = 4,
  horas = 10,
  grupo = 1,
  semente: sementeInicial = 3,
  opcoesN = N_PADRAO,
  nInicial = 12,
  explorer = 'chamadas-na-hora',
  caption,
}) {
  const [semente, setSemente] = useState(sementeInicial);
  const [iN, setIN] = useState(Math.max(0, opcoesN.indexOf(nInicial)));
  const n = opcoesN[iN];
  const linhas = modo === 'pedacos' ? 1 : horas;
  const taxaChegada = taxa / grupo;
  const dados = useMemo(() => {
    const out = [];
    for (let j = 0; j < linhas; j += 1) out.push(chegadas(semente, j, taxaChegada));
    return out;
  }, [semente, linhas, taxaChegada]);
  const {ref, t, play, playing} = useAnimation({duration: 3});
  const varre = playing ? stage(t, 0.2, 2.8) : 1;

  const X = (v) => PL + v * (W - PL - PR);

  // ---------------------------------------------------------- modo horas
  if (modo !== 'pedacos') {
    const LH = 26;
    const PT = 24;
    const H = PT + linhas * LH + 34;
    const contagens = dados.map((l) => l.filter((v) => v <= varre).length * grupo);
    const finais = dados.map((l) => l.length * grupo);
    const semNenhuma = finais.filter((c) => c === 0).length;
    const media = finais.reduce((a, b) => a + b, 0) / linhas;
    return (
      <div className={shared.wrapper} data-explorer={explorer}>
        <figure ref={ref} style={{margin: 0}}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
            role="img"
            aria-label={`${linhas} horas de uma central de atendimento, uma por linha, com cada chamada marcada no instante em que chegou e o total da hora à direita.`}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <line key={`g${v}`} x1={X(v)} x2={X(v)} y1={PT - 4} y2={PT + linhas * LH - 6} stroke={GRID} strokeWidth={0.8} strokeDasharray="3 3" />
            ))}
            {dados.map((l, j) => {
              const y = PT + j * LH + LH / 2;
              return (
                <g key={`h${j}`}>
                  <SvgMath x={PL - 8} y={y} anchor="end" math={`\\text{hora } ${j + 1}`} fontSize={11} space={PL - 6} />
                  <line x1={X(0)} x2={X(1)} y1={y} y2={y} stroke={INK} strokeWidth={1} />
                  {l.map((v, i) =>
                    v <= varre ? (
                      grupo === 1 ? (
                        <circle key={i} cx={X(v)} cy={y} r={4.2} fill={toneVar(1)} />
                      ) : (
                        <g key={i}>
                          <circle cx={X(v)} cy={y - 4.5} r={4} fill={toneVar(3)} />
                          <circle cx={X(v)} cy={y + 4.5} r={4} fill={toneVar(3)} />
                        </g>
                      )
                    ) : null,
                  )}
                  <SvgMath x={W - PR + 22} y={y} math={`${contagens[j]}`} fontSize={13} tone={contagens[j] === 0 && varre >= 1 ? 2 : undefined} space={36} />
                </g>
              );
            })}
            {playing && varre < 1 && (
              <line x1={X(varre)} x2={X(varre)} y1={PT - 6} y2={PT + linhas * LH - 4} stroke={toneVar(2)} strokeWidth={1.6} />
            )}
            {[0, 15, 30, 45, 60].map((m) => (
              <SvgMath key={`m${m}`} x={X(m / 60)} y={PT + linhas * LH + 4} math={`${m}`} fontSize={11} space={40} />
            ))}
            <SvgMath x={(X(0) + X(1)) / 2} y={PT + linhas * LH + 22} math="\text{minutos da hora}" fontSize={11} space={200} />
            <SvgMath x={W - PR + 22} y={PT - 12} math="\text{total}" fontSize={10} space={40} />
          </svg>
          {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
        </figure>
        <div className={shared.readout} aria-live="polite">
          <p>
            Nesta amostra: média de <Formula math={numTex(media, 2)} /> chamadas por hora; {semNenhuma} de {linhas} horas sem
            chamada.
          </p>
          {grupo > 1 && (
            <p style={{color: toneVar(3)}}>
              Cada chegada traz {grupo} chamadas; em média, <Formula math={numTex(taxaChegada, 2)} /> chegadas por hora.
            </p>
          )}
        </div>
        <div className={shared.buttons}>
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
          <button
            type="button"
            onClick={() => {
              setSemente((s) => s + 1);
              play();
            }}
          >
            Sortear outras horas
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------- modo pedaços
  const H = 150;
  const Y0 = 40;
  const BH = 44;
  const l = dados[0];
  const porPedaco = new Array(n).fill(0);
  l.forEach((v) => {
    porPedaco[Math.min(n - 1, Math.floor(v * n))] += 1;
  });
  const comChamada = porPedaco.filter((c) => c > 0).length;
  const comDuas = porPedaco.filter((c) => c > 1).length;
  const pN = taxa / n;
  const p0 = (1 - pN) ** n;
  const e0 = Math.exp(-taxa);
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Uma hora cortada em ${n} pedaços iguais; os pedaços com chamada estão pintados.`}
        >
          {porPedaco.map((c, i) => {
            // com mais de 60 pedaços, as divisas não são desenhadas (viram um
            // borrão), e o pedaço com chamada ganha largura mínima de 3 px
            if (n > 60 && c === 0) return null;
            const x0 = X(i / n);
            const w0 = X((i + 1) / n) - x0;
            const w = Math.max(w0, n > 60 ? 3 : 0);
            const x = x0 + w0 / 2 - w / 2;
            const fill = c === 0 ? 'none' : c === 1 ? toneVar(2) : toneVar(3);
            return (
              <rect
                key={`p${i}`}
                x={x}
                y={Y0}
                width={w}
                height={BH}
                fill={fill}
                fillOpacity={c === 0 ? 0 : c === 1 ? 0.45 : 0.6}
                stroke={n > 60 ? 'none' : INK}
                strokeWidth={0.8}
              />
            );
          })}
          <rect x={X(0)} y={Y0} width={X(1) - X(0)} height={BH} fill="none" stroke={INK} strokeWidth={1} />
          {l.map((v, i) => (
            <circle key={`c${i}`} cx={X(v)} cy={Y0 + BH / 2} r={4.2} fill={toneVar(1)} />
          ))}
          <SvgMath x={PL - 8} y={Y0 + BH / 2} anchor="end" math="\text{1 hora}" fontSize={12} space={PL - 6} />
          {[0, 15, 30, 45, 60].map((m) => (
            <SvgMath key={`m${m}`} x={X(m / 60)} y={Y0 + BH + 14} math={`${m}`} fontSize={11} space={40} />
          ))}
          <SvgMath x={(X(0) + X(1)) / 2} y={Y0 + BH + 32} math="\text{minutos da hora}" fontSize={11} space={200} />
          <SvgMath
            x={(X(0) + X(1)) / 2}
            y={Y0 - 20}
            math={
              60 / n >= 1
                ? `${numTex(n)} \\text{ pedaços de } ${numTex(60 / n, 2)} \\text{ min}`
                : `${numTex(n)} \\text{ pedaços de } ${numTex(3600 / n, 2)} \\text{ s}`
            }
            fontSize={12}
            space={300}
          />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: toneVar(1)}}>●</span> chamada &nbsp; <span style={{color: toneVar(2)}}>▮</span> pedaço com uma chamada &nbsp;{' '}
          <span style={{color: toneVar(3)}}>▮</span> pedaço com duas ou mais
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p>
          Nesta hora: {l.length} chamadas e {comChamada} pedaços com chamada
          {comDuas > 0 ? ` (${comDuas} com duas ou mais)` : ''}.
        </p>
        <p style={{color: toneVar(2)}}>
          Chance de chamada em cada pedaço:{' '}
          <Formula math={`\\tfrac{${numTex(taxa)}}{${n}} ${igualOuAprox(pN, 4)} ${numTex(pN, 4)}`} />
        </p>
        <p>
          Nenhuma chamada no modelo de {n} pedaços:{' '}
          <Formula math={`\\left(1 - \\tfrac{${numTex(taxa)}}{${n}}\\right)^{${n}} ${igualOuAprox(p0, 4)} ${numTex(p0, 4, true)}`} />
          ; o limite é <Formula math={`e^{-${numTex(taxa)}} \\approx ${numTex(e0, 4, true)}`} />.
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Pedaços: <strong>{n}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={opcoesN.length - 1}
            step={1}
            value={iN}
            onChange={(e) => setIN(Number(e.target.value))}
            aria-label="Número de pedaços"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSemente((s) => s + 1)}>
          Sortear outra hora
        </button>
      </div>
    </div>
  );
}
