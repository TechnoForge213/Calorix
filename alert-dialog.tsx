import { useState } from "react";
import { useFoodStore } from "@/stores/foodStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { X, Minus, Plus, Heart, Loader2 } from "lucide-react";

interface FoodLogDialogProps {
  food: any;
  onClose: () => void;
}

const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast", emoji: "🌅" },
  { value: "lunch", label: "Lunch", emoji: "☀️" },
  { value: "dinner", label: "Dinner", emoji: "🌙" },
  { value: "snack", label: "Snack", emoji: "🍿" },
];

export function FoodLogDialog({ food, onClose }: FoodLogDialogProps) {
  const { logFood, toggleFavorite } = useFoodStore();
  const [servings, setServings] = useState(1);
  const [mealType, setMealType] = useState("snack");
  const [loading, setLoading] = useState(false);

  const calories = Math.round(food.calories_per_serving * servings);
  const protein = Math.round(food.protein_g * servings);
  const carbs = Math.round(food.carbs_g * servings);
  const fats = Math.round(food.fats_g * servings);

  const handleLog = async () => {
    setLoading(true);
    try {
      await logFood(food, servings, mealType);
      toast.success(`Logged ${food.name}!`);
      onClose();
    } catch {
      toast.error("Failed to log food");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <div
        className="w-full max-w-md bg-card rounded-t-3xl p-5 space-y-4 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-foreground text-lg">{food.name}</h3>
            <p className="text-xs text-muted-foreground">
              {food.serving_size}{food.serving_unit} per serving
              {food.brand && ` · ${food.brand}`}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toggleFavorite(food)}
              className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center"
            >
              <Heart className="h-4 w-4 text-destructive" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Servings */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setServings((s) => Math.max(0.5, s - 0.5))}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
          >
            <Minus className="h-4 w-4 text-foreground" />
          </button>
          <div className="text-center">
            <Input
              type="number"
              value={servings}
              onChange={(e) => setServings(Math.max(0.1, Number(e.target.value)))}
              className="w-20 text-center text-2xl font-bold bg-transparent border-none h-auto p-0 font-mono text-foreground"
              step={0.5}
              min={0.1}
            />
            <p className="text-xs text-muted-foreground">servings</p>
          </div>
          <button
            onClick={() => setServings((s) => s + 0.5)}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
          >
            <Plus className="h-4 w-4 text-foreground" />
          </button>
        </div>

        {/* Macros */}
        <div className="grid grid-cols-4 gap-2">
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-foreground font-mono">{calories}</p>
            <p className="text-[10px] text-muted-foreground">kcal</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-primary font-mono">{protein}g</p>
            <p className="text-[10px] text-muted-foreground">Protein</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-warning font-mono">{carbs}g</p>
            <p className="text-[10px] text-muted-foreground">Carbs</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-secondary font-mono">{fats}g</p>
            <p className="text-[10px] text-muted-foreground">Fats</p>
          </div>
        </div>

        {/* Meal Type */}
        <div className="grid grid-cols-4 gap-2">
          {MEAL_TYPES.map((m) => (
            <button
              key={m.value}
              onClick={() => setMealType(m.value)}
              className={`rounded-xl p-2 text-center transition-all text-xs ${
                mealType === m.value
                  ? "bg-primary/20 ring-1 ring-primary text-foreground"
                  : "bg-muted/30 text-muted-foreground"
              }`}
            >
              <span className="text-lg">{m.emoji}</span>
              <p className="mt-0.5 font-medium">{m.label}</p>
            </button>
          ))}
        </div>

        {/* Log Button */}
        <Button
          onClick={handleLog}
          disabled={loading}
          className="w-full h-12 gradient-primary text-primary-foreground font-semibold"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : `Log ${calories} kcal`}
        </Button>
      </div>
    </div>
  );
}
