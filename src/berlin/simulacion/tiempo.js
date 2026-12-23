// El calendario: los meses se cuentan desde julio de 1945.
export const cuando = (a, m = 1, d = 1) => (a - 1945) * 12 + m - 7 + (d - 1) / 30;
export const fecha = (mes) => { const t = Math.floor(mes + 1e-6) + 6; return { a: 1945 + Math.floor(t / 12), m: (t % 12) + 1, d: Math.min(30, Math.floor((mes + 1e-6 - Math.floor(mes + 1e-6)) * 30) + 1) }; };
