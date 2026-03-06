import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import api from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Snowflake, Calendar, Clock, AlertTriangle, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

interface ScheduleBlock {
  id: string;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: string; // pending, approved, rejected
  admin_note: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendiente", color: "bg-warning/20 text-warning" },
  approved: { label: "Aprobado", color: "bg-success/20 text-success" },
  rejected: { label: "Rechazado", color: "bg-destructive/20 text-destructive" },
};

const Congelar = () => {
  const queryClient = useQueryClient();
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [motivo, setMotivo] = useState("");

  const { data: blocksData, isLoading } = useQuery<{ blocks: ScheduleBlock[] }>({
    queryKey: ["schedule-blocks"],
    queryFn: () => api.get("/stylists/schedule-blocks").then((r) => r.data),
  });

  const blocks = blocksData?.blocks || [];
  const hasActiveBlock = blocks.some((b) => b.status === "approved" && new Date(b.end_date) >= new Date());

  const createMutation = useMutation({
    mutationFn: () =>
      api.post("/stylists/schedule-block", {
        start_date: fechaInicio,
        end_date: fechaFin,
        reason: motivo || undefined,
      }),
    onSuccess: () => {
      toast.success("Solicitud de bloqueo enviada");
      setFechaInicio("");
      setFechaFin("");
      setMotivo("");
      queryClient.invalidateQueries({ queryKey: ["schedule-blocks"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || "Error al crear bloqueo");
    },
  });

  const handleSubmit = () => {
    if (!fechaInicio || !fechaFin) {
      toast.error("Selecciona fecha inicio y fin");
      return;
    }
    if (new Date(fechaFin) < new Date(fechaInicio)) {
      toast.error("La fecha fin debe ser posterior al inicio");
      return;
    }
    createMutation.mutate();
  };

  return (
    <AppLayout title="Congelar Agenda">
      <div className="px-5 pt-4 space-y-6 fade-in">
        {/* Status card */}
        <div className={`glass-card p-6 text-center transition-all ${hasActiveBlock ? "ring-1 ring-info/40" : ""}`}>
          <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 transition-all ${hasActiveBlock ? "bg-info/20" : "bg-muted"}`}>
            <Snowflake
              className={`w-8 h-8 transition-all ${hasActiveBlock ? "text-info animate-spin" : "text-muted-foreground"}`}
              style={hasActiveBlock ? { animationDuration: "3s" } : {}}
            />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {hasActiveBlock ? "Agenda Congelada" : "Agenda Activa"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {hasActiveBlock
              ? "No se aceptan nuevas citas mientras la agenda esté congelada"
              : "Tu agenda está disponible para recibir citas"}
          </p>
        </div>

        {/* New block form */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" /> Fecha inicio
            </label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" /> Fecha fin
            </label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Motivo (opcional)
            </label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Vacaciones, capacitación, personal..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
            />
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-xl bg-warning/10 border border-warning/20">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <p className="text-sm text-foreground/80">
            La solicitud será revisada por el administrador. Al ser aprobada, no se agendarán nuevas citas.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          className="w-full h-14 rounded-2xl font-semibold transition-all active:scale-[0.98] brand-gradient text-primary-foreground shadow-lg shadow-primary/20 disabled:opacity-70"
        >
          {createMutation.isPending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Enviando...
            </span>
          ) : (
            "Solicitar Congelamiento"
          )}
        </button>

        {/* Existing blocks */}
        {blocks.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground">Historial de bloqueos</h3>
            {blocks.map((block) => {
              const cfg = statusConfig[block.status] || statusConfig.pending;
              return (
                <div key={block.id} className="glass-card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(block.start_date), "dd MMM", { locale: es })} - {format(new Date(block.end_date), "dd MMM yyyy", { locale: es })}
                      </p>
                      {block.reason && <p className="text-xs text-muted-foreground mt-0.5">{block.reason}</p>}
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>
                  {block.admin_note && (
                    <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                      Admin: {block.admin_note}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Congelar;
