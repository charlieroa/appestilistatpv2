import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Scissors, CalendarDays, Users, Sparkles, ArrowRight, ChevronRight } from "lucide-react";

const steps = [
  {
    icon: Scissors,
    title: "Bienvenido a TuPelukeria",
    subtitle: "Gestiona tu negocio desde la palma de tu mano — tupelukeria.com",
    accent: "brand-gradient",
  },
  {
    icon: CalendarDays,
    title: "Agenda inteligente",
    subtitle: "Organiza tus citas, bloquea horarios y nunca pierdas un cliente",
    accent: "brand-gradient-reverse",
  },
  {
    icon: Users,
    title: "Fichero digital",
    subtitle: "Turnero en tiempo real. Llama, atiende y registra automáticamente",
    accent: "brand-gradient",
  },
  {
    icon: Sparkles,
    title: "Todo listo",
    subtitle: "Comienza a transformar la forma en que trabajas",
    accent: "brand-gradient-reverse",
  },
];

const WizardOnboarding = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();
  const step = steps[current];
  const isLast = current === steps.length - 1;

  const next = () => {
    if (isLast) {
      navigate("/login");
    } else {
      setCurrent((c) => c + 1);
    }
  };

  const skip = () => navigate("/login");

  return (
    <div className="min-h-screen flex flex-col items-center justify-between px-6 py-10 bg-background relative overflow-hidden select-none">
      {/* Animated blobs */}
      <div className="absolute top-[-80px] left-[-60px] w-[280px] h-[280px] rounded-full bg-primary/8 blur-[90px] wizard-blob-1" />
      <div className="absolute bottom-[-60px] right-[-80px] w-[320px] h-[320px] rounded-full bg-secondary/10 blur-[100px] wizard-blob-2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full bg-primary/5 blur-[80px]" />

      {/* Skip */}
      <div className="w-full flex justify-end relative z-10">
        {!isLast && (
          <button onClick={skip} className="text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-1">
            Saltar
          </button>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-xs relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.95 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            {/* Icon container with ring animation */}
            <motion.div
              className="relative mb-10"
              initial={{ scale: 0.5, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            >
              {/* Outer ring */}
              <div className="absolute inset-[-16px] rounded-[28px] border border-primary/20 animate-pulse-brand" />
              {/* Inner ring */}
              <div className="absolute inset-[-6px] rounded-[22px] border border-secondary/30" />
              {/* Icon box */}
              <div className={`w-20 h-20 ${step.accent} rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/15`}>
                <step.icon className="w-9 h-9 text-primary-foreground" />
              </div>
            </motion.div>

            {/* Decorative line */}
            <motion.div
              className="w-12 h-[2px] brand-gradient rounded-full mb-6"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            />

            <motion.h1
              className="text-3xl font-bold text-foreground leading-tight mb-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              {step.title}
            </motion.h1>

            <motion.p
              className="text-muted-foreground text-base leading-relaxed max-w-[260px]"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              {step.subtitle}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom section */}
      <div className="w-full max-w-xs space-y-6 relative z-10">
        {/* Progress dots */}
        <div className="flex justify-center gap-2">
          {steps.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-[6px] rounded-full transition-all duration-300 ${
                i === current
                  ? "w-8 bg-primary"
                  : i < current
                  ? "w-[6px] bg-primary/40"
                  : "w-[6px] bg-muted-foreground/20"
              }`}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* CTA button */}
        <motion.button
          onClick={next}
          className="w-full h-14 brand-gradient rounded-2xl font-semibold text-primary-foreground shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          {isLast ? (
            <>
              Comenzar <Sparkles className="w-5 h-5" />
            </>
          ) : (
            <>
              Siguiente <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default WizardOnboarding;
