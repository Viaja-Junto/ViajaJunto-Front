import { useMutation } from '@tanstack/react-query';
import { CalendarPlus } from 'lucide-react';
import Button from '@/components/Button';
import { getTripCalendar } from '@/services/trips';
import type { Trip } from '@/services/trips/types';
import { calendarFileName, saveFile } from '@/utils/download';
import { getErrorMessage } from '@/utils/errorMessage';

interface ExportCalendarButtonProps {
  trip: Trip;
}

/**
 * "Adicionar à agenda": baixa a viagem em `.ics` (paradas e atividades com data), que abre no
 * Google Agenda, Apple Calendar e Outlook. Baixar de novo atualiza os eventos, sem duplicar.
 */
function ExportCalendarButton({ trip }: ExportCalendarButtonProps) {
  const download = useMutation({
    mutationFn: () => getTripCalendar(trip.id),
    onSuccess: (content) => saveFile(content, calendarFileName(trip.name)),
  });

  return (
    <div className="flex flex-col items-start gap-xs sm:items-end">
      <Button variant="soft" loading={download.isPending} onClick={() => download.mutate()}>
        <CalendarPlus size={18} strokeWidth={1.75} aria-hidden />
        Adicionar à agenda
      </Button>
      {download.isError && (
        <p role="alert" className="m-0 text-error type-body-sm">
          {getErrorMessage(download.error)}
        </p>
      )}
    </div>
  );
}

export default ExportCalendarButton;
