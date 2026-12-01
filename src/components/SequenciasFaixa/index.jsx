import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Lição 9.52: a definição de limite de sequência com ε e N.
//
// Os pontos (n, a_n), a faixa de raio ε em volta do candidato L (tom 1) e a
// reta vertical tracejada no menor N a partir do qual todos os termos ficam
// dentro da faixa (tom 3). Termo dentro da faixa: verde (tom 3); fora:
// laranja (tom 2). O aluno escolhe a sequência nos botões e o ε no
// deslizante; o painel mostra N, o termo a_N e a distância dele até L.
//
// Sequências:
// - 'dose': a_1 = 200, a_{n+1} = a_n / 2 + 200, L = 400 (o remédio da lição);
// - 'alternada': a_n = 1 + (−1)^n / n, L = 1 (chega dos dois lados);
// - 'oscila': a_n = (−1)^n com o candidato L = 1 (nenhum N serve).
//
// Em todas, a distância |a_n − L| dos termos que contam é decrescente (na
// 'oscila', é 0 nos pares e 2 nos ímpares), então o N calculado olhando os
// termos até HORIZONTE é o mesmo que olhando a sequência inteira.

const HORIZONTE = 200;

const SEQ = {
  dose: {
    nome: 'remédio',
    tex: 'a_1 = 200,\\quad a_{n+1} = \\tfrac{1}{2}\\,a_n + 200',
    L: 400,
    termos: () => {
      const a = [null, 200];
      for (let n = 2; n <= HORIZONTE; n += 1) a.push(a[n - 1] / 2 + 200);
      return a;
    },
    mostrar: 13,
    janela: {xMax: 14, yMin: 150, yMax: 480, xUnit: 34, yUnit: 0.85, yStep: 50},
    eps: {min: 1, max: 120, step: 1, inicial: 30},
    digitos: 4,
  },
  alternada: {
    nome: 'alternada',
    tex: 'a_n = 1 + \\frac{(-1)^n}{n}',
    L: 1,
    termos: () => {
      const a = [null];
      for (let n = 1; n <= HORIZONTE; n += 1) a.push(1 + (-1) ** n / n);
      return a;
    },
    mostrar: 30,
    janela: {xMax: 31, yMin: -0.2, yMax: 1.7, xUnit: 15.5, yUnit: 150, yStep: 0.5},
    eps: {min: 0.02, max: 0.6, step: 0.01, inicial: 0.2},
    digitos: 4,
  },
  oscila: {
    nome: 'oscila',
    tex: 'a_n = (-1)^n',
    L: 1,
    termos: () => {
      const a = [null];
      for (let n = 1; n <= HORIZONTE; n += 1) a.push((-1) ** n);
      return a;
    },
    mostrar: 16,
    janela: {xMax: 17, yMin: -1.6, yMax: 1.6, xUnit: 28, yUnit: 90, yStep: 0.5},
    eps: {min: 0.1, max: 1.5, step: 0.05, inicial: 0.5},
    digitos: 2,
  },
};

const ORDEM = ['dose', 'alternada', 'oscila'];

const dentro = (v, L, eps) => Math.abs(v - L) < eps - 1e-12;

function menorN(a, L, eps) {
  // O N precisa valer para pelo menos 100 termos seguintes: sem essa folga,
  // a 'oscila' acharia N = 200, o último termo calculado.
  for (let N = 1; N <= HORIZONTE - 100; N += 1) {
    let ok = true;
    for (let n = N; n <= HORIZONTE; n += 1) {
      if (!dentro(a[n], L, eps)) {
        ok = false;
        break;
      }
    }
    if (ok) return N;
  }
  return null;
}

export default function SequenciasFaixa({inicial = 'dose', epsInicial, caption}) {
  const [chave, setChave] = useState(inicial);
  const s = SEQ[chave];
  const [epsPorSeq, setEpsPorSeq] = useState(() => {
    const e = {};
    ORDEM.forEach((k) => {
      e[k] = SEQ[k].eps.inicial;
    });
    if (epsInicial !== undefined) e[inicial] = epsInicial;
    return e;
  });
  const eps = epsPorSeq[chave];
  const a = s.termos();
  const L = s.L;
  const N = menorN(a, L, eps);
  const j = s.janela;

  const points = [];
  for (let n = 1; n <= s.mostrar; n += 1) {
    points.push({at: [n, a[n]], tone: dentro(a[n], L, eps) ? 3 : 2, r: 4.5});
  }

  const polygons = [
    {
      points: [
        [0, L - eps],
        [j.xMax, L - eps],
        [j.xMax, L + eps],
        [0, L + eps],
      ],
      tone: 1,
    },
  ];
  const lines = [{m: 0, n: L, tone: 1, dashed: true}];
  const labels = [
    {at: [j.xMax - 0.3, L], math: `L = ${mathNumber(L, 2)}`, tone: 1, anchor: 'end', dy: 0, fontSize: 13},
  ];
  if (N !== null && N <= s.mostrar) {
    lines.push({x: N, tone: 3, dashed: true});
    labels.push({at: [N, j.yMax], math: `N = ${N}`, tone: 3, dy: 12, dx: 4, anchor: 'start', fontSize: 13});
  }

  const mudarEps = (valor) => setEpsPorSeq((e) => ({...e, [chave]: valor}));

  let painel;
  if (N === null) {
    painel = (
      <p className={shared.hint}>
        Os termos de ordem par valem 1 e ficam dentro de qualquer faixa em volta de 1. Os de ordem
        ímpar valem −1, a uma distância 2 do candidato. Com ε menor que 2, eles ficam de fora por
        mais longe que se vá: nenhum N serve, e 1 não é o limite. Com o candidato −1 acontece o
        mesmo, trocando o papel dos pares e dos ímpares.
      </p>
    );
  } else {
    const dist = Math.abs(a[N] - L);
    const antes = N > 1 ? Math.abs(a[N - 1] - L) : null;
    painel = (
      <>
        <div className={shared.formula}>
          <Formula
            math={`N = ${N}:\\quad a_{${N}} = ${mathNumber(a[N], s.digitos)},\\quad \\lvert a_{${N}} - L \\rvert = ${mathNumber(dist, s.digitos)} < ${mathNumber(eps, 2)}`}
          />
        </div>
        <p className={shared.hint}>
          {antes === null
            ? 'Todos os termos, desde o primeiro, ficam dentro da faixa.'
            : `O termo anterior, de ordem ${N - 1}, está a ${String(Number(antes.toFixed(s.digitos))).replace('.', ',')} do limite: ainda fora. De N = ${N} em diante, nenhum termo sai da faixa.`}
          {N > s.mostrar ? ` Esse N passa do último termo desenhado (n = ${s.mostrar}), por isso a reta vertical não aparece.` : ''}
        </p>
      </>
    );
  }

  return (
    <div className={shared.wrapper} data-explorer="sequencias-faixa">
      <div className={shared.buttons}>
        {ORDEM.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === chave}
            style={k === chave ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600} : undefined}
            onClick={() => setChave(k)}
          >
            {SEQ[k].nome}
          </button>
        ))}
      </div>
      <div className={shared.formula}>
        <Formula math={s.tex} />
      </div>
      <CartesianPlane
        xMin={0}
        xMax={j.xMax}
        yMin={j.yMin}
        yMax={j.yMax}
        xUnit={j.xUnit}
        yUnit={j.yUnit}
        xStep={1}
        yStep={j.yStep}
        xLabelEvery={s.mostrar > 20 ? 5 : s.mostrar > 12 ? 2 : 1}
        axisLabels={['n', 'a_n']}
        polygons={polygons}
        lines={lines}
        points={points}
        labels={labels}
      />
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Raio da faixa: <Formula math={`\\varepsilon = ${mathNumber(eps, 2)}`} />
          </span>
          <input
            type="range"
            min={s.eps.min}
            max={s.eps.max}
            step={s.eps.step}
            value={eps}
            onChange={(e) => mudarEps(Number(e.target.value))}
          />
        </label>
      </div>
      <div className={shared.readout}>{painel}</div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
