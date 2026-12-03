import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import PhotoPicker from '@/components/PhotoPicker';
import SelectField from '@/components/SelectField';
import TextAreaField from '@/components/TextAreaField';
import TextField from '@/components/TextField';
import { DESTINATION_CATEGORY_LABEL } from '@/constants/categories';
import { useSuggestDestinationForm } from '@/pages/Suggest/hooks/useSuggestForms';
import { destinationCategorySchema } from '@/services/destinations/schemas';

const CATEGORY_OPTIONS = [
  { value: '', label: 'Sem categoria' },
  ...destinationCategorySchema.options.map((value) => ({
    value,
    label: DESTINATION_CATEGORY_LABEL[value],
  })),
];

const FIELD = '[&_input]:bg-surface-raised [&_textarea]:bg-surface-raised';

/** Sugerir um destino (cidade ou região). */
function SuggestDestinationForm() {
  const { form, photo, setPhoto, onSubmit, submitting, errorMessage } = useSuggestDestinationForm();
  const { errors } = form.formState;

  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-[36rem] flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Nome do destino"
        placeholder="Bento Gonçalves"
        error={errors.name?.message}
        className={FIELD}
        {...form.register('name')}
      />
      <div className="grid gap-md sm:grid-cols-2">
        <TextField
          label="País"
          error={errors.country?.message}
          className={FIELD}
          {...form.register('country')}
        />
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
      </div>
      <TextAreaField
        label="Descrição"
        hint="Opcional. O que faz o lugar valer a viagem?"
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

export default SuggestDestinationForm;
