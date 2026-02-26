import { Service, Master, Appointment } from './types';
import { addDays } from 'date-fns';

export const masters: Master[] = [
  { id: 'm1', name: 'Анна', role: 'Топ-мастер маникюра', avatar: 'https://picsum.photos/seed/anna/200/200', rating: 4.9, reviews: 124 },
  { id: 'm2', name: 'Елена', role: 'Косметолог', avatar: 'https://picsum.photos/seed/elena/200/200', rating: 5.0, reviews: 89 },
  { id: 'm3', name: 'Мария', role: 'Мастер маникюра', avatar: 'https://picsum.photos/seed/maria/200/200', rating: 4.8, reviews: 56 },
  { id: 'm4', name: 'София', role: 'Массажист', avatar: 'https://picsum.photos/seed/sofia/200/200', rating: 4.9, reviews: 210 },
];

export const services: Service[] = [
  {
    id: 's1',
    name: 'Аппаратный маникюр',
    description: 'Идеальная обработка кутикулы и формы ногтей без использования режущих инструментов. Включает легкий массаж рук с питательным кремом.',
    price: 2000,
    duration: 60,
    category: 'manicure',
    image: 'https://picsum.photos/seed/manicure3/600/400'
  },
  {
    id: 's2',
    name: 'Маникюр + Гель-лак',
    description: 'Комплексный уход с выравниванием ногтевой пластины и стойким покрытием премиум-класса. Держится до 4 недель.',
    price: 3500,
    duration: 120,
    category: 'manicure',
    image: 'https://picsum.photos/seed/manicure4/600/400'
  },
  {
    id: 's3',
    name: 'Педикюр Smart',
    description: 'Инновационный педикюр с использованием smart-дисков для идеальной гладкости стоп. Избавляет от трещин и натоптышей.',
    price: 4000,
    duration: 90,
    category: 'pedicure',
    image: 'https://picsum.photos/seed/pedicure1/600/400'
  },
  {
    id: 's4',
    name: 'УЗ Чистка лица',
    description: 'Глубокое очищение пор, удаление ороговевших клеток и улучшение цвета лица с помощью ультразвука. Безболезненно и эффективно.',
    price: 4500,
    duration: 90,
    category: 'cosmetology',
    image: 'https://picsum.photos/seed/cosmo1/600/400'
  },
  {
    id: 's5',
    name: 'Расслабляющий массаж',
    description: 'Снятие напряжения и стресса, улучшение кровообращения и общего самочувствия. Прорабатываются все зоны тела.',
    price: 3000,
    duration: 60,
    category: 'massage',
    image: 'https://picsum.photos/seed/massage1/600/400'
  }
];

export const availableTimes = [
  '10:00', '11:00', '12:00', '13:30', '15:00', '16:30', '18:00', '19:00'
];

export const mockAppointments: Appointment[] = [
  {
    id: 'a1',
    service: services[1],
    master: masters[0],
    date: addDays(new Date(), 2),
    time: '12:00',
    status: 'upcoming',
    price: 3500
  },
  {
    id: 'a2',
    service: services[3],
    master: masters[1],
    date: addDays(new Date(), -5),
    time: '15:00',
    status: 'completed',
    price: 4500
  }
];
