import type { Transition, Variants } from 'motion/react';

/**
 * Valores de movimento do DS, em segundos, para o Motion. Espelham os tokens de src/styles/tokens.css
 * (--vj-ease, --vj-duration-fast, --vj-duration): se o DS mudar, mude aqui também.
 */
const EASE = [0.22, 0.8, 0.24, 1] as const;
const DURATION_FAST = 0.14;
const DURATION = 0.24;

/** Atraso entre itens de uma lista. Curto de propósito: a lista "assenta", não desfila. */
const STAGGER = 0.04;

/** Deslocamento de entrada, em px. Pouco o bastante para parecer assentar, não voar. */
const RISE = 8;

const BASE_TRANSITION: Transition = { duration: DURATION, ease: EASE };

/** Entrada única de um bloco: aparece e sobe poucos pixels. */
const fadeRise: Variants = {
  hidden: { opacity: 0, y: RISE },
  visible: { opacity: 1, y: 0, transition: BASE_TRANSITION },
};

/** Container de lista: só escalona os filhos. */
const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER } },
};

export { BASE_TRANSITION, DURATION, DURATION_FAST, EASE, fadeRise, RISE, STAGGER, staggerList };
