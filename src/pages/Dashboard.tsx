import AppLayout from "@/components/AppLayout";
import { TrendingUp, Users, DollarSign, Calendar, Clock, ChevronRight } from "lucide-react";

const stats = [
  { label: "Clientes hoy", value: "12", icon: Users, change: "+3" },
  { label: "Ventas del día", value: "$4,250", icon: DollarSign, change: "+18%" },
  { label: "Citas pendientes", value: "5", icon: Calendar, change: "" },
  { label: "Semana", value: "$18,900", icon: TrendingUp, change: "+12%" },
];

const recentAppointments = [
  { name: "María López", service: "Corte + Color", time: "10:00 AM", status: "completada" },
  { name: "Ana García", service: "Alisado", time: "11:30 AM", status: "completada" },
  { name: "Carlos Ruiz", service: "Corte Caballero", time: "1:00 PM", status: "en curso" },
  { name: "Laura Méndez", service: "Manicure + Pedicure", time: "2:30 PM", status: "pendiente" },
  { name: "Sofía Torres", service: "Tinte", time: "3:30 PM", status: "pendiente" },
];

const statusColors: Record<string, string> = {
  completada: "bg-success/20 text-success",
  "en curso": "bg-primary/20 text-primary",
  pendiente: "bg-muted text-muted-foreground",
};

const Dashboard = () => {
  return (
    <AppLayout>
      <div className="px-5 pt-5 space-y-6 fade-in">
        {/* Header */}
        <div>
          <p className="text-muted-foreground text-sm">Buenos días ☀️</p>
          <h1 className="text-2xl font-bold mt-1">
            Hola, <span className="gold-text">Estilista</span>
          </h1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-card-gradient rounded-2xl p-4 border border-border/30">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className="w-5 h-5 text-primary" />
                {stat.change && (
                  <span className="text-[11px] font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
                    {stat.change}
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Recent Appointments */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Próximas citas</h2>
            <button className="text-sm text-primary flex items-center gap-1 hover:text-gold-glow transition-colors">
              Ver todas <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {recentAppointments.map((apt, i) => (
              <div
                key={i}
                className="glass-card p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-sm font-bold text-primary-foreground">
                    {apt.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{apt.name}</p>
                    <p className="text-xs text-muted-foreground">{apt.service}</p>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {apt.time}
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[apt.status]}`}>
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
