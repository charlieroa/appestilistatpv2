import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Snowflake, Calendar, Clock, AlertTriangle } from "lucide-react";

const Congelar = () => {
  const [isCongelada, setIsCongelada] = useState(false);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [motivo, setMotivo] = useState("");

  const toggleCongelar = () => {
    if (!isCongelada) {
      setIsCongelada(true);
    } else {
      setIsCongelada(false);
      setFechaInicio("");
      setFechaFin("");
      setMotivo("");
    }
  };

  return (
    <AppLayout title="Congelar Agenda">
      <div className="px-5 pt-4 space-y-6 fade-in">
        {/* Status card */}
        <div className={`glass-card p-6 text-center transition-all ${isCongelada ? "ring-1 ring-info/40" : ""}`}>
          <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 transition-all ${
            isCongelada ? "bg-info/20" : "bg-secondary"
          }`}>
            <Snowflake className={`w-8 h-8 transition-all ${isCongelada ? "text-info animate-spin" : "text-muted-foreground"}`} style={isCongelada ? { animationDuration: "3s" } : {}} />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {isCongelada ? "Agenda Congelada" : "Agenda Activa"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isCongelada
              ? "No se aceptan nuevas citas mientras la agenda esté congelada"
              : "Tu agenda está disponible para recibir citas"
            }
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" /> Fecha inicio
            </label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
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
              className="w-full h-12 px-4 rounded-xl bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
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
              className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
            />
          </div>
        </div>

        {/* Warning */}
        {!isCongelada && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-warning/10 border border-warning/20">
            <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
            <p className="text-sm text-foreground/80">
              Al congelar tu agenda, los clientes no podrán agendar nuevas citas durante el período seleccionado. Las citas existentes no se cancelarán automáticamente.
            </p>
          </div>
        )}

        {/* Action button */}
        <button
          onClick={toggleCongelar}
          className={`w-full h-14 rounded-2xl font-semibold transition-all active:scale-[0.98] ${
            isCongelada
              ? "bg-secondary text-foreground border border-border hover:bg-muted"
              : "gold-gradient text-primary-foreground shadow-lg shadow-primary/25"
          }`}
        >
          {isCongelada ? "Descongelar Agenda" : "Congelar Agenda"}
        </button>
      </div>
    </AppLayout>
  );
};

export default Congelar;
