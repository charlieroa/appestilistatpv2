import { ReactNode } from "react";
import BottomNav from "@/components/BottomNav";

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
}

const AppLayout = ({ children, title }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {title && (
        <header className="sticky top-0 z-30 px-5 pt-4 pb-3 bg-background/80 backdrop-blur-xl border-b border-border/30">
          <h1 className="text-xl font-bold brand-text">{title}</h1>
        </header>
      )}
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>
      <BottomNav />
    </div>
  );
};

export default AppLayout;
