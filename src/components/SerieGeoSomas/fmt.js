// Números das figuras da lição 9.53 (progressões e série geométrica).

// Número em LaTeX, com vírgula decimal e sem zeros sobrando: 387.5 → '387{,}5'.
// Inteiros com mais de quatro algarismos ganham o espaço fino dos milhares.
export function texNum(value, digits = 3) {
  let x = Number(Number(value).toFixed(digits));
  if (Object.is(x, -0)) x = 0;
  const neg = x < 0;
  let [int, dec] = Math.abs(x).toString().split('.');
  if (int.length > 4) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return (neg ? '-' : '') + int + (dec ? `{,}${dec}` : '');
}

// Valor em reais para texto comum: 1892.93 → 'R$ 1.892,93'.
export function reais(value) {
  const [int, dec] = Math.abs(value).toFixed(2).split('.');
  return `R$ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

// Número para texto comum: 0.7071 → '0,7071'.
export function txtNum(value, digits = 3) {
  return texNum(value, digits).replace('{,}', ',').replace('\\,', ' ').replace('-', '−');
}
