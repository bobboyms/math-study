// Dados e contas da lição 1.3 (Descida do gradiente), usados por todas as
// figuras Descida*.
//
// Os cinco usos do aquecedor medidos pela tomada inteligente (plano do
// capítulo, seção 5). As figuras calculam tudo a partir destes arrays, com as
// mesmas fórmulas do código NumPy da lição:
//
//   perda(w)    = média de (w x_i - y_i)^2       = 11w^2 - 33w + 24,772
//   derivada(w) = média de 2 (w x_i - y_i) x_i   = 22w - 33
//
// Conferido com .venv/bin/python (NumPy 2.5.5): perda(1.5) = 0.022,
// derivada(0) = -33, e a tabela de eta do plano.

export const X = [1, 2, 3, 4, 5];
export const Y = [1.7, 2.8, 4.6, 6.1, 7.4];

export const FUNDO = 1.5;

export function perda(w) {
  let soma = 0;
  for (let i = 0; i < X.length; i += 1) {
    const erro = w * X[i] - Y[i];
    soma += erro * erro;
  }
  return soma / X.length;
}

export function derivada(w) {
  let soma = 0;
  for (let i = 0; i < X.length; i += 1) {
    soma += 2 * (w * X[i] - Y[i]) * X[i];
  }
  return soma / X.length;
}

// w_0, w_1, ..., w_passos. Com sinal = -1 (o erro de somar a derivada), o
// passo vai a favor da derivada e a descida vira subida.
export function caminho(eta, w0, passos, d = derivada, sinal = 1) {
  const ws = [w0];
  let w = w0;
  for (let k = 0; k < passos; k += 1) {
    w = w - sinal * eta * d(w);
    ws.push(w);
  }
  return ws;
}

// toFixed e depois corta os zeros do fim, sem passar por String(número): a
// conversão direta escreveria 0,00000052 como "5.2e-7".
function limpo(valor, casas) {
  let texto = valor.toFixed(casas);
  if (texto.includes('.')) texto = texto.replace(/0+$/, '').replace(/\.$/, '');
  if (/^-0$/.test(texto)) texto = '0';
  return texto;
}

// Número com vírgula decimal, sem zeros sobrando: 0.6600 -> "0,66". O sinal
// de menos sai tipográfico (−), e não como hífen.
export function num(valor, casas = 4) {
  return limpo(valor, casas).replace('.', ',').replace('-', '−');
}

// O mesmo, para dentro de LaTeX (vírgula sem espaço).
export function numTex(valor, casas = 4) {
  return limpo(valor, casas).replace('.', '{,}');
}

// Recorta o segmento de `a` a `b` pela janela [xMin, xMax] × [yMin, yMax]
// (Liang e Barsky). Devolve null se o segmento fica todo fora. O CartesianPlane
// não recorta `segments`, e uma tangente comprida sairia por cima do texto.
export function recortar(a, b, [xMin, xMax, yMin, yMax]) {
  let t0 = 0;
  let t1 = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const testes = [
    [-dx, a[0] - xMin],
    [dx, xMax - a[0]],
    [-dy, a[1] - yMin],
    [dy, yMax - a[1]],
  ];
  for (const [p, q] of testes) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
    }
  }
  if (t0 > t1) return null;
  return [
    [a[0] + t0 * dx, a[1] + t0 * dy],
    [a[0] + t1 * dx, a[1] + t1 * dy],
  ];
}

// Passo de malha "redondo" para uma janela de tamanho `faixa`.
export function passoMalha(faixa, linhas = 6) {
  const bruto = faixa / linhas;
  const base = 10 ** Math.floor(Math.log10(bruto));
  for (const m of [1, 2, 5, 10]) {
    if (m * base >= bruto) return m * base;
  }
  return 10 * base;
}
