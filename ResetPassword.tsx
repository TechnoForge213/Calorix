import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { AuthForm } from "@/components/auth/AuthForm";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Flame } from "lucide-react";

type AuthView = "login" | "signup" | "forgot";

export default function Auth() {
  const { user, profile } = useAuthStore();
  const [view, setView] = useState<AuthView>("login");

  if (user) {
    if (profile && !profile.onboarding_completed) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/25">
            <Flame className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">Calorix</h1>
          <p className="text-sm text-muted-foreground">
            AI-powered nutrition tracking
          </p>
        </div>

        {/* Form */}
        <div className="glass rounded-2xl p-6">
          {view === "forgot" ? (
            <ForgotPasswordForm onBack={() => setView("login")} />
          ) : (
            <AuthForm
              mode={view}
              onToggleMode={() => setView(view === "login" ? "signup" : "login")}
              onForgotPassword={() => setView("forgot")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
