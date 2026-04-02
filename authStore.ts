import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function CreateFood() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brand: "",
    serving_size: "100",
    serving_unit: "g",
    calories_per_serving: "",
    protein_g: "",
    carbs_g: "",
    fats_g: "",
    fiber_g: "",
    barcode: "",
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("custom_foods").insert({
        user_id: user.id,
        name: form.name,
        brand: form.brand || null,
        serving_size: Number(form.serving_size),
        serving_unit: form.serving_unit,
        calories_per_serving: Number(form.calories_per_serving),
        protein_g: Number(form.protein_g) || 0,
        carbs_g: Number(form.carbs_g) || 0,
        fats_g: Number(form.fats_g) || 0,
        fiber_g: Number(form.fiber_g) || 0,
        barcode: form.barcode || null,
      });

      if (error) throw error;
      toast.success("Custom food created!");
      navigate(-1);
    } catch (error: any) {
      toast.error(error.message || "Failed to create food");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <h1 className="text-lg font-bold text-foreground">Create Custom Food</h1>
      </div>

      <form onSubmit={handleCreate} className="space-y-4">
        <div className="space-y-1">
          <Label className="text-foreground/80 text-sm">Food Name *</Label>
          <Input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Homemade Dal Tadka"
            className="bg-muted/50 border-border/50 h-12"
            required
          />
        </div>

        <div className="space-y-1">
          <Label className="text-foreground/80 text-sm">Brand (optional)</Label>
          <Input
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            placeholder="e.g. Homemade"
            className="bg-muted/50 border-border/50 h-12"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-foreground/80 text-sm">Serving Size *</Label>
            <Input
              type="number"
              value={form.serving_size}
              onChange={(e) => update("serving_size", e.target.value)}
              className="bg-muted/50 border-border/50 h-12"
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-foreground/80 text-sm">Unit</Label>
            <select
              value={form.serving_unit}
              onChange={(e) => update("serving_unit", e.target.value)}
              className="w-full h-12 rounded-md bg-muted/50 border border-border/50 px-3 text-foreground text-sm"
            >
              <option value="g">grams (g)</option>
              <option value="ml">milliliters (ml)</option>
              <option value="cup">cup</option>
              <option value="tbsp">tablespoon</option>
              <option value="piece">piece</option>
              <option value="serving">serving</option>
            </select>
          </div>
        </div>

        <div className="glass rounded-xl p-4 space-y-3">
          <p className="text-sm font-medium text-foreground">Nutrition per serving</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-foreground/80 text-xs">Calories (kcal) *</Label>
              <Input
                type="number"
                value={form.calories_per_serving}
                onChange={(e) => update("calories_per_serving", e.target.value)}
                className="bg-muted/50 border-border/50 h-10"
                required
              />
            </div>
            <div className="space-y-1">
              <Label className="text-foreground/80 text-xs">Protein (g)</Label>
              <Input
                type="number"
                value={form.protein_g}
                onChange={(e) => update("protein_g", e.target.value)}
                className="bg-muted/50 border-border/50 h-10"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-foreground/80 text-xs">Carbs (g)</Label>
              <Input
                type="number"
                value={form.carbs_g}
                onChange={(e) => update("carbs_g", e.target.value)}
                className="bg-muted/50 border-border/50 h-10"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-foreground/80 text-xs">Fats (g)</Label>
              <Input
                type="number"
                value={form.fats_g}
                onChange={(e) => update("fats_g", e.target.value)}
                className="bg-muted/50 border-border/50 h-10"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-foreground/80 text-sm">Barcode (optional)</Label>
          <Input
            value={form.barcode}
            onChange={(e) => update("barcode", e.target.value)}
            placeholder="Enter barcode number"
            className="bg-muted/50 border-border/50 h-12"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 gradient-primary text-primary-foreground font-semibold"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Food"}
        </Button>
      </form>
    </div>
  );
}
