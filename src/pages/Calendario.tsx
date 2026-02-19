import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { ChevronLeft, ChevronRight, Clock, X, Pencil } from "lucide-react";

const daysOfWeek = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const mockAppointments: Record<number, { name: string; service: string; time: string }[]> = {
  5: [
    { name: "María López", service: "Corte + Color", time: "10:00 AM" },
    { name: "Ana García", service: "Alisado", time: "2:00 PM" },
  ],
  12: [
    { name: "Carlos Ruiz", service: "Corte Caballero", time: "11:00 AM" },
  ],
  19: [
    { name: "Laura Méndez", service: "Manicure", time: "9:30 AM" },
    { name: "Sofía Torres", service: "Tinte", time: "1:00 PM" },
    { name: "Pedro Sánchez", service: "Barba", time: "4:00 PM" },
  ],
  25: [
    { name: "Elena Ríos", service: "Peinado", time: "3:00 PM" },
  ],
};

const Calendario = () => {
  const now = new Date();
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setSelectedDay(null);
  };

  const appointments = selectedDay ? mockAppointments[selectedDay] || [] : [];

  return (
    <AppLayout title="Calendario">
      <div className="px-5 pt-4 space-y-5 fade-in">
        {/* Month selector */}
        <div className="flex items-center justify-between">
          <button onClick={prevMonth} className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-foreground">
            {months[currentMonth]} {currentYear}
          </h2>
          <button onClick={nextMonth} className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-foreground hover:bg-muted transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar grid */}
        <div className="glass-card p-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {daysOfWeek.map(d => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isSelected = selectedDay === day;
              const hasAppts = !!mockAppointments[day];
              const isToday = day === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear();

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`relative w-full aspect-square rounded-xl flex items-center justify-center text-sm font-medium transition-all ${
                    isSelected
                      ? "gold-gradient text-primary-foreground shadow-lg shadow-primary/20"
                      : isToday
                      ? "bg-secondary text-primary ring-1 ring-primary/30"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  {day}
                  {hasAppts && !isSelected && (
                    <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day appointments */}
        {selectedDay && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground">
              {selectedDay} de {months[currentMonth]} — {appointments.length} cita{appointments.length !== 1 ? "s" : ""}
            </h3>
            {appointments.length === 0 ? (
              <div className="glass-card p-6 text-center">
                <p className="text-muted-foreground text-sm">Sin citas para este día</p>
              </div>
            ) : (
              appointments.map((apt, i) => (
                <div key={i} className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {apt.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{apt.name}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3" />
                        {apt.time} · {apt.service}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-primary hover:bg-muted transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-destructive hover:bg-muted transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Calendario;
