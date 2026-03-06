import { useState, useEffect, useCallback, useRef } from "react";
import AppLayout from "@/components/AppLayout";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Clock, Check, AlertCircle } from "lucide-react";
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { es } from "date-fns/locale";
import useEmblaCarousel from "embla-carousel-react";

interface Booking {
  id: string;
  start_time: string;
  end_time: string;
  status: string;
  service_name: string;
  service_price: number;
  duration_minutes: number;
  client_name: string;
  client_phone: string;
}

const dayLabels = ["D", "L", "M", "Mi", "J", "V", "S"];

const statusConfig: Record<string, { label: string; color: string; icon: typeof Check }> = {
  completed: { label: "Completada", color: "bg-success/20 text-success", icon: Check },
  checked_out: { label: "Completada", color: "bg-success/20 text-success", icon: Check },
  confirmed: { label: "Confirmada", color: "bg-info/20 text-info", icon: Check },
  scheduled: { label: "Agendada", color: "bg-info/20 text-info", icon: Clock },
  pending_approval: { label: "Pendiente", color: "bg-warning/20 text-warning", icon: AlertCircle },
  in_progress: { label: "En curso", color: "bg-primary/20 text-primary", icon: Clock },
  checked_in: { label: "En curso", color: "bg-primary/20 text-primary", icon: Clock },
};

const Calendario = () => {
  const now = new Date();
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [selectedDate, setSelectedDate] = useState(now);

  const monthStart = startOfMonth(new Date(currentYear, currentMonth));
  const monthEnd = endOfMonth(new Date(currentYear, currentMonth));
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Find today's index in current month
  const todayIndex = days.findIndex((d) => isToday(d));
  const selectedIndex = days.findIndex((d) => isSameDay(d, selectedDate));

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    slidesToScroll: 3,
    containScroll: "trimSnaps",
    startIndex: todayIndex >= 0 ? todayIndex : 0,
  });

  const dateStr = format(selectedDate, "yyyy-MM-dd");

  const { data: bookingsData, isLoading } = useQuery<{ bookings: Booking[] }>({
    queryKey: ["stylist-bookings", dateStr],
    queryFn: () => api.get(`/stylists/bookings/all?date=${dateStr}`).then((r) => r.data),
  });

  const bookings = bookingsData?.bookings || [];

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // When month changes, select first day of the month (or today if in current month)
  useEffect(() => {
    const isCurrentMonth = currentMonth === now.getMonth() && currentYear === now.getFullYear();
    if (isCurrentMonth) {
      setSelectedDate(now);
    } else {
      setSelectedDate(new Date(currentYear, currentMonth, 1));
    }
  }, [currentMonth, currentYear]);

  // Scroll carousel to selected day when it changes
  useEffect(() => {
    if (emblaApi && selectedIndex >= 0) {
      emblaApi.scrollTo(selectedIndex);
    }
  }, [emblaApi, selectedIndex]);

  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];

  return (
    <AppLayout title="Calendario">
      <div className="px-5 pt-4 space-y-5 fade-in">
        {/* Month nav */}
        <div className="flex items-center justify-between">
          <button
            onClick={prevMonth}
            className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-foreground">
            {months[currentMonth]} {currentYear}
          </h2>
          <button
            onClick={nextMonth}
            className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Day carousel */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-2">
            {days.map((day) => {
              const isSelected = isSameDay(day, selectedDate);
              const isTodayDay = isToday(day);
              const dayOfWeek = day.getDay();

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`flex-none w-12 flex flex-col items-center py-2 rounded-xl transition-all ${
                    isSelected
                      ? "brand-gradient text-primary-foreground shadow-lg shadow-primary/20"
                      : isTodayDay
                        ? "bg-muted text-primary ring-1 ring-primary/30"
                        : "text-foreground hover:bg-muted"
                  }`}
                >
                  <span className={`text-[10px] font-medium ${isSelected ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {dayLabels[dayOfWeek]}
                  </span>
                  <span className="text-lg font-bold">{format(day, "d")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day header */}
        <h3 className="text-sm font-semibold text-muted-foreground">
          {format(selectedDate, "d 'de' MMMM", { locale: es })} — {bookings.length} cita{bookings.length !== 1 ? "s" : ""}
        </h3>

        {/* Bookings list */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-4 h-16 animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-card p-6 text-center">
            <p className="text-muted-foreground text-sm">Sin citas para este día</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((apt) => {
              const cfg = statusConfig[apt.status] || { label: apt.status, color: "bg-muted text-muted-foreground", icon: Clock };
              return (
                <div key={apt.id} className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {(apt.client_name || "?").charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{apt.client_name || "Sin cliente"}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3" />
                        {format(new Date(apt.start_time), "h:mm a")} · {apt.service_name}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Calendario;
