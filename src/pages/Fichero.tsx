import AppLayout from "@/components/AppLayout";
import api from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, CheckCircle, XCircle, AlertCircle, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface QueuePosition {
  has_pending: boolean;
  position: number | null;
  is_next: boolean;
  total_in_queue: number;
  has_scheduled: boolean;
  message: string;
}

interface PendingBooking {
  id: string;
  start_time: string;
  end_time: string;
  status: string;
  service_name: string;
  service_price: number;
  duration_minutes: number;
  client_name: string;
  client_phone: string;
  created_at: string;
}

const Fichero = () => {
  const queryClient = useQueryClient();

  const { data: queue, isLoading: loadingQueue } = useQuery<QueuePosition>({
    queryKey: ["queue-position"],
    queryFn: () => api.get("/stylists/queue-position").then((r) => r.data),
    refetchInterval: 30000,
  });

  const { data: pendingData, isLoading: loadingPending } = useQuery<{ bookings: PendingBooking[] }>({
    queryKey: ["pending-bookings"],
    queryFn: () => api.get("/stylists/bookings/pending").then((r) => r.data),
    refetchInterval: 30000,
  });

  const pendingBookings = pendingData?.bookings || [];

  const approveMutation = useMutation({
    mutationFn: (bookingId: string) => api.post(`/stylists/bookings/${bookingId}/approve`),
    onSuccess: () => {
      toast.success("Cita aprobada");
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["queue-position"] });
      queryClient.invalidateQueries({ queryKey: ["stylist-stats"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || "Error al aprobar");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (bookingId: string) => api.post(`/stylists/bookings/${bookingId}/reject`),
    onSuccess: () => {
      toast.success("Cita rechazada");
      queryClient.invalidateQueries({ queryKey: ["pending-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["queue-position"] });
      queryClient.invalidateQueries({ queryKey: ["stylist-stats"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || "Error al rechazar");
    },
  });

  const isLoading = loadingQueue || loadingPending;

  return (
    <AppLayout title="Fichero Digital">
      <div className="px-5 pt-4 space-y-5 fade-in">
        {/* Queue position card */}
        <div className="glass-card p-5 text-center border-primary/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Tu posición</p>
          {loadingQueue ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : queue?.has_pending ? (
            <>
              <p className="text-4xl font-bold brand-text">#{queue.position}</p>
              <p className="text-foreground font-medium mt-2">{queue.message}</p>
              {queue.is_next && (
                <span className="inline-block mt-2 text-xs font-medium px-3 py-1 rounded-full bg-success/20 text-success">
                  Siguiente turno
                </span>
              )}
            </>
          ) : (
            <p className="text-lg text-muted-foreground mt-2">{queue?.message || "Sin citas en el fichero"}</p>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          <div className="flex-1 glass-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{pendingBookings.length}</p>
            <p className="text-xs text-muted-foreground">Por aprobar</p>
          </div>
          <div className="flex-1 glass-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{queue?.total_in_queue || 0}</p>
            <p className="text-xs text-muted-foreground">En cola global</p>
          </div>
        </div>

        {/* Pending bookings list */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">Citas por aprobar</h3>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card p-4 h-20 animate-pulse" />
              ))}
            </div>
          ) : pendingBookings.length === 0 ? (
            <div className="glass-card p-6 text-center">
              <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No tienes citas pendientes de aprobación</p>
            </div>
          ) : (
            pendingBookings.map((booking) => (
              <div key={booking.id} className="glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {(booking.client_name || "?").charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{booking.client_name || "Sin cliente"}</p>
                      <p className="text-xs text-muted-foreground">{booking.service_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {format(new Date(booking.start_time), "dd/MM · h:mm a")}
                    </div>
                    <p className="text-xs text-primary font-medium mt-0.5">
                      ${Number(booking.service_price).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => approveMutation.mutate(booking.id)}
                    disabled={approveMutation.isPending}
                    className="flex-1 h-10 rounded-xl bg-success/20 text-success font-medium text-sm flex items-center justify-center gap-1.5 hover:bg-success/30 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Aprobar
                  </button>
                  <button
                    onClick={() => rejectMutation.mutate(booking.id)}
                    disabled={rejectMutation.isPending}
                    className="flex-1 h-10 rounded-xl bg-destructive/20 text-destructive font-medium text-sm flex items-center justify-center gap-1.5 hover:bg-destructive/30 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Rechazar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Fichero;
