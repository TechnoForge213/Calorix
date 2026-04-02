import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Tooltip } from "recharts";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { TrendingUp, Target, Flame } from "lucide-react";

interface DayData {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export default function Analytics() {
  const { profile } = useAuthStore();
  const [weekData, setWeekData] = useState<DayData[]>([]);
  const [todayMacros, setTodayMacros] = useState({ protein: 0, carbs: 0, fats: 0 });
  const [avgCalories, setAvgCalories] = useState(0);
  const [goalHits, setGoalHits] = useState(0);

  useEffect(() => {
    fetchWeekData();
  }, []);

  const fetchWeekData = async () => {
    const days: DayData[] = [];
    let totalCal = 0;
    let hits = 0;
    const target = profile?.daily_calorie_target || 2000;

    for (let i = 6; i >= 0; i--) {
      const day = subDays(new Date(), i);
      const { data } = await supabase
        .from("food_logs")
        .select("calories, protein_g, carbs_g, fats_g")
        .gte("logged_at", startOfDay(day).toISOString())
        .lte("logged_at", endOfDay(day).toISOString());

      const cals = (data || []).reduce((s, r) => s + Number(r.calories), 0);
      const p = (data || []).reduce((s, r) => s + Number(r.protein_g), 0);
      const c = (data || []).reduce((s, r) => s + Number(r.carbs_g), 0);
      const f = (data || []).reduce((s, r) => s + Number(r.fats_g), 0);

      days.push({ date: format(day, "EEE"), calories: cals, protein: p, carbs: c, fats: f });
      totalCal += cals;
      if (cals > 0 && Math.abs(cals - target) / target < 0.15) hits++;

      if (i === 0) setTodayMacros({ protein: p, carbs: c, fats: f });
    }

    setWeekData(days);
    setAvgCalories(Math.round(totalCal / 7));
    setGoalHits(hits);
  };

  const target = profile?.daily_calorie_target || 2000;
  const macroData = [
    { name: "Protein", value: todayMacros.protein, color: "hsl(217, 91%, 60%)" },
    { name: "Carbs", value: todayMacros.carbs, color: "hsl(45, 93%, 47%)" },
    { name: "Fats", value: todayMacros.fats, color: "hsl(263, 70%, 50%)" },
  ];

  return (
    <div className="p-4 max-w-lg mx-auto space-y-5 pb-24">
      <h1 className="text-xl font-bold text-foreground">Analytics</h1>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass rounded-xl p-3 text-center">
          <TrendingUp className="h-5 w-5 text-primary mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground font-mono">{avgCalories}</p>
          <p className="text-[10px] text-muted-foreground">Avg kcal/day</p>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <Target className="h-5 w-5 text-success mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground font-mono">{goalHits}/7</p>
          <p className="text-[10px] text-muted-foreground">Goal days</p>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <Flame className="h-5 w-5 text-warning mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground font-mono">{profile?.streak_count || 0}</p>
          <p className="text-[10px] text-muted-foreground">Streak</p>
        </div>
      </div>

      {/* Weekly Calories Bar Chart */}
      <div className="glass rounded-2xl p-4">
        <h2 className="text-sm font-semibold text-foreground mb-3">Weekly Calories</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weekData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Bar dataKey="calories" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Macro Breakdown Pie */}
      <div className="glass rounded-2xl p-4">
        <h2 className="text-sm font-semibold text-foreground mb-3">Today's Macros</h2>
        <div className="flex items-center gap-4">
          <ResponsiveContainer width={120} height={120}>
            <PieChart>
              <Pie data={macroData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" strokeWidth={0}>
                {macroData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2">
            {macroData.map((m) => (
              <div key={m.name} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: m.color }} />
                <span className="text-xs text-muted-foreground">{m.name}</span>
                <span className="text-xs font-semibold text-foreground font-mono">{m.value}g</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Trend Line */}
      <div className="glass rounded-2xl p-4">
        <h2 className="text-sm font-semibold text-foreground mb-3">Protein Trend</h2>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={weekData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="protein" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={{ fill: "hsl(217, 91%, 60%)" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
