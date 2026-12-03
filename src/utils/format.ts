const ratingFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 4.75 → "4,8" */
const formatRating = (rating: number) => ratingFormatter.format(rating);

/** 1 → "1 avaliação", 12 → "12 avaliações" */
const formatReviewCount = (count: number) =>
  `${count.toLocaleString('pt-BR')} ${count === 1 ? 'avaliação' : 'avaliações'}`;

/** Junta as partes que existem com vírgula, como pede o DS (nada de "·"). */
const joinMeta = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(', ');

export { formatRating, formatReviewCount, joinMeta };
