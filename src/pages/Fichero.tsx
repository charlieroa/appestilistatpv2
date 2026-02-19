import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Hash, User, Clock, CheckCircle, Bell } from "lucide-react";

interface Turno {
  id: number;
  numero: string;
  nombre: string;
  servicio: string;
  hora: string;
  estado: "esperando" | "atendiendo" | "completado";
}

const initialTurnos: Turno[] = [
  { id: 1, numero: "A-001", nombre: "María López", servicio: "Corte + Color", hora: "10:00", estado: "completado" },
  { id: 2, numero: "A-002", nombre: "Carlos Ruiz", servicio: "Corte Caballero", hora: "10:30", estado: "atendiendo" },
  { id: 3, numero: "A-003", nombre: "Ana García", servicio: "Alisado", hora: "11:00", estado: "esperando" },
  { id: 4, numero: "A-004", nombre: "Laura Méndez", servicio: "Manicure", hora: "11:30", estado: "esperando" },
  { id: 5, numero: "A-005", nombre: "Sofía Torres", servicio: "Tinte", hora: "12:00", estado: "esperando" },
];

const estadoConfig = {
  esperando: { label: "Esperando", color: "bg-muted text-muted-foreground", icon: Clock },
  atendiendo: { label: "Atendiendo", color: "bg-primary/20 text-primary", icon: Bell },
  completado: { label: "Completado", color: "bg-success/20 text-success", icon: CheckCircle },
};

const Fichero = () => {
  const [turnos, setTurnos] = useState(initialTurnos);

  const llamarSiguiente = () => {
    setTurnos(prev => {
      const updated = [...prev];
      const atendiendoIdx = updated.findIndex(t => t.estado === "atendiendo");
      if (atendiendoIdx >= 0) updated[atendiendoIdx].estado = "completado";
      const siguienteIdx = updated.findIndex(t => t.estado === "esperando");
      if (siguienteIdx >= 0) updated[siguienteIdx].estado = "atendiendo";
      return updated;
    });
  };

  const turnoActual = turnos.find(t => t.estado === "atendiendo");
  const enEspera = turnos.filter(t => t.estado === "esperando").length;

  return (
    <AppLayout title="Fichero Digital">
      <div className="px-5 pt-4 space-y-5 fade-in">
        {/* Current turn highlight */}
        <div className="glass-card p-5 text-center border-primary/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Turno actual</p>
          {turnoActual ? (
            <>
              <p className="text-4xl font-bold gold-text">{turnoActual.numero}</p>
              <p className="text-foreground font-medium mt-2">{turnoActual.nombre}</p>
              <p className="text-sm text-muted-foreground">{turnoActual.servicio}</p>
            </>
          ) : (
            <p className="text-lg text-muted-foreground mt-2">Sin turno activo</p>
          )}
        </div>

        {/* Quick stats */}
        <div className="flex gap-3">
          <div className="flex-1 glass-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{enEspera}</p>
            <p className="text-xs text-muted-foreground">En espera</p>
          </div>
          <div className="flex-1 glass-card p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{turnos.filter(t => t.estado === "completado").length}</p>
            <p className="text-xs text-muted-foreground">Atendidos</p>
          </div>
        </div>

        {/* Call next button */}
        <button
          onClick={llamarSiguiente}
          disabled={enEspera === 0}
          className="w-full h-14 gold-gradient rounded-2xl font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all active:scale-[0.98] disabled:opacity-40 animate-pulse-gold"
        >
          Llamar siguiente turno
        </button>

        {/* Queue list */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">Cola de turnos</h3>
          {turnos.map((turno) => {
            const config = estadoConfig[turno.estado];
            const Icon = config.icon;
            return (
              <div
                key={turno.id}
                className={`glass-card p-4 flex items-center justify-between transition-all ${
                  turno.estado === "atendiendo" ? "ring-1 ring-primary/40" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                    <Hash className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground text-sm">{turno.numero}</span>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${config.color}`}>
                        {config.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <User className="w-3 h-3" />
                      {turno.nombre} · {turno.servicio}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{turno.hora}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

export default Fichero;
