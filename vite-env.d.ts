import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useFoodStore } from "@/stores/foodStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowLeft, Heart, Clock, Star, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FoodLogDialog } from "@/components/food/FoodLogDialog";

export default function FoodSearch() {
  const navigate = useNavigate();
  const {
    searchResults,
    recentFoods,
    favorites,
    searchLoading,
    searchFoods,
    fetchRecentFoods,
    fetchFavorites,
  } = useFoodStore();

  const [query, setQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"search" | "recent" | "favorites">("search");

  useEffect(() => {
    fetchRecentFoods();
    fetchFavorites();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) searchFoods(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>
          <h1 className="text-lg font-bold text-foreground">Search Food</h1>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search foods, brands, dishes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 bg-muted/50 border-border/50 h-12"
            autoFocus
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted/30 rounded-lg p-1">
          {[
            { key: "search" as const, label: "Search", icon: Search },
            { key: "recent" as const, label: "Recent", icon: Clock },
            { key: "favorites" as const, label: "Favorites", icon: Star },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-colors ${
                activeTab === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2 pb-20">
        {activeTab === "search" && (
          <>
            {searchLoading && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
            {!searchLoading && query.length >= 2 && searchResults.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground text-sm">No foods found for "{query}"</p>
                <Button
                  variant="ghost"
                  className="mt-2 text-primary"
                  onClick={() => navigate("/food/create")}
                >
                  <Plus className="h-4 w-4 mr-1" /> Create custom food
                </Button>
              </div>
            )}
            {searchResults.map((food) => (
              <FoodCard key={food.id} food={food} onSelect={() => setSelectedFood(food)} />
            ))}
          </>
        )}

        {activeTab === "recent" && (
          <>
            {recentFoods.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">No recent foods yet</p>
            ) : (
              recentFoods.map((log) => (
                <div
                  key={log.id}
                  className="glass rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-foreground text-sm">{log.food_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.calories} kcal · {log.servings} serving(s)
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize">{log.meal_type}</span>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === "favorites" && (
          <>
            {favorites.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">No favorites yet</p>
            ) : (
              favorites.map((food) => (
                <FoodCard key={food.id} food={food} onSelect={() => setSelectedFood(food)} />
              ))
            )}
          </>
        )}
      </div>

      {selectedFood && (
        <FoodLogDialog food={selectedFood} onClose={() => setSelectedFood(null)} />
      )}
    </div>
  );
}

function FoodCard({ food, onSelect }: { food: any; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="w-full glass rounded-xl p-3 flex items-center gap-3 hover:bg-muted/40 transition-colors text-left"
    >
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-lg">
        🍽️
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground text-sm truncate">{food.name}</p>
        <p className="text-xs text-muted-foreground">
          {food.calories_per_serving} kcal · {food.serving_size}{food.serving_unit}
          {food.brand && ` · ${food.brand}`}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-primary font-mono">{food.protein_g}p</p>
        <p className="text-xs text-warning font-mono">{food.carbs_g}c</p>
        <p className="text-xs text-secondary font-mono">{food.fats_g}f</p>
      </div>
    </button>
  );
}
