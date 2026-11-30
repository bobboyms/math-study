// Dados e contas do aquecedor da lição 1.2 da trilha de deep learning
// (Aprender com exemplos).
//
// Uma tomada inteligente mediu cinco usos de um aquecedor: horas de uso (x) e
// consumo em kWh (y). O modelo é y_chapeu = w x, uma reta pela origem. Conferido
// com Python (planos/deep-learning-modulo-1.md, seção 5):
//
//   soma x² = 55, soma x y = 82,5, soma y² = 123,86
//   L(w) = (1/5) soma (y - w x)² = 11 w² - 33 w + 24,772
//   L'(w) = 22 w - 33, zero em w = 1,5, com L(1,5) = 0,022
//
// Os componentes Exemplos* importam daqui para que todas as figuras usem os
// mesmos números. Nenhum número das figuras é escrito à mão: sai destas
// funções.

export {tnum, pnum} from '../FitLineExplorer/apartamentos';

export const HORAS = [1, 2, 3, 4, 5];
export const KWH = [1.7, 2.8, 4.6, 6.1, 7.4];
export const W_MELHOR = 1.5;

export const prever = (w, x) => w * x;
export const erros = (w, xs = HORAS, ys = KWH) => xs.map((x, i) => ys[i] - w * x);
export const perdas = (w, xs = HORAS, ys = KWH) => erros(w, xs, ys).map((e) => e * e);
export const risco = (w, xs = HORAS, ys = KWH) =>
  perdas(w, xs, ys).reduce((s, p) => s + p, 0) / xs.length;
export const derivadaRisco = (w, xs = HORAS, ys = KWH) =>
  (2 * xs.reduce((s, x, i) => s + x * (w * x - ys[i]), 0)) / xs.length;
export const somaXY = (xs = HORAS, ys = KWH) => xs.reduce((s, x, i) => s + x * ys[i], 0);
export const somaXX = (xs = HORAS) => xs.reduce((s, x) => s + x * x, 0);
export const treinar = (xs = HORAS, ys = KWH) => somaXY(xs, ys) / somaXX(xs);

// Curva amostrada como uma lista de segmentos, para desenhar com `muted` no
// CartesianPlane (as `functions` dele não têm o tom cinza das linhas-guia).
// Os segmentos do CartesianPlane não são recortados pela caixa do gráfico, por
// isso só entram os pedaços com as duas pontas dentro de [yMin, yMax].
export function curvaEmSegmentos(f, a, b, {passos = 80, yMin = -Infinity, yMax = Infinity, ...extra} = {}) {
  const out = [];
  for (let k = 0; k < passos; k += 1) {
    const u = a + ((b - a) * k) / passos;
    const v = a + ((b - a) * (k + 1)) / passos;
    const fu = f(u);
    const fv = f(v);
    if (fu >= yMin && fu <= yMax && fv >= yMin && fv <= yMax) {
      out.push({from: [u, fu], to: [v, fv], ...extra});
    }
  }
  return out;
}
