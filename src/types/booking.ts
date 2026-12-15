export interface PublicTimeslot {
  id: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export interface Reservation {
  id: string;
  timeslot_id: string;
  first_name: string;
  last_name: string;
  phone: string;
  note: string | null;
  created_at: string;
}

export interface AdminTimeslot {
  id: string;
  start_time: string;
  end_time: string;
  reservation: Reservation | null;
}

export interface BookTimeslotInput {
  timeslotId: string;
  firstName: string;
  lastName: string;
  phone: string;
  note?: string;
}

export interface BookingConfirmation {
  reservationId: string;
  timeslotId: string;
  startTime: string;
  endTime: string;
  firstName: string;
  lastName: string;
}

export interface NewTimeslotInput {
  start_time: string;
  end_time: string;
}

export interface GalleryPhoto {
  id: string;
  imageSrc?: string;
  titleNl: string;
  titleEn: string;
  captionNl: string;
  captionEn: string;
  studioSurface: '1' | '2' | '3';
}
