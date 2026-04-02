import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { Flame, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  calculateBMR,
  calculateTDEE,
  calculateCalorieTarget,
  calculateMacros,
  ACTIVITY_LEVELS,
  GOALS,
  EXPERIENCE_LEVELS,
  type UserMetrics,
} from "@/lib/nutrition";

const TOTAL_STEPS = 5;

export default function Onboarding() {
  const { user, profile, fetchProfile } = useAuthStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    gender: "" as "" | "male" | "female",
    age: "",
    weight_kg: "",
    height_cm: "",
    activity_level: "moderate",
    goal: "maintain",
    experience_level: "beginner",
  });

  if (!user) return <Navigate to="/auth" replace />;
  if (profile?.onboarding_completed) return <Navigate to="/" replace />;

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const canProceed = () => {
    switch (step) {
      case 1: return !!form.gender;
      case 2: return !!form.age && !!form.weight_kg && !!form.height_cm;
      case 3: return !!form.activity_level;
      case 4: return !!form.goal && !!form.experience_level;
      case 5: return true;
      default: return false;
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const metrics: UserMetrics = {
        age: Number(form.age),
        weight_kg: Number(form.weight_kg),
        height_cm: Number(form.height_cm),
        gender: form.gender as "male" | "female",
        activity_level: form.activity_level as UserMetrics["activity_level"],
        goal: form.goal as UserMetrics["goal"],
        experience_level: form.experience_level as UserMetrics["experience_level"],
      };

      const bmr = calculateBMR(metrics);
      const tdee = calculateTDEE(bmr, metrics.activity_level);
      const calorieTarget = calculateCalorieTarget(tdee, metrics.goal);
      const macros = calculateMacros(calorieTarget, metrics.goal, metrics.experience_level);

      const { error } = await supabase
        .from("profiles")
        .update({
          age: metrics.age,
          weight_kg: metrics.weight_kg,
          height_cm: metrics.height_cm,
          gender: metrics.gender,
          activity_level: metrics.activity_level,
          goal: metrics.goal,
          experience_level: metrics.experience_level,
          bmr,
          tdee,
          daily_calorie_target: calorieTarget,
          protein_target_g: macros.protein_g,
          carbs_target_g: macros.carbs_g,
          fats_target_g: macros.fats_g,
          onboarding_completed: true,
        })
        .eq("user_id", user.id);

      if (error) throw error;

      // Request permissions
      try {
        if (navigator.mediaDevices) {
          await navigator.mediaDevices.getUserMedia({ video: true }).then((s) => s.getTracks().forEach((t) => t.stop()));
        }
      } catch {}
      try {
        if ("Notification" in window) {
          await Notification.requestPermission();
        }
      } catch {}

      await fetchProfile();
      toast.success("You're all set! 🎉");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const metrics: UserMetrics | null =
    form.gender && form.age && form.weight_kg && form.height_cm
      ? {
          age: Number(form.age),
          weight_kg: Number(form.weight_kg),
          height_cm: Number(form.height_cm),
          gender: form.gender as "male" | "female",
          activity_level: form.activity_level as UserMetrics["activity_level"],
          goal: form.goal as UserMetrics["goal"],
          experience_level: form.experience_level as UserMetrics["experience_level"],
        }
      : null;

  const bmr = metrics ? calculateBMR(metrics) : 0;
  const tdee = metrics ? calculateTDEE(bmr, metrics.activity_level) : 0;
  const calorieTarget = metrics ? calculateCalorieTarget(tdee, metrics.goal) : 0;
  const macros = metrics ? calculateMacros(calorieTarget, metrics.goal, metrics.experience_level) : null;

  return (
    <div className="min-h-screen bg-background flex flex-col p-4 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Flame className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold gradient-text text-lg">Calorix</span>
        </div>
        <span className="text-sm text-muted-foreground">{step}/{TOTAL_STEPS}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-muted rounded-full mb-6">
        <div
          className="h-full gradient-primary rounded-full transition-all duration-500"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      {/* Steps */}
      <div className="flex-1 space-y-6">
        {step === 1 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-xl font-bold text-foreground">What's your gender?</h2>
            <p className="text-sm text-muted-foreground">Used to calculate your metabolism accurately</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "male", label: "Male", emoji: "👨" },
                { value: "female", label: "Female", emoji: "👩" },
              ].map((g) => (
                <button
                  key={g.value}
                  onClick={() => update("gender", g.value)}
                  className={`glass rounded-2xl p-6 text-center transition-all ${
                    form.gender === g.value
                      ? "ring-2 ring-primary bg-primary/10"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <span className="text-3xl">{g.emoji}</span>
                  <p className="mt-2 font-medium text-foreground">{g.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-xl font-bold text-foreground">Your body metrics</h2>
            <p className="text-sm text-muted-foreground">We'll use this to calculate your daily needs</p>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-foreground/80 text-sm">Age</Label>
                <Input
                  type="number"
                  placeholder="25"
                  value={form.age}
                  onChange={(e) => update("age", e.target.value)}
                  className="bg-muted/50 border-border/50 h-12"
                  min={10}
                  max={100}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-foreground/80 text-sm">Weight (kg)</Label>
                <Input
                  type="number"
                  placeholder="70"
                  value={form.weight_kg}
                  onChange={(e) => update("weight_kg", e.target.value)}
                  className="bg-muted/50 border-border/50 h-12"
                  min={20}
                  max={300}
                  step={0.1}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-foreground/80 text-sm">Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="175"
                  value={form.height_cm}
                  onChange={(e) => update("height_cm", e.target.value)}
                  className="bg-muted/50 border-border/50 h-12"
                  min={100}
                  max={250}
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-xl font-bold text-foreground">Activity level</h2>
            <p className="text-sm text-muted-foreground">How active are you on a typical week?</p>
            <div className="space-y-2">
              {ACTIVITY_LEVELS.map((a) => (
                <button
                  key={a.value}
                  onClick={() => update("activity_level", a.value)}
                  className={`w-full glass rounded-xl p-4 text-left transition-all ${
                    form.activity_level === a.value
                      ? "ring-2 ring-primary bg-primary/10"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <p className="font-medium text-foreground">{a.label}</p>
                  <p className="text-xs text-muted-foreground">{a.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-xl font-bold text-foreground">Your fitness goal</h2>
            <div className="space-y-2">
              {GOALS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => update("goal", g.value)}
                  className={`w-full glass rounded-xl p-4 text-left transition-all ${
                    form.goal === g.value
                      ? "ring-2 ring-primary bg-primary/10"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <p className="font-medium text-foreground">{g.label}</p>
                  <p className="text-xs text-muted-foreground">{g.desc}</p>
                </button>
              ))}
            </div>

            <h3 className="text-lg font-bold text-foreground pt-2">Experience level</h3>
            <div className="space-y-2">
              {EXPERIENCE_LEVELS.map((e) => (
                <button
                  key={e.value}
                  onClick={() => update("experience_level", e.value)}
                  className={`w-full glass rounded-xl p-4 text-left transition-all ${
                    form.experience_level === e.value
                      ? "ring-2 ring-primary bg-primary/10"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <p className="font-medium text-foreground">{e.label}</p>
                  <p className="text-xs text-muted-foreground">{e.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && metrics && macros && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-xl font-bold text-foreground">Your personalized plan</h2>
            <p className="text-sm text-muted-foreground">Based on your metrics, here's what we recommend</p>

            <div className="glass rounded-2xl p-5 space-y-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Daily Calorie Target</p>
                <p className="text-4xl font-bold gradient-text font-mono">{calorieTarget}</p>
                <p className="text-xs text-muted-foreground">kcal per day</p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Protein</p>
                  <p className="text-lg font-bold text-primary font-mono">{macros.protein_g}g</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Carbs</p>
                  <p className="text-lg font-bold text-warning font-mono">{macros.carbs_g}g</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Fats</p>
                  <p className="text-lg font-bold text-secondary font-mono">{macros.fats_g}g</p>
                </div>
              </div>
            </div>

            <div className="glass rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">BMR</span>
                <span className="text-foreground font-mono">{bmr} kcal</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">TDEE</span>
                <span className="text-foreground font-mono">{tdee} kcal</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Goal Adjustment</span>
                <span className="text-foreground font-mono">{calorieTarget - tdee > 0 ? "+" : ""}{calorieTarget - tdee} kcal</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4 pb-2">
        {step > 1 && (
          <Button
            variant="ghost"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1 h-12 text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
        )}
        {step < TOTAL_STEPS ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
            className="flex-1 h-12 gradient-primary text-primary-foreground font-semibold"
          >
            Continue <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            disabled={loading}
            className="flex-1 h-12 gradient-primary text-primary-foreground font-semibold"
          >
            {loading ? "Setting up..." : <>Get Started <Check className="h-4 w-4 ml-2" /></>}
          </Button>
        )}
      </div>
    </div>
  );
}
