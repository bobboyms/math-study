import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador da área entre curvas para a lição 9.27:
// - mode="profit": receita marginal r(x) = 60 - 2x e custo marginal c(x) = 12 + x,
//   mostrando o lucro acumulado até x = 16 e o prejuízo marginal após o cruzamento;
// - mode="strips": faixas verticais de altura f(x) - g(x) entre y = x + 2 e y = x^2;
// - mode="shift": deslocamento vertical conjunto f(x) + k e g(x) + k preservando a área.

const tnum = (v, d = 2) => {
  const rounded = Number(v.toFixed(d));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', '{,}');
};

const pnum = (v, d = 2) => {
  const rounded = Number(v.toFixed(d));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', ',');
};

const bandPolygon = (a, b, topFn, botFn, steps = 40) => {
  if (b <= a + 1e-6) return null;
  const topPts = Array.from({length: steps + 1}, (_, i) => {
    const x = a + ((b - a) * i) / steps;
    return [x, topFn(x)];
  });
  const botPts = Array.from({length: steps + 1}, (_, i) => {
    const x = b - ((b - a) * i) / steps;
    return [x, botFn(x)];
  });
  return [...topPts, ...botPts];
};

export default function BetweenCurvesExplorer({
  mode = 'profit',
  initialQ = 16,
  caption,
}) {
  const [q, setQ] = useState(initialQ);
  const [x0, setX0] = useState(0.5);
  const [nStrips, setNStrips] = useState(6);
  const [shift, setShift] = useState(0);
  const [shiftFrom, setShiftFrom] = useState(0);

  const duration = 2.0;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const prog = stage(t, 0, duration);

  if (mode === 'profit') {
    const curQ = playing ? q * prog : q;
    const r = (x) => 60 - 2 * x;
    const c = (x) => 12 + x;
    const gainEnd = Math.min(curQ, 16);
    const polygons = [];
    const gainPts = bandPolygon(0, gainEnd, r, c, 24);
    if (gainPts) polygons.push({points: gainPts, tone: 1});
    if (curQ > 16) {
      const lossPts = bandPolygon(16, curQ, c, r, 16);
      if (lossPts) polygons.push({points: lossPts, tone: 2});
    }

    const sampleX = Math.max(0.5, Math.min(21.5, curQ > 0.6 ? curQ - 0.5 : 0.5));
    const segments = curQ >= 0.5
      ? [{from: [sampleX, c(sampleX)], to: [sampleX, r(sampleX)], tone: curQ <= 16 ? 1 : 2}]
      : [];

    const netProfit = 48 * curQ - 1.5 * curQ * curQ;
    const gainPart = 48 * gainEnd - 1.5 * gainEnd * gainEnd;
    const lossMag = curQ > 16 ? gainPart - netProfit : 0;
    const totalArea = gainPart + lossMag;

    const defaultCaption =
      'Receita marginal r(x) = 60 - 2x (azul) e custo marginal c(x) = 12 + x (verde). Até x = 16 cada camiseta soma lucro; depois de 16 o custo supera a receita e a região laranja desconta do caixa.';

    return (
      <div className={shared.wrapper} data-explorer="between-curves-profit">
        <CartesianPlane
          xMin={-1}
          xMax={22}
          yMin={-6}
          yMax={66}
          xUnit={18}
          yUnit={4.2}
          xStep={2}
          xLabelEvery={2}
          yStep={10}
          polygons={polygons}
          segments={segments}
          functions={[
            {f: r, domain: [0, 22], tone: 1},
            {f: c, domain: [0, 22], tone: 3},
          ]}
          points={[
            // No vão branco abaixo do cruzamento, entre as duas retas.
            {at: [16, 28], label: '(16,\\ 28)', tone: 2, dx: 0, dy: 29},
          ]}
          labels={[
            {at: [8.5, 53], math: 'r(x) = 60 - 2x', tone: 1},
            {at: [4.5, 13], math: 'c(x) = 12 + x', tone: 3, dx: 38, dy: 14},
          ]}
          axisLabels={['x', '\\text{reais/unid.}']}
          caption={caption ?? defaultCaption}
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`r(${tnum(curQ, 0)}) = ${tnum(r(curQ), 0)}, \\quad c(${tnum(curQ, 0)}) = ${tnum(c(curQ), 0)}, \\quad r - c = ${tnum(r(curQ) - c(curQ), 0)}`}
            />
          </p>
          <p className={shared.formula}>
            <Formula
              math={`\\int_0^{${tnum(curQ, 0)}} \\big[(60 - 2x) - (12 + x)\\big]\\,dx = ${tnum(netProfit, 1)}`}
            />
          </p>
          <p>
            {curQ <= 16
              ? `Até ${pnum(curQ, 0)} camisetas, r(x) fica acima de c(x): o lucro acumulado é R$ ${pnum(netProfit, 1)} e coincide com a área pintada.`
              : `Passou do cruzamento: R$ ${pnum(gainPart, 0)} ganhos até a 16ª menos R$ ${pnum(lossMag, 1)} perdidos depois deixam R$ ${pnum(netProfit, 1)} de lucro líquido (enquanto a área somada entre as curvas vale ${pnum(totalArea, 1)}).`}
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Produção escolhida: <strong>{q} camisetas</strong>
            </span>
            <input
              type="range"
              min={0}
              max={22}
              step={1}
              value={q}
              disabled={playing}
              onChange={(e) => setQ(Number(e.target.value))}
              aria-label="Quantidade produzida de camisetas"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          {[10, 16, 20].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={playing}
              aria-pressed={q === preset}
              onClick={() => setQ(preset)}
            >
              {preset === 16 ? '16 camisetas (ótimo)' : `${preset} camisetas`}
            </button>
          ))}
          <button type="button" disabled={playing || q === 0} onClick={play}>
            Animar faixas até {q}
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'strips') {
    const f = (x) => x + 2;
    const g = (x) => x * x;
    const activeN = playing ? Math.max(3, Math.round(3 + 33 * prog)) : nStrips;
    const dx = 3 / activeN;
    const polygons = [];
    let riemann = 0;
    for (let i = 0; i < activeN; i += 1) {
      const xl = -1 + i * dx;
      const xr = xl + dx;
      const xm = 0.5 * (xl + xr);
      const top = f(xm);
      const bot = g(xm);
      riemann += (top - bot) * dx;
      polygons.push({
        points: [[xl, bot], [xr, bot], [xr, top], [xl, top]],
        tone: 1,
      });
    }

    const h0 = f(x0) - g(x0);
    const defaultCaption =
      'Região fechada entre f(x) = x + 2 e g(x) = x² em [-1, 2]. Cada retângulo apoia a base na parábola e o topo na reta; o segmento laranja mostra a altura f(x₀) - g(x₀) na abscissa escolhida.';

    return (
      <div className={shared.wrapper} data-explorer="between-curves-strips">
        <CartesianPlane
          xMin={-1.8}
          xMax={2.8}
          yMin={-0.6}
          yMax={4.8}
          xUnit={80}
          yUnit={48}
          polygons={polygons}
          segments={[{from: [x0, g(x0)], to: [x0, f(x0)], tone: 2}]}
          functions={[
            {f, domain: [-1.6, 2.6], tone: 1},
            {f: g, domain: [-1.6, 2.2], tone: 3},
          ]}
          points={[
            // Cada um no vão livre junto do cruzamento: à esquerda, entre a
            // parábola e a reta; à direita, abaixo da reta.
            {at: [-1, 1], label: '(-1,\\ 1)', tone: 1, dx: -51, dy: -7},
            {at: [2, 4], label: '(2,\\ 4)', tone: 1, dx: 36, dy: 22},
            {at: [x0, f(x0)], tone: 2, r: 4},
            {at: [x0, g(x0)], tone: 2, r: 4},
          ]}
          labels={[
            {at: [-0.8, 2.75], math: 'f(x) = x + 2', tone: 1},
            {at: [2.0, 1.4], math: 'g(x) = x^2', tone: 3},
          ]}
          axisLabels={['x', 'y']}
          caption={caption ?? defaultCaption}
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`\\text{altura em } x_0 = ${tnum(x0)}: \\quad f(${tnum(x0)}) - g(${tnum(x0)}) = ${tnum(f(x0))} - ${tnum(g(x0))} = ${tnum(h0)}`}
            />
          </p>
          <p className={shared.formula}>
            <Formula
              math={`S_{${activeN}} = ${tnum(riemann, 3)} \\quad \\longrightarrow \\quad \\int_{-1}^{2} \\big[(x + 2) - x^2\\big]\\,dx = \\frac{9}{2} = 4{,}5`}
            />
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Posição da faixa destacada: <strong>x₀ = {pnum(x0)}</strong>
            </span>
            <input
              type="range"
              min={-1}
              max={2}
              step={0.25}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
              aria-label="Posição x0 da faixa vertical"
            />
          </label>
          <label className={shared.control}>
            <span>
              Quantidade de faixas: <strong>n = {activeN}</strong>
            </span>
            <input
              type="range"
              min={3}
              max={36}
              step={3}
              value={nStrips}
              disabled={playing}
              onChange={(e) => setNStrips(Number(e.target.value))}
              aria-label="Quantidade n de faixas verticais"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          <button type="button" disabled={playing} onClick={play}>
            Animar refinamento das faixas
          </button>
        </div>
      </div>
    );
  }

  // mode === 'shift'
  const curK = playing ? shiftFrom + (-5 - shiftFrom) * prog : shift;
  const fk = (x) => x + 2 + curK;
  const gk = (x) => x * x + curK;
  const poly = bandPolygon(-1, 2, fk, gk, 48);
  const sample = 1;
  const topVal = fk(sample);
  const botVal = gk(sample);
  const altY = botVal - 10 / 24;
  const altLabelY = altY + 0.44 > -1.05 && altY - 0.44 < 0.12 ? -1.6 : altY;
  const kTerm = curK === 0 ? '' : curK > 0 ? ` + ${tnum(curK, 1)}` : ` - ${tnum(Math.abs(curK), 1)}`;

  const runDrop = () => {
    setShiftFrom(shift);
    setShift(-5);
    play();
  };

  const defaultCaption =
    'As mesmas curvas deslocadas verticalmente por k unidades. Mesmo quando toda a região fica abaixo do eixo horizontal, a subtração cancela o deslocamento k e mantém a área igual a 4,5.';

  return (
    <div className={shared.wrapper} data-explorer="between-curves-shift">
      <CartesianPlane
        xMin={-1.8}
        xMax={2.8}
        yMin={-6.5}
        yMax={6.5}
        xUnit={80}
        yUnit={24}
        yStep={2}
        polygons={poly ? [{points: poly, tone: 1}] : []}
        segments={[{from: [sample, botVal], to: [sample, topVal], tone: 2}]}
        functions={[
          {f: fk, domain: [-1.6, 2.5], tone: 1},
          {f: gk, domain: [-1.6, 2.2], tone: 3},
        ]}
        points={[
          {at: [-1, 1 + curK], tone: 1, r: 4},
          {at: [2, 4 + curK], tone: 1, r: 4},
          {at: [sample, topVal], tone: 2, r: 4},
          {at: [sample, botVal], tone: 2, r: 4},
        ]}
        labels={[
          // À direita, logo abaixo do ponto de baixo; quando isso cairia nos
          // números do eixo x (k entre −2 e 0), desce para baixo deles.
          {at: [sample, altLabelY], math: '\\text{altura} = 2', tone: 2, dx: 48},
        ]}
        axisLabels={['x', 'y']}
        caption={caption ?? defaultCaption}
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`\\text{em } x = 1: \\quad (${tnum(topVal, 1)}) - (${tnum(botVal, 1)}) = 2 \\quad \\text{(deslocamento } k = ${tnum(curK, 1)}\\text{ cancelado)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\int_{-1}^{2} \\big[(x + 2${kTerm}) - (x^2${kTerm})\\big]\\,dx = \\int_{-1}^{2} (x + 2 - x^2)\\,dx = \\frac{9}{2} = 4{,}5`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Deslocamento vertical das duas curvas: <strong>k = {pnum(curK, 1)}</strong>
          </span>
          <input
            type="range"
            min={-6}
            max={2}
            step={0.5}
            value={shift}
            disabled={playing}
            onChange={(e) => setShift(Number(e.target.value))}
            aria-label="Deslocamento vertical k das duas curvas"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {[
          {val: 0, label: 'Original (k = 0)'},
          {val: -2, label: 'Cortando o eixo (k = -2)'},
          {val: -5, label: 'Abaixo do eixo (k = -5)'},
        ].map((p) => (
          <button
            key={p.val}
            type="button"
            disabled={playing}
            aria-pressed={Math.abs(shift - p.val) < 1e-6}
            onClick={() => setShift(p.val)}
          >
            {p.label}
          </button>
        ))}
        <button type="button" disabled={playing} onClick={runDrop}>
          Animar descida para k = -5
        </button>
      </div>
    </div>
  );
}
