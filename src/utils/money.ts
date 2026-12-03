/** Dinheiro em pt-BR na moeda da viagem: "R$ 45,90", "US$ 12,00". */
function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(value);
}

/** Custo digitado ("45,90" ou "45.90") como número. Vazio vira `undefined`. */
function parseCost(input: string) {
  const text = input.trim();
  return text === '' ? undefined : Number(text.replace(',', '.'));
}

export { formatMoney, parseCost };
