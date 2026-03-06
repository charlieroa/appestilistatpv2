import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Users, DollarSign, Calendar, Clock, ChevronRight, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useGeolocation } from "@/hooks/useGeolocation";

interface Stats {
  tenant_name: string;
  services_today: number;
  earnings_today: number;
  pending_approval: number;
  total_services_month: number;
}

interface Booking {
  id: string;
  start_time: string;
  end_time: string;
  status: string;
  service_name: string;
  service_price: number;
  client_name: string;
}

const statusColors: Record<string, string> = {
  completed: "bg-success/20 text-success",
  checked_out: "bg-success/20 text-success",
  confirmed: "bg-info/20 text-info",
  scheduled: "bg-info/20 text-info",
  pending_approval: "bg-warning/20 text-warning",
  in_progress: "bg-primary/20 text-primary",
  checked_in: "bg-primary/20 text-primary",
};

const statusLabels: Record<string, string> = {
  completed: "completada",
  checked_out: "completada",
  confirmed: "confirmada",
  scheduled: "agendada",
  pending_approval: "pendiente",
  in_progress: "en curso",
  checked_in: "en curso",
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = format(new Date(), "yyyy-MM-dd");
  // Silent background GPS tracking - no UI shown to stylist
  useGeolocation();

  const { data: stats, isLoading: loadingStats } = useQuery<Stats>({
    queryKey: ["stylist-stats"],
    queryFn: () => api.get("/stylists/stats").then((r) => r.data),
  });

  const { data: bookingsData, isLoading: loadingBookings } = useQuery<{ bookings: Booking[] }>({
    queryKey: ["stylist-bookings-today", today],
    queryFn: () => api.get(`/stylists/bookings/all?date=${today}`).then((r) => r.data),
  });

  const bookings = bookingsData?.bookings || [];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  const statCards = [
    { label: "Servicios hoy", value: stats?.services_today ?? "-", icon: Users, change: "" },
    { label: "Ganancia hoy", value: stats ? `$${Math.round(stats.earnings_today).toLocaleString()}` : "-", icon: DollarSign, change: "" },
    { label: "Por aprobar", value: stats?.pending_approval ?? "-", icon: Calendar, change: "" },
    { label: "Mes", value: stats?.total_services_month ?? "-", icon: TrendingUp, change: "" },
  ];

  return (
    <AppLayout>
      <div className="px-5 pt-5 space-y-6 fade-in">
        <div>
          <p className="text-muted-foreground text-sm">{greeting()}</p>
          <h1 className="text-2xl font-bold mt-1">
            Hola, <span className="brand-text">{user?.first_name || "Estilista"}</span>
          </h1>
          {stats?.tenant_name && (
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {stats.tenant_name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {statCards.map((stat) => (
            <div key={stat.label} className="stat-card-gradient rounded-2xl p-4 border border-border/30">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className="w-5 h-5 text-primary" />
                {stat.change && (
                  <span className="text-[11px] font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
                    {stat.change}
                  </span>
                )}
              </div>
              {loadingStats ? (
                <div className="h-8 w-16 bg-muted rounded animate-pulse" />
              ) : (
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Citas de hoy</h2>
            <button
              onClick={() => navigate("/calendario")}
              className="text-sm text-primary flex items-center gap-1 hover:text-rose-light transition-colors"
            >
              Ver todas <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {loadingBookings ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card p-4 h-16 animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="glass-card p-6 text-center">
              <p className="text-muted-foreground text-sm">No tienes citas para hoy</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 6).map((apt) => (
                <div key={apt.id} className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {(apt.client_name || "?").charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{apt.client_name || "Sin cliente"}</p>
                      <p className="text-xs text-muted-foreground">{apt.service_name}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {format(new Date(apt.start_time), "h:mm a")}
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[apt.status] || "bg-muted text-muted-foreground"}`}>
                      {statusLabels[apt.status] || apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
