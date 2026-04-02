import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { useAppStore } from "@/stores/appStore";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";

import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import Index from "./pages/Index";
import Analytics from "./pages/Analytics";
import History from "./pages/History";
import Profile from "./pages/Profile";
import FoodAdd from "./pages/FoodAdd";
import FoodSearch from "./pages/FoodSearch";
import FoodCamera from "./pages/FoodCamera";
import FoodAnalysis from "./pages/FoodAnalysis";
import CreateFood from "./pages/CreateFood";
import BarcodeScanner from "./pages/BarcodeScanner";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setSession, setLoading, fetchProfile } = useAuthStore();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) setTimeout(() => fetchProfile(), 0);
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile();
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const setOnline = () => useAppStore.getState().setIsOnline(true);
    const setOffline = () => useAppStore.getState().setIsOnline(false);
    window.addEventListener("online", setOnline);
    window.addEventListener("offline", setOffline);
    return () => {
      window.removeEventListener("online", setOnline);
      window.removeEventListener("offline", setOffline);
    };
  }, []);

  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/onboarding" element={<Onboarding />} />

            <Route path="/" element={<ProtectedRoute requireOnboarding><AppLayout><Index /></AppLayout></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute requireOnboarding><AppLayout><Analytics /></AppLayout></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute requireOnboarding><AppLayout><History /></AppLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute requireOnboarding><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
            <Route path="/food/add" element={<ProtectedRoute requireOnboarding><AppLayout><FoodAdd /></AppLayout></ProtectedRoute>} />
            <Route path="/food/search" element={<ProtectedRoute requireOnboarding><FoodSearch /></ProtectedRoute>} />
            <Route path="/food/camera" element={<ProtectedRoute requireOnboarding><FoodCamera /></ProtectedRoute>} />
            <Route path="/food/analysis" element={<ProtectedRoute requireOnboarding><FoodAnalysis /></ProtectedRoute>} />
            <Route path="/food/create" element={<ProtectedRoute requireOnboarding><CreateFood /></ProtectedRoute>} />
            <Route path="/food/barcode" element={<ProtectedRoute requireOnboarding><BarcodeScanner /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
