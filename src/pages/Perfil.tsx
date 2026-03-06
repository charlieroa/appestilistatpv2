import AppLayout from "@/components/AppLayout";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Camera, Mail, Phone, MapPin, LogOut, ChevronRight, Award, Briefcase } from "lucide-react";

interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: string;
}

const menuItems = [
  { label: "Mis servicios", icon: Briefcase },
  { label: "Certificaciones", icon: Award },
  { label: "Configuración", icon: ChevronRight },
];

const Perfil = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["user-profile", user?.id],
    queryFn: () => api.get(`/users/${user?.id}`).then((r) => r.data),
    enabled: !!user?.id,
  });

  const displayUser = profile || user;
  const initials = displayUser
    ? `${(displayUser.first_name || "")[0] || ""}${(displayUser.last_name || "")[0] || ""}`.toUpperCase()
    : "?";
  const fullName = displayUser
    ? `${displayUser.first_name || ""} ${displayUser.last_name || ""}`.trim()
    : "Estilista";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <AppLayout title="Mi Perfil">
      <div className="px-5 pt-4 space-y-6 fade-in">
        {/* Avatar + Name */}
        <div className="glass-card p-6 flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full brand-gradient flex items-center justify-center text-3xl font-bold text-primary-foreground">
              {initials}
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-xl font-bold text-foreground mt-4">{fullName}</h2>
        </div>

        {/* Contact info */}
        <div className="glass-card divide-y divide-border/50">
          <div className="flex items-center gap-3 p-4">
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm text-foreground">{displayUser?.email || "-"}</p>
            </div>
          </div>
          {(profile as any)?.phone && (
            <div className="flex items-center gap-3 p-4">
              <Phone className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Teléfono</p>
                <p className="text-sm text-foreground">{(profile as any).phone}</p>
              </div>
            </div>
          )}
        </div>

        {/* Menu items */}
        <div className="glass-card divide-y divide-border/50">
          {menuItems.map((item) => (
            <button key={item.label} className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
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
          onClick={handleLogout}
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
