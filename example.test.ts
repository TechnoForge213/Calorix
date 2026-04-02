import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Edit3, Loader2, AlertTriangle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useFoodStore } from "@/stores/foodStore";
import { toast } from "sonner";

interface FoodItem {
  name: string;
  portion: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  confidence: number;
}

interface AnalysisResult {
  items: FoodItem[];
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fats_g: number;
  meal_description: string;
}

export default function FoodAnalysis() {
  const location = useLocation();
  const navigate = useNavigate();
  const { fetchTodayLogs } = useFoodStore();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [mealType, setMealType] = useState("lunch");
  const [saving, setSaving] = useState(false);

  const { imageBase64, textInput } = (location.state as any) || {};

  useEffect(() => {
    if (!imageBase64 && !textInput) {
      navigate("/food/add");
      return;
    }
    analyzeFood();
  }, []);

  const analyzeFood = async () => {
    setLoading(true);
    try {
      const body = imageBase64
        ? { type: "image", imageBase64 }
        : { type: "text", text: textInput };

      const { data, error } = await supabase.functions.invoke("analyze-food", { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data as AnalysisResult);
    } catch (e: any) {
      toast.error(e.message || "Analysis failed");
      navigate("/food/add");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (index: number, field: keyof FoodItem, value: string | number) => {
    if (!result) return;
    const items = [...result.items];
    items[index] = { ...items[index], [field]: value };
    const totals = items.reduce(
      (acc, i) => ({
        cal: acc.cal + Number(i.calories),
        p: acc.p + Number(i.protein_g),
        c: acc.c + Number(i.carbs_g),
        f: acc.f + Number(i.fats_g),
      }),
      { cal: 0, p: 0, c: 0, f: 0 }
    );
    setResult({
      ...result,
      items,
      total_calories: totals.cal,
      total_protein_g: totals.p,
      total_carbs_g: totals.c,
      total_fats_g: totals.f,
    });
  };

  const removeItem = (index: number) => {
    if (!result) return;
    const items = result.items.filter((_, i) => i !== index);
    const totals = items.reduce(
      (acc, i) => ({ cal: acc.cal + i.calories, p: acc.p + i.protein_g, c: acc.c + i.carbs_g, f: acc.f + i.fats_g }),
      { cal: 0, p: 0, c: 0, f: 0 }
    );
    setResult({ ...result, items, total_calories: totals.cal, total_protein_g: totals.p, total_carbs_g: totals.c, total_fats_g: totals.f });
  };

  const addItem = () => {
    if (!result) return;
    setResult({
      ...result,
      items: [...result.items, { name: "New item", portion: "1 serving", calories: 0, protein_g: 0, carbs_g: 0, fats_g: 0, confidence: 100 }],
    });
    setEditingIndex(result.items.length);
  };

  const confirmLog = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const entries = result.items.map((item) => ({
        user_id: user.id,
        food_name: item.name,
        meal_type: mealType,
        servings: 1,
        serving_size: 100,
        serving_unit: "g",
        calories: Math.round(item.calories),
        protein_g: Math.round(item.protein_g),
        carbs_g: Math.round(item.carbs_g),
        fats_g: Math.round(item.fats_g),
        source: imageBase64 ? "ai_image" : "ai_text",
      }));

      const { error } = await supabase.from("food_logs").insert(entries);
      if (error) throw error;

      await fetchTodayLogs();
      toast.success("Food logged successfully!");
      navigate("/");
    } catch (e: any) {
      toast.error(e.message || "Failed to log food");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-muted-foreground">Analyzing your food...</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-4 max-w-lg mx-auto space-y-4">
        <h1 className="text-xl font-bold text-foreground">Analysis Results</h1>
        <p className="text-sm text-muted-foreground">{result.meal_description}</p>

        {/* Total Summary */}
        <div className="glass rounded-2xl p-4">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div>
              <p className="text-lg font-bold text-primary font-mono">{Math.round(result.total_calories)}</p>
              <p className="text-[10px] text-muted-foreground">kcal</p>
            </div>
            <div>
              <p className="text-lg font-bold text-success font-mono">{Math.round(result.total_protein_g)}g</p>
              <p className="text-[10px] text-muted-foreground">Protein</p>
            </div>
            <div>
              <p className="text-lg font-bold text-warning font-mono">{Math.round(result.total_carbs_g)}g</p>
              <p className="text-[10px] text-muted-foreground">Carbs</p>
            </div>
            <div>
              <p className="text-lg font-bold text-secondary font-mono">{Math.round(result.total_fats_g)}g</p>
              <p className="text-[10px] text-muted-foreground">Fats</p>
            </div>
          </div>
        </div>

        {/* Meal Type */}
        <Select value={mealType} onValueChange={setMealType}>
          <SelectTrigger className="glass border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="breakfast">Breakfast</SelectItem>
            <SelectItem value="lunch">Lunch</SelectItem>
            <SelectItem value="dinner">Dinner</SelectItem>
            <SelectItem value="snack">Snack</SelectItem>
          </SelectContent>
        </Select>

        {/* Food Items */}
        <div className="space-y-2">
          {result.items.map((item, idx) => (
            <div key={idx} className="glass rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {editingIndex === idx ? (
                    <Input
                      value={item.name}
                      onChange={(e) => updateItem(idx, "name", e.target.value)}
                      className="h-7 text-sm"
                    />
                  ) : (
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      item.confidence >= 80 ? "bg-success/20 text-success" :
                      item.confidence >= 50 ? "bg-warning/20 text-warning" :
                      "bg-destructive/20 text-destructive"
                    }`}
                  >
                    {item.confidence}%
                  </span>
                  <button onClick={() => setEditingIndex(editingIndex === idx ? null : idx)}>
                    <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <button onClick={() => removeItem(idx)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              </div>

              {editingIndex === idx && (
                <div className="grid grid-cols-4 gap-2">
                  {(["calories", "protein_g", "carbs_g", "fats_g"] as const).map((f) => (
                    <div key={f}>
                      <label className="text-[10px] text-muted-foreground capitalize">{f.replace("_g", "")}</label>
                      <Input
                        type="number"
                        value={item[f]}
                        onChange={(e) => updateItem(idx, f, Number(e.target.value))}
                        className="h-7 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

              {editingIndex !== idx && (
                <div className="flex gap-3 text-[10px] text-muted-foreground">
                  <span>{item.portion}</span>
                  <span>{item.calories} kcal</span>
                  <span>P:{item.protein_g}g</span>
                  <span>C:{item.carbs_g}g</span>
                  <span>F:{item.fats_g}g</span>
                </div>
              )}

              {item.confidence < 60 && (
                <div className="flex items-center gap-1 text-[10px] text-warning">
                  <AlertTriangle className="h-3 w-3" />
                  Low confidence — please verify
                </div>
              )}
            </div>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={addItem}>
          <Plus className="h-4 w-4 mr-2" /> Add Missing Item
        </Button>

        <Button
          className="w-full gradient-primary text-primary-foreground h-12 text-base"
          onClick={confirmLog}
          disabled={saving}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
          Confirm & Log
        </Button>
      </div>
    </div>
  );
}
