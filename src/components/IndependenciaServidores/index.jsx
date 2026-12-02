import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Motivador da 12.4 Independência: dois servidores, cada um fora do ar em 10
// das 1 000 horas (1%). A linha do tempo está quebrada em 10 linhas de 100
// horas; em cada linha, a faixa de cima é o servidor 1 e a de baixo, o
// servidor 2. Dois cenários com os mesmos 1% de cada servidor:
//
// - energias separadas: as quedas caem em horas diferentes, e as duas faixas
//   nunca ficam fora juntas neste trecho;
// - mesma energia: três quedas de energia (8 horas) derrubam os dois juntos.
//
// As horas em que os dois estão fora saem no tom 2, nas duas faixas. Os dados
// são fixos (não sorteados), escolhidos para dar 10 horas a cada servidor.

const tone = (k) => `var(--mv-tone-${k})`;
const NO_AR = 'var(--ifm-color-emphasis-200)';

const W = 560;
const X0 = 62;
const LARG = 480;
const PX = LARG / 100;
const Y0 = 14;
const LINHA = 30;
const FAIXA = 9;
const VAO = 2;

const horas = (intervalos) => {
  const s = new Set();
  intervalos.forEach(([a, b]) => {
    for (let h = a; h < b; h += 1) s.add(h);
  });
  return s;
};

const S1 = [[112, 115], [430, 433], [540, 542], [781, 783]];
const CENARIOS = [
  {botao: 'Energias separadas', s1: S1, s2: [[254, 258], [606, 609], [903, 906]]},
  {botao: 'Mesma energia', s1: S1, s2: [[112, 115], [430, 433], [606, 608], [781, 783]]},
];

const milTex = '1\\,000';

export default function IndependenciaServidores({inicial = 0, explorer = 'independencia-servidores', caption}) {
  const [qual, setQual] = useState(inicial);
  const c = CENARIOS[qual];
  const h1 = horas(c.s1);
  const h2 = horas(c.s2);
  const juntos = [...h1].filter((h) => h2.has(h)).length;
  const H = Y0 + 10 * LINHA + 4;

  const faixa = (lin, y, mine, other, tomSo) => {
    const rects = [];
    for (let h = lin * 100; h < lin * 100 + 100; h += 1) {
      if (!mine.has(h)) continue;
      const dois = other.has(h);
      rects.push(
        <rect
          key={`${y}-${h}`}
          x={X0 + (h - lin * 100) * PX - 0.2}
          y={y}
          width={PX + 0.4}
          height={FAIXA}
          fill={dois ? tone(2) : tone(tomSo)}
        />,
      );
    }
    return rects;
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Linha do tempo de 1 000 horas, em 10 linhas de 100 horas, com as horas em que cada servidor esteve fora do ar."
        >
          {Array.from({length: 10}, (_, lin) => {
            const y = Y0 + lin * LINHA;
            return (
              <g key={lin}>
                <SvgMath x={X0 - 8} y={y + FAIXA + VAO / 2} anchor="end" math={`${lin * 100}\\text{ h}`} fontSize={12} space={X0 - 8} />
                <rect x={X0} y={y} width={LARG} height={FAIXA} fill={NO_AR} />
                <rect x={X0} y={y + FAIXA + VAO} width={LARG} height={FAIXA} fill={NO_AR} />
                {faixa(lin, y, h1, h2, 1)}
                {faixa(lin, y + FAIXA + VAO, h2, h1, 3)}
              </g>
            );
          })}
        </svg>
        <ul className={shared.legend} style={{listStyle: 'none', padding: 0, margin: '0.6rem 0 0', display: 'grid', gap: '0.2rem'}}>
          <li>
            <span style={{color: tone(1)}}>■</span> só o servidor 1 fora (faixa de cima de cada linha)
          </li>
          <li>
            <span style={{color: tone(3)}}>■</span> só o servidor 2 fora (faixa de baixo)
          </li>
          <li>
            <span style={{color: tone(2)}}>■</span> os dois fora ao mesmo tempo
          </li>
          <li>
            <span style={{color: 'var(--ifm-color-emphasis-400)'}}>■</span> no ar
          </li>
        </ul>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`P(S_1) = \\frac{${h1.size}}{${milTex}} = 0{,}01,\\quad P(S_2) = \\frac{${h2.size}}{${milTex}} = 0{,}01`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{os dois fora: } ${juntos} \\text{ h},\\quad \\frac{${juntos}}{${milTex}} = ${String(juntos / 1000).replace('.', '{,}')}`} />
        </p>
        <p>
          Nas {h1.size} horas com o servidor 1 fora, o servidor 2 também estava fora em {juntos}.
        </p>
      </div>
      <div className={shared.buttons}>
        {CENARIOS.map((cc, i) => (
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
    </div>
  );
}
