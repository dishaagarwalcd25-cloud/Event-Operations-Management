export interface Speaker {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  organization?: string | null;
  expertise?: string | null;
  bio?: string | null;
}

export type SpeakerPayload = Omit<Speaker, 'id'>;
