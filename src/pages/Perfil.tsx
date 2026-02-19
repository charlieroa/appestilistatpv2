import AppLayout from "@/components/AppLayout";
import { useNavigate } from "react-router-dom";
import { Camera, Mail, Phone, MapPin, Star, LogOut, ChevronRight, Award, Briefcase } from "lucide-react";

const menuItems = [
  { label: "Mis servicios", icon: Briefcase, path: "#" },
  { label: "Certificaciones", icon: Award, path: "#" },
  { label: "Configuración", icon: ChevronRight, path: "#" },
];

const Perfil = () => {
  const navigate = useNavigate();

  return (
    <AppLayout title="Mi Perfil">
      <div className="px-5 pt-4 space-y-6 fade-in">
        {/* Profile header */}
        <div className="glass-card p-6 flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full gold-gradient flex items-center justify-center text-3xl font-bold text-primary-foreground">
              EP
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-xl font-bold text-foreground mt-4">Estilista Pro</h2>
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="text-sm text-primary font-medium">4.9</span>
            <span className="text-sm text-muted-foreground">(128 reseñas)</span>
          </div>
        </div>

        {/* Contact info */}
        <div className="glass-card divide-y divide-border/50">
          <div className="flex items-center gap-3 p-4">
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm text-foreground">estilista@email.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4">
            <Phone className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Teléfono</p>
              <p className="text-sm text-foreground">+52 555 123 4567</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4">
            <MapPin className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Ubicación</p>
              <p className="text-sm text-foreground">Ciudad de México, CDMX</p>
            </div>
          </div>
        </div>

        {/* Menu items */}
        <div className="glass-card divide-y divide-border/50">
          {menuItems.map((item) => (
            <button key={item.label} className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={() => navigate("/")}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-xl bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Cerrar sesión
        </button>
      </div>
    </AppLayout>
  );
};

export default Perfil;
