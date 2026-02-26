export type ServiceCategory = 'manicure' | 'pedicure' | 'cosmetology' | 'massage';

export interface Master {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  reviews: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  category: ServiceCategory;
  image: string;
}

export interface BookingState {
  service: Service | null;
  master: Master | null;
  date: Date | null;
  time: string | null;
  name: string;
  phone: string;
}

export interface Appointment {
  id: string;
  service: Service;
  master: Master | null;
  date: Date;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  price: number;
}
