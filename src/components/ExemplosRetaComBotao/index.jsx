import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {HORAS, KWH, prever, tnum, pnum} from './aquecedor';

// O modelo da lição 1.2: a família de retas pela origem, y_chapeu = w x.
//
// Em cinza, alguns membros da família (w = 0,5; 1; 1,5; 2; 2,5), todos saindo
// da origem. O deslizante é o botão que escolhe um membro: a reta laranja, com
// as previsões para 1 a 5 horas (bolinhas vazias). Os pontos azuis são os usos
// medidos, que o deslizante não move. O painel lista as cinco previsões.

const FAMILIA = [0.5, 1, 1.5, 2, 2.5];

export default function ExemplosRetaComBotao({initial = 1.2, caption}) {
  const [w, setW] = useState(initial);
  const previsoes = HORAS.map((x) => prever(w, x));

  const lines = [
    ...FAMILIA.map((m) => ({m, n: 0, muted: true, dashed: true})),
    {m: w, n: 0, tone: 2},
  ];
  const points = [
    ...HORAS.map((x, i) => ({at: [x, KWH[i]], tone: 1, label: String(i + 1), dx: -12, dy: -6, fontSize: 12})),
    ...HORAS.filter((x) => prever(w, x) <= 9).map((x) => ({at: [x, prever(w, x)], tone: 2, open: true, r: 4.5})),
  ];
  // rótulo da reta: perto da borda direita ou do topo, onde ela sai da janela
  const xr = Math.min(6.3, 8.6 / w);
  const labels = [{at: [xr, w * xr], math: `\\hat{y} = ${tnum(w)}\\,x`, tone: 2, dx: -8, dy: -14, anchor: 'end'}];

  return (
    <div className={shared.wrapper} data-explorer="exemplos-reta-com-botao">
      <CartesianPlane
        xMin={0}
        xMax={6.5}
        yMin={0}
        yMax={9}
        xUnit={62}
        yUnit={30}
        xStep={1}
        yStep={1}
        lines={lines}
        points={points}
        labels={labels}
        axisLabels={['\\text{h}', '\\text{kWh}']}
        caption={
          caption ??
          'Em cinza tracejado, cinco retas da família, todas saindo da origem. O deslizante escolhe uma delas (laranja); as bolinhas vazias são as previsões dessa reta para 1, 2, 3, 4 e 5 horas. Os pontos azuis são os consumos medidos: mudar w não os move.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`\\hat{y} = w\\,x = ${tnum(w)} \\times x`} />
        </p>
        <table>
          <thead>
            <tr>
              <th>horas (x)</th>
              {HORAS.map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>previsão (ŷ)</td>
              {previsoes.map((p, i) => (
                <td key={HORAS[i]}>{pnum(p)}</td>
              ))}
            </tr>
          </tbody>
        </table>
        <p>
          Com w = {pnum(w)}, a reta sobe {pnum(w)} kWh a cada hora: o modelo supõe um aquecedor que puxa sempre{' '}
          {pnum(w)} kW.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Parâmetro: <strong>w = {pnum(w)}</strong> (kW)
          </span>
          <input
            type="range"
            min={0}
            max={2.5}
            step={0.05}
            value={w}
            onChange={(e) => setW(Number(e.target.value))}
            aria-label="Parâmetro w do modelo, em kW"
          />
        </label>
      </div>
    </div>
  );
}
