import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise } from '@/animations/presets';
import Button from '@/components/Button';
import Container from '@/components/Container';
import { ROUTES } from '@/constants/routes';
import CreateTripDialog from '@/pages/Trips/components/CreateTripDialog';
import TripFilters from '@/pages/Trips/components/TripFilters';
import TripList from '@/pages/Trips/components/TripList';
import { useStatusFilter } from '@/pages/Trips/hooks/useStatusFilter';
import { pageTitle } from '@/utils/pageTitle';

function Trips() {
  const status = useStatusFilter();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  function handleCreated() {
    setCreating(false);
    // A viagem nova nasce "Planejando": volta para "Todas" para ela aparecer na lista.
    void navigate(ROUTES.trips);
  }

  return (
    <Container className="flex flex-col gap-lg pt-xl">
      <title>{pageTitle('Viagens')}</title>
      <header className="flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between">
        <m.h1
          variants={fadeRise}
          initial="hidden"
          animate="visible"
          className="m-0 type-headline-lg"
        >
          Suas viagens
        </m.h1>
        <Button onClick={() => setCreating(true)} className="self-start sm:self-auto">
          <Plus size={18} strokeWidth={1.75} aria-hidden />
          Nova viagem
        </Button>
      </header>
      <TripFilters status={status} />
      <TripList key={status ?? 'all'} status={status} onCreate={() => setCreating(true)} />
      <CreateTripDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={handleCreated}
      />
    </Container>
  );
}

export default Trips;
