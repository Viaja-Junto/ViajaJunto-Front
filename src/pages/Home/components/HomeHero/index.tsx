import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';

function HomeHero() {
  return (
    <m.section
      aria-labelledby="home-title"
      className="max-w-[44rem]"
      variants={staggerList}
      initial="hidden"
      animate="visible"
    >
      <m.h1 id="home-title" className="m-0 type-headline-lg sm:type-display" variants={fadeRise}>
        Para onde o grupo vai agora?
      </m.h1>
      <m.p className="mt-md mb-0 text-on-surface-muted type-body-lg" variants={fadeRise}>
        Os destinos e pontos turísticos mais bem avaliados por quem já viajou. Escolha o próximo
        lugar e monte o roteiro junto com a turma.
      </m.p>
    </m.section>
  );
}

export default HomeHero;
