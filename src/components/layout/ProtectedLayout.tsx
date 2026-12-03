import { Navigate, Outlet, useLocation } from "react-router-dom";
import { BrandLogo } from "@/components/ui-kit/BrandLogo";
import { useAuth } from "@/features/auth/AuthContext";
import { Navbar } from "./Navbar";
import { MobileBottomNav } from "./MobileBottomNav";
import { cn } from "@/lib/utils";

export function ProtectedLayout() {
  const { user, isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const isChatRoom = pathname.startsWith("/chat/");

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <BrandLogo className="w-12 h-12 animate-pulse rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        isChatRoom ? "h-[100dvh] overflow-hidden" : "min-h-screen pb-24 md:pb-12"
      )}
    >
      <Navbar />
      <main
        className={cn(
          "flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6",
          isChatRoom ? "pt-2 pb-16 md:pb-4 overflow-hidden" : "pt-6"
        )}
      >
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  );
}