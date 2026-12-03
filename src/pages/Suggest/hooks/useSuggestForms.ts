import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { useZodForm } from '@/hooks/useZodForm';
import type { Destination } from '@/services/destinations/types';
import { suggestDestinationSchema, suggestSpotSchema } from '@/services/submissions/schemas';
import { useSuggestPlace } from '@/services/submissions/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** Depois de sugerir, a pessoa vê a sugestão em "Minhas sugestões", com o status. */
function useAfterSuggest() {
  const navigate = useNavigate();
  return ({ photoFailed }: { photoFailed: boolean }) => {
    toast('Sugestão enviada para análise');
    void navigate(ROUTES.mySubmissions, { state: { photoFailed } });
  };
}

function useSuggestDestinationForm() {
  const form = useZodForm(suggestDestinationSchema, {
    defaultValues: { name: '', country: 'Brasil', category: '', description: '' },
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const suggest = useSuggestPlace();
  const done = useAfterSuggest();

  const onSubmit = form.handleSubmit((body) =>
    suggest.mutate({ kind: 'destinations', body, photo }, { onSuccess: done })
  );

  return {
    form,
    photo,
    setPhoto,
    onSubmit,
    submitting: suggest.isPending,
    errorMessage: suggest.isError ? getErrorMessage(suggest.error) : null,
  };
}

function useSuggestSpotForm() {
  const form = useZodForm(suggestSpotSchema, {
    defaultValues: {
      name: '',
      destinationId: '',
      city: '',
      state: '',
      country: 'Brasil',
      category: '',
      address: '',
      description: '',
    },
  });
  // O formulário guarda só o id; o campo de busca precisa do destino para mostrar o nome.
  const [destination, setDestination] = useState<Destination | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const suggest = useSuggestPlace();
  const done = useAfterSuggest();

  /** Escolher o destino já preenche a cidade e o país, se estiverem vazios. */
  function chooseDestination(next: Destination | null) {
    setDestination(next);
    form.setValue('destinationId', next?.id ?? '');

    if (next && !form.getValues('city')) {
      form.setValue('city', next.name);
      form.setValue('country', next.country);
    }
  }

  const onSubmit = form.handleSubmit((body) =>
    suggest.mutate({ kind: 'tourist-spots', body, photo }, { onSuccess: done })
  );

  return {
    form,
    destination,
    chooseDestination,
    photo,
    setPhoto,
    onSubmit,
    submitting: suggest.isPending,
    errorMessage: suggest.isError ? getErrorMessage(suggest.error) : null,
  };
}

export { useSuggestDestinationForm, useSuggestSpotForm };
