import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useFoodStore } from "@/stores/foodStore";
import { Flame, TrendingUp, Zap, Trash2 } from "lucide-react";

export default function Index() {
  const { profile } = useAuthStore();
  const { todayLogs, fetchTodayLogs, deleteLog } = useFoodStore();

  useEffect(() => {
    fetchTodayLogs();
  }, []);

  const caloriesConsumed = todayLogs.reduce((sum, l) => sum + Number(l.calories), 0);
  const proteinConsumed = todayLogs.reduce((sum, l) => sum + Number(l.protein_g), 0);
  const carbsConsumed = todayLogs.reduce((sum, l) => sum + Number(l.carbs_g), 0);
  const fatsConsumed = todayLogs.reduce((sum, l) => sum + Number(l.fats_g), 0);

  const calorieTarget = profile?.daily_calorie_target || 2000;
  const progress = Math.min((caloriesConsumed / calorieTarget) * 100, 100);
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="p-4 space-y-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-muted-foreground text-sm">Welcome back,</p>
          <h1 className="text-xl font-bold text-foreground">
            {profile?.display_name || "User"} 👋
          </h1>
        </div>
        <div className="flex items-center gap-1 bg-warning/10 text-warning px-3 py-1.5 rounded-full">
          <Flame className="h-4 w-4" />
          <span className="text-sm font-semibold">{profile?.streak_count || 0}</span>
        </div>
      </div>

      {/* Calorie Ring */}
      <div className="glass rounded-2xl p-6 flex flex-col items-center">
        <div className="relative w-44 h-44">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="70" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
            <circle
              cx="80" cy="80" r="70" fill="none"
              stroke="url(#calorieGradient)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(217, 91%, 60%)" />
                <stop offset="100%" stopColor="hsl(263, 70%, 50%)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-foreground font-mono">{caloriesConsumed}</span>
            <span className="text-xs text-muted-foreground">/ {calorieTarget} kcal</span>
          </div>
        </div>
      </div>

      {/* Macro Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Protein", value: proteinConsumed, target: profile?.protein_target_g || 150, color: "text-primary" },
          { label: "Carbs", value: carbsConsumed, target: profile?.carbs_target_g || 250, color: "text-warning" },
          { label: "Fats", value: fatsConsumed, target: profile?.fats_target_g || 65, color: "text-secondary" },
        ].map((macro) => (
          <div key={macro.label} className="glass rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground">{macro.label}</p>
            <p className={`text-lg font-bold font-mono ${macro.color}`}>{macro.value}</p>
            <p className="text-[10px] text-muted-foreground">/ {macro.target}g</p>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Remaining</p>
            <p className="text-sm font-semibold text-foreground">{Math.max(0, calorieTarget - caloriesConsumed)} kcal</p>
          </div>
        </div>
        <div className="glass rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
            <Zap className="h-5 w-5 text-secondary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Meals</p>
            <p className="text-sm font-semibold text-foreground">{todayLogs.length} logged</p>
          </div>
        </div>
      </div>

      {/* Today's Log */}
      {todayLogs.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Today</h2>
          {todayLogs.map((log) => (
            <div key={log.id} className="glass rounded-xl p-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{log.food_name}</p>
                <p className="text-xs text-muted-foreground">
                  {log.calories} kcal · {log.servings} serving · {log.meal_type}
                </p>
              </div>
              <button
                onClick={() => deleteLog(log.id)}
                className="w-8 h-8 rounded-full hover:bg-destructive/10 flex items-center justify-center"
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
