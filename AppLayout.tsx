import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";

interface ForgotPasswordFormProps {
  onBack: () => void;
}

export function ForgotPasswordForm({ onBack }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
      toast.success("Password reset email sent!");
    } catch (error: any) {
      toast.error(error.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full gradient-primary flex items-center justify-center">
          <Mail className="h-8 w-8 text-primary-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Check Your Email</h3>
        <p className="text-sm text-muted-foreground">
          We sent a password reset link to <strong className="text-foreground">{email}</strong>
        </p>
        <Button variant="ghost" onClick={onBack} className="text-primary">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Sign In
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="mr-1 h-4 w-4" /> Back
      </button>

      <div>
        <h3 className="text-lg font-semibold text-foreground">Reset Password</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Enter your email and we'll send you a reset link.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reset-email" className="text-foreground/80 text-sm">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="reset-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-10 bg-muted/50 border-border/50 focus:border-primary h-12"
            required
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-12 gradient-primary text-primary-foreground font-semibold"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send Reset Link"}
      </Button>
    </form>
  );
}
