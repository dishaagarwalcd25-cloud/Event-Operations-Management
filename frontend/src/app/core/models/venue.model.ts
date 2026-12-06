export type VenueStatus = 'AVAILABLE' | 'MAINTENANCE';

export interface Venue {
  id: number;
  venueCode: string;
  name: string;
  location: string;
  address: string;
  city: string;
  capacity: number;
  facilities?: string | null;
  status: VenueStatus;
}

export type VenuePayload = Omit<Venue, 'id'>;
