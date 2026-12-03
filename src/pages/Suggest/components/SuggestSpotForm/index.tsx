import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import DestinationSearchField from '@/components/DestinationSearchField';
import FormAlert from '@/components/FormAlert';
import PhotoPicker from '@/components/PhotoPicker';
import SelectField from '@/components/SelectField';
import TextAreaField from '@/components/TextAreaField';
import TextField from '@/components/TextField';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { useSuggestSpotForm } from '@/pages/Suggest/hooks/useSuggestForms';
import { spotCategorySchema } from '@/services/touristSpots/schemas';

const CATEGORY_OPTIONS = [
  { value: '', label: 'Sem categoria' },
  ...spotCategorySchema.options.map((value) => ({ value, label: SPOT_CATEGORY_LABEL[value] })),
];

const FIELD = '[&_input]:bg-surface-raised [&_textarea]:bg-surface-raised';

/** Sugerir um ponto turístico, ligado a um destino publicado (opcional). */
function SuggestSpotForm() {
  const {
    form,
    destination,
    chooseDestination,
    photo,
    setPhoto,
    onSubmit,
    submitting,
    errorMessage,
  } = useSuggestSpotForm();
  const { errors } = form.formState;

  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-[36rem] flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Nome do ponto turístico"
        placeholder="Cascata do Caracol"
        error={errors.name?.message}
        className={FIELD}
        {...form.register('name')}
      />
      <div className="[&_input]:bg-surface-raised">
        <DestinationSearchField
          label="Fica em qual destino"
          hint="Opcional. Assim ele aparece na página do destino."
          value={destination}
          onChange={chooseDestination}
        />
      </div>
      <div className="grid gap-md sm:grid-cols-3">
        <TextField
          label="Cidade"
          error={errors.city?.message}
          className={FIELD}
          {...form.register('city')}
        />
        <TextField
          label="Estado"
          hint="Opcional"
          error={errors.state?.message}
          className={FIELD}
          {...form.register('state')}
        />
        <TextField
          label="País"
          error={errors.country?.message}
          className={FIELD}
          {...form.register('country')}
        />
      </div>
      <div className="grid gap-md sm:grid-cols-2">
        <Controller
          control={form.control}
          name="category"
          render={({ field }) => (
            <SelectField
              label="Categoria"
              options={CATEGORY_OPTIONS}
              placeholder="Sem categoria"
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <TextField
          label="Endereço"
          hint="Opcional"
          error={errors.address?.message}
          className={FIELD}
          {...form.register('address')}
        />
      </div>
      <TextAreaField
        label="Descrição"
        hint="Opcional. Dica de horário, preço ou como chegar."
        error={errors.description?.message}
        className={FIELD}
        {...form.register('description')}
      />
      <PhotoPicker label="Foto" value={photo} onChange={setPhoto} />
      <Button type="submit" loading={submitting} className="self-start">
        Enviar sugestão
      </Button>
    </form>
  );
}

export default SuggestSpotForm;
