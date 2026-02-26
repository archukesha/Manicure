/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { 
  Home, Calendar as CalendarIcon, User, ChevronLeft, ChevronRight,
  Star, Clock, CheckCircle2, Sparkles, Droplets, Smile, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, BookingState, ServiceCategory, Appointment, Master } from './types';
import { services as defaultServices, masters as defaultMasters, availableTimes } from './data';

type Tab = 'home' | 'bookings' | 'profile';
type BookingStep = 'none' | 'service_details' | 'master' | 'datetime' | 'confirm' | 'success';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [bookingStep, setBookingStep] = useState<BookingStep>('none');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'all'>('all');
  
  const [services, setServices] = useState<Service[]>([]);
  const [masters, setMasters] = useState<Master[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [booking, setBooking] = useState<BookingState>({
    service: null,
    master: null,
    date: null,
    time: null,
    name: '',
    phone: '',
  });

  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
    
    if (WebApp.themeParams.bg_color) {
      document.documentElement.style.setProperty('--color-bg', WebApp.themeParams.secondary_bg_color || '#F7F7F9');
      document.documentElement.style.setProperty('--color-surface', WebApp.themeParams.bg_color || '#FFFFFF');
      document.documentElement.style.setProperty('--color-text', WebApp.themeParams.text_color || '#1C1C1E');
      document.documentElement.style.setProperty('--color-text-muted', WebApp.themeParams.hint_color || '#8E8E93');
      document.documentElement.style.setProperty('--color-primary', WebApp.themeParams.button_color || '#22C55E');
    }

    const user = WebApp.initDataUnsafe?.user;
    if (user) {
      setBooking(prev => ({
        ...prev,
        name: `${user.first_name} ${user.last_name || ''}`.trim()
      }));
    }

    // Load static data for Vercel deployment
    setServices(defaultServices);
    setMasters(defaultMasters);
    setIsLoading(false);
  }, []);

  const fetchAppointments = () => {
    if (!booking.phone) return;
    try {
      const stored = localStorage.getItem('appointments');
      if (stored) {
        const parsed = JSON.parse(stored);
        const userApts = parsed
          .filter((apt: any) => apt.phone === booking.phone)
          .map((apt: any) => ({
            ...apt,
            date: new Date(apt.date)
          }))
          .sort((a: any, b: any) => b.date.getTime() - a.date.getTime());
        setAppointments(userApts);
      }
    } catch (e) {
      console.error('Failed to parse appointments', e);
    }
  };

  useEffect(() => {
    if (activeTab === 'bookings' && booking.phone) {
      fetchAppointments();
    }
  }, [activeTab, booking.phone]);

  useEffect(() => {
    if (bookingStep === 'confirm') {
      const isReady = booking.name.length >= 2 && booking.phone.length >= 10;
      if (isReady) {
        WebApp.MainButton.setText(`Подтвердить • ${booking.service?.price} ₽`);
        WebApp.MainButton.show();
        WebApp.MainButton.onClick(handleConfirm);
      } else {
        WebApp.MainButton.hide();
      }
    } else {
      WebApp.MainButton.hide();
    }

    return () => {
      WebApp.MainButton.offClick(handleConfirm);
    };
  }, [bookingStep, booking]);

  const handleConfirm = async () => {
    try {
      WebApp.MainButton.showProgress();
      
      // Simulate network request for UX
      await new Promise(resolve => setTimeout(resolve, 800));

      const newApt = {
        id: Date.now().toString(),
        service: booking.service,
        master: booking.master,
        date: booking.date?.toISOString(),
        time: booking.time,
        name: booking.name,
        phone: booking.phone,
        status: 'upcoming',
        price: booking.service?.price
      };

      const stored = localStorage.getItem('appointments');
      const allApts = stored ? JSON.parse(stored) : [];
      allApts.push(newApt);
      localStorage.setItem('appointments', JSON.stringify(allApts));
      
      setBookingStep('success');
      fetchAppointments();
    } catch (error) {
      console.error('Booking failed', error);
      WebApp.showAlert('Произошла ошибка при записи. Попробуйте еще раз.');
    } finally {
      WebApp.MainButton.hideProgress();
    }
  };

  const resetBooking = () => {
    setBookingStep('none');
    setBooking(prev => ({ ...prev, service: null, master: null, date: null, time: null }));
  };

  // --- RENDERERS ---

  const renderHome = () => {
    const categories: { id: ServiceCategory | 'all', name: string, icon: any }[] = [
      { id: 'all', name: 'Все', icon: Star },
      { id: 'manicure', name: 'Маникюр', icon: Sparkles },
      { id: 'pedicure', name: 'Педикюр', icon: Droplets },
      { id: 'cosmetology', name: 'Косметология', icon: Smile },
      { id: 'massage', name: 'Массаж', icon: User },
    ];

    const filteredServices = selectedCategory === 'all' 
      ? services 
      : services.filter(s => s.category === selectedCategory);

    return (
      <div className="px-4 pt-6 pb-24 space-y-8 animate-in fade-in duration-500">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Главная</h1>
            <p className="text-[var(--color-text-muted)] text-[15px] mt-0.5">Привет, {booking.name || 'Гость'}</p>
          </div>
          <div className="w-11 h-11 bg-black/5 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-[var(--color-text)]" />
          </div>
        </div>

        {/* Categories */}
        <section>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
            {categories.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full whitespace-nowrap text-[15px] font-medium transition-colors ${
                    isSelected 
                      ? 'bg-[var(--color-primary)] text-white' 
                      : 'bg-black/5 text-[var(--color-text)]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Top Masters */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[19px] font-bold tracking-tight">Топ мастера</h2>
            <span className="text-[15px] text-[var(--color-text-muted)] font-medium">Все</span>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
            {masters.map(master => (
              <div key={master.id} className="min-w-[120px] card p-3 flex flex-col items-center text-center">
                <img src={master.avatar} alt={master.name} className="w-16 h-16 rounded-full object-cover mb-3" referrerPolicy="no-referrer" />
                <h3 className="font-semibold text-[15px] mb-0.5">{master.name}</h3>
                <p className="text-[13px] text-[var(--color-text-muted)] mb-2 line-clamp-1">{master.role}</p>
                <div className="flex items-center gap-1 text-[13px] font-semibold bg-black/5 px-2 py-0.5 rounded-md">
                  <Star className="w-3.5 h-3.5 fill-[var(--color-primary)] text-[var(--color-primary)]" />
                  {master.rating}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Services */}
        <section>
          <h2 className="text-[19px] font-bold tracking-tight mb-4">Услуги</h2>
          <div className="space-y-3">
            {filteredServices.map(service => (
              <div 
                key={service.id}
                onClick={() => {
                  setBooking(prev => ({ ...prev, service }));
                  setBookingStep('service_details');
                }}
                className="card p-3 flex gap-4 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <img src={service.image} alt={service.name} className="w-24 h-24 rounded-2xl object-cover" referrerPolicy="no-referrer" />
                <div className="flex-1 flex flex-col justify-center py-1 pr-1">
                  <h3 className="font-semibold text-[16px] leading-tight mb-1">{service.name}</h3>
                  <p className="text-[13px] text-[var(--color-text-muted)] line-clamp-2 mb-2">
                    {service.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-bold text-[15px]">{service.price} ₽</span>
                    <span className="text-[12px] font-medium text-[var(--color-text-muted)] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {service.duration} мин
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderBookings = () => {
    return (
      <div className="px-4 pt-6 pb-24 space-y-6 animate-in fade-in duration-500">
        <h1 className="text-2xl font-bold tracking-tight mb-6">Мои записи</h1>
        
        {appointments.length === 0 ? (
          <div className="text-center py-10">
            <CalendarIcon className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4 opacity-50" />
            <p className="text-[15px] text-[var(--color-text-muted)]">У вас пока нет записей</p>
            {!booking.phone && (
              <p className="text-[13px] text-[var(--color-text-muted)] mt-2">
                Записи появятся здесь после оформления с указанием номера телефона
              </p>
            )}
          </div>
        ) : (
          appointments.map(apt => (
            <div key={apt.id} className="card p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`text-[12px] font-semibold px-2.5 py-1 rounded-md mb-2.5 inline-block ${
                    apt.status === 'upcoming' ? 'bg-black/5 text-[var(--color-text)]' : 'bg-green-50 text-green-700'
                  }`}>
                    {apt.status === 'upcoming' ? 'Предстоящая' : 'Завершена'}
                  </span>
                  <h3 className="font-bold text-[17px]">{apt.service.name}</h3>
                </div>
                <span className="font-bold text-[17px]">{apt.price} ₽</span>
              </div>
              
              <div className="flex items-center gap-4 text-[14px] font-medium text-[var(--color-text-muted)]">
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="w-4.5 h-4.5" />
                  {format(apt.date, 'd MMM', { locale: ru })}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4.5 h-4.5" />
                  {apt.time}
                </div>
              </div>

              {apt.master && (
                <div className="pt-4 border-t border-[var(--color-border)] flex items-center gap-3">
                  <img src={apt.master.avatar} alt="" className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <p className="text-[15px] font-semibold">{apt.master.name}</p>
                    <p className="text-[13px] text-[var(--color-text-muted)]">{apt.master.role}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  const renderProfile = () => {
    return (
      <div className="px-4 pt-6 pb-24 space-y-8 animate-in fade-in duration-500">
        <h1 className="text-2xl font-bold tracking-tight mb-6">Профиль</h1>
        
        <div className="card p-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mb-4">
            <User className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <h2 className="text-[20px] font-bold mb-1">{booking.name || 'Гость'}</h2>
          <p className="text-[15px] text-[var(--color-text-muted)]">{booking.phone || 'Телефон не указан'}</p>
          
          <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-[var(--color-border)]">
            <div>
              <p className="text-[24px] font-bold">1 250</p>
              <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Баллов</p>
            </div>
            <div>
              <p className="text-[24px] font-bold">2</p>
              <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Визита</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button className="w-full card p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
            <span className="font-semibold text-[16px]">Настройки</span>
            <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
          </button>
          <button className="w-full card p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
            <span className="font-semibold text-[16px]">О салоне</span>
            <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
          </button>
        </div>
      </div>
    );
  };

  // --- BOOKING WIZARD ---

  const renderBookingWizard = () => {
    if (bookingStep === 'none') return null;

    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-end">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => bookingStep === 'success' ? resetBooking() : null}
        />

        {/* Bottom Sheet */}
        <motion.div 
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative bg-[var(--color-bg)] rounded-t-[32px] w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Handle */}
          <div className="w-full flex justify-center pt-3 pb-1">
            <div className="w-12 h-1.5 bg-black/10 rounded-full" />
          </div>

          {/* Header */}
          <header className="flex items-center justify-between px-4 pb-3 border-b border-[var(--color-border)]">
            {bookingStep !== 'success' && bookingStep !== 'service_details' ? (
              <button 
                onClick={() => {
                  if (bookingStep === 'master') setBookingStep('service_details');
                  else if (bookingStep === 'datetime') setBookingStep('master');
                  else if (bookingStep === 'confirm') setBookingStep('datetime');
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-black/5"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : <div className="w-8" />}
            
            <span className="font-bold text-[16px]">
              {bookingStep === 'service_details' && 'Об услуге'}
              {bookingStep === 'master' && 'Выбор мастера'}
              {bookingStep === 'datetime' && 'Дата и время'}
              {bookingStep === 'confirm' && 'Подтверждение'}
              {bookingStep === 'success' && 'Готово'}
            </span>
            
            {bookingStep !== 'success' ? (
              <button onClick={resetBooking} className="w-8 h-8 flex items-center justify-center rounded-full bg-black/5">
                <X className="w-5 h-5" />
              </button>
            ) : <div className="w-8" />}
          </header>

          <div className="flex-1 overflow-y-auto pb-safe">
            <AnimatePresence mode="wait">
              
              {/* STEP 1: Service Details */}
              {bookingStep === 'service_details' && booking.service && (
                <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4 space-y-6">
                  <img src={booking.service.image} alt="" className="w-full h-56 object-cover rounded-[24px]" referrerPolicy="no-referrer" />
                  <div>
                    <h2 className="text-[24px] font-bold tracking-tight mb-2">{booking.service.name}</h2>
                    <div className="flex items-center gap-4 text-[15px] font-semibold mb-4">
                      <span className="text-[var(--color-primary)] text-[18px]">{booking.service.price} ₽</span>
                      <span className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
                        <Clock className="w-4.5 h-4.5" /> {booking.service.duration} мин
                      </span>
                    </div>
                    <p className="text-[15px] text-[var(--color-text-muted)] leading-relaxed">
                      {booking.service.description}
                    </p>
                  </div>
                  <div className="pt-4">
                    <button onClick={() => setBookingStep('master')} className="btn-primary w-full py-4 text-[17px]">
                      Записаться
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Master */}
              {bookingStep === 'master' && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-4 space-y-3">
                  <div 
                    onClick={() => { setBooking(prev => ({ ...prev, master: null })); setBookingStep('datetime'); }}
                    className="card p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <div className="w-14 h-14 rounded-full bg-black/5 flex items-center justify-center">
                      <Star className="w-6 h-6 text-[var(--color-primary)]" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-[16px]">Любой мастер</h3>
                      <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Подберем свободного специалиста</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
                  </div>

                  {masters.map(master => (
                    <div 
                      key={master.id}
                      onClick={() => { setBooking(prev => ({ ...prev, master })); setBookingStep('datetime'); }}
                      className="card p-4 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <img src={master.avatar} alt="" className="w-14 h-14 rounded-full object-cover" referrerPolicy="no-referrer" />
                      <div className="flex-1">
                        <h3 className="font-bold text-[16px] mb-0.5">{master.name}</h3>
                        <p className="text-[13px] font-medium text-[var(--color-text-muted)] mb-1">{master.role}</p>
                        <div className="flex items-center gap-1 text-[13px] font-semibold">
                          <Star className="w-3.5 h-3.5 fill-[var(--color-primary)] text-[var(--color-primary)]" />
                          {master.rating}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
                    </div>
                  ))}
                </motion.div>
              )}

              {/* STEP 3: Date & Time */}
              {bookingStep === 'datetime' && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-4 space-y-6">
                  <section>
                    <h2 className="text-[17px] font-bold mb-3">Дата</h2>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
                      {Array.from({ length: 14 }).map((_, i) => {
                        const date = addDays(startOfToday(), i);
                        const isSelected = booking.date && isSameDay(booking.date, date);
                        return (
                          <button
                            key={i}
                            onClick={() => setBooking(prev => ({ ...prev, date, time: null }))}
                            className={`flex flex-col items-center justify-center min-w-[60px] h-[72px] rounded-[20px] transition-colors ${
                              isSelected 
                                ? 'bg-[var(--color-primary)] text-white' 
                                : 'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)]'
                            }`}
                          >
                            <span className={`text-[12px] font-semibold mb-0.5 ${isSelected ? 'opacity-90' : 'text-[var(--color-text-muted)]'}`}>
                              {format(date, 'E', { locale: ru }).toUpperCase()}
                            </span>
                            <span className="text-[20px] font-bold">
                              {format(date, 'd')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className={booking.date ? 'opacity-100' : 'opacity-40 pointer-events-none'}>
                    <h2 className="text-[17px] font-bold mb-3">Время</h2>
                    <div className="grid grid-cols-3 gap-2">
                      {availableTimes.map(time => {
                        const isSelected = booking.time === time;
                        return (
                          <button
                            key={time}
                            onClick={() => setBooking(prev => ({ ...prev, time }))}
                            className={`py-3 rounded-[16px] text-[15px] font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] active:bg-black/5'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                  
                  <div className="pt-4">
                    <button 
                      onClick={() => setBookingStep('confirm')} 
                      disabled={!booking.date || !booking.time}
                      className={`btn-primary w-full py-4 text-[17px] ${(!booking.date || !booking.time) ? 'opacity-50' : ''}`}
                    >
                      Продолжить
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Confirm */}
              {bookingStep === 'confirm' && (
                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-4 space-y-6">
                  <div className="card p-5 space-y-4">
                    <div className="flex justify-between items-start border-b border-[var(--color-border)] pb-4">
                      <div>
                        <h3 className="font-bold text-[17px] mb-1">{booking.service?.name}</h3>
                        <p className="text-[14px] font-medium text-[var(--color-text-muted)]">
                          {booking.master ? `Мастер: ${booking.master.name}` : 'Любой мастер'}
                        </p>
                      </div>
                      <span className="font-bold text-[18px]">{booking.service?.price} ₽</span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-[14px] font-semibold">
                      <div className="flex items-center gap-2 bg-black/5 px-3 py-2 rounded-xl">
                        <CalendarIcon className="w-4.5 h-4.5 text-[var(--color-text-muted)]" />
                        {booking.date ? format(booking.date, 'd MMMM', { locale: ru }) : ''}
                      </div>
                      <div className="flex items-center gap-2 bg-black/5 px-3 py-2 rounded-xl">
                        <Clock className="w-4.5 h-4.5 text-[var(--color-text-muted)]" />
                        {booking.time}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-[var(--color-surface)] rounded-[20px] p-1 border border-[var(--color-border)]">
                      <input
                        type="text"
                        value={booking.name}
                        onChange={e => setBooking(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Ваше имя"
                        className="w-full bg-transparent px-4 py-3.5 outline-none font-medium text-[16px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
                      />
                    </div>
                    <div className="bg-[var(--color-surface)] rounded-[20px] p-1 border border-[var(--color-border)]">
                      <input
                        type="tel"
                        value={booking.phone}
                        onChange={e => setBooking(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="+7 (999) 000-00-00"
                        className="w-full bg-transparent px-4 py-3.5 outline-none font-medium text-[16px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      onClick={handleConfirm} 
                      disabled={booking.name.length < 2 || booking.phone.length < 10}
                      className={`btn-primary w-full py-4 text-[17px] ${(booking.name.length < 2 || booking.phone.length < 10) ? 'opacity-50' : ''}`}
                    >
                      Подтвердить • {booking.service?.price} ₽
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 5: Success */}
              {bookingStep === 'success' && (
                <motion.div key="step5" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-6 text-center py-12">
                  <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-[var(--color-primary)]" />
                  </div>
                  <h2 className="text-[24px] font-bold mb-2">Ждем вас!</h2>
                  <p className="text-[15px] font-medium text-[var(--color-text-muted)] mb-8 max-w-[280px] leading-relaxed">
                    Вы успешно записаны на {booking.date ? format(booking.date, 'd MMMM', { locale: ru }) : ''} в {booking.time}.
                  </p>
                  <button
                    onClick={resetBooking}
                    className="btn-secondary w-full py-4 text-[17px]"
                  >
                    Вернуться на главную
                  </button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      
      {/* Main Tabs Content */}
      {activeTab === 'home' && renderHome()}
      {activeTab === 'bookings' && renderBookings()}
      {activeTab === 'profile' && renderProfile()}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass-nav pb-safe z-40">
        <div className="flex justify-around items-center h-[68px] px-2">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors ${activeTab === 'home' ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-[11px] font-semibold">Главная</span>
          </button>
          <button 
            onClick={() => setActiveTab('bookings')}
            className={`flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors ${activeTab === 'bookings' ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}
          >
            <CalendarIcon className="w-6 h-6" />
            <span className="text-[11px] font-semibold">Записи</span>
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors ${activeTab === 'profile' ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}`}
          >
            <User className="w-6 h-6" />
            <span className="text-[11px] font-semibold">Профиль</span>
          </button>
        </div>
      </nav>

      {/* Booking Wizard Overlay */}
      {renderBookingWizard()}

    </div>
  );
}
