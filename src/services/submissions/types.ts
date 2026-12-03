import type { z } from 'zod';
import type {
  rejectSubmissionSchema,
  submissionKindSchema,
  suggestDestinationSchema,
  suggestSpotSchema,
} from '@/services/submissions/schemas';

type SubmissionKind = z.infer<typeof submissionKindSchema>;
type SuggestDestinationForm = z.input<typeof suggestDestinationSchema>;
type SuggestDestinationBody = z.output<typeof suggestDestinationSchema>;
type SuggestSpotForm = z.input<typeof suggestSpotSchema>;
type SuggestSpotBody = z.output<typeof suggestSpotSchema>;
type RejectSubmissionBody = z.infer<typeof rejectSubmissionSchema>;

export type {
  RejectSubmissionBody,
  SubmissionKind,
  SuggestDestinationBody,
  SuggestDestinationForm,
  SuggestSpotBody,
  SuggestSpotForm,
};
