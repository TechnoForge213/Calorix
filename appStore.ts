import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Loader2, Keyboard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FoodLogDialog } from "@/components/food/FoodLogDialog";

export default function BarcodeScanner() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLDivElement>(null);
  const [scanning, setScanning] = useState(true);
  const [manualMode, setManualMode] = useState(false);
  const [manualBarcode, setManualBarcode] = useState("");
  const [loading, setLoading] = useState(false);
  const [foundFood, setFoundFood] = useState<any>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let quaggaLoaded = false;

    const startScanner = async () => {
      try {
        // Dynamically import QuaggaJS
        const Quagga = (await import("@ericblade/quagga2")).default;
        quaggaLoaded = true;

        Quagga.init(
          {
            inputStream: {
              type: "LiveStream" as const,
              target: videoRef.current!,
              constraints: {
                facingMode: "environment",
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
            },
            decoder: {
              readers: [
                "ean_reader",
                "ean_8_reader",
                "upc_reader",
                "upc_e_reader",
                "code_128_reader",
              ],
            },
            locate: true,
          },
          (err: any) => {
            if (err) {
              console.error("Quagga init error:", err);
              setManualMode(true);
              return;
            }
            Quagga.start();
          }
        );

        Quagga.onDetected(async (result: any) => {
          const code = result.codeResult.code;
          if (code) {
            Quagga.stop();
            setScanning(false);
            await lookupBarcode(code);
          }
        });
      } catch {
        setManualMode(true);
      }
    };

    if (scanning && !manualMode) {
      startScanner();
    }

    return () => {
      if (quaggaLoaded) {
        import("@ericblade/quagga2").then(({ default: Quagga }) => {
          try { Quagga.stop(); } catch {}
        });
      }
    };
  }, [scanning, manualMode]);

  const lookupBarcode = async (code: string) => {
    setLoading(true);
    try {
      // Check local DB first
      const { data: localFood } = await supabase
        .from("foods")
        .select("*")
        .eq("barcode", code)
        .maybeSingle();

      if (localFood) {
        setFoundFood(localFood);
        setLoading(false);
        return;
      }

      // Check custom foods
      const { data: customFood } = await supabase
        .from("custom_foods")
        .select("*")
        .eq("barcode", code)
        .maybeSingle();

      if (customFood) {
        setFoundFood({ ...customFood, is_custom: true });
        setLoading(false);
        return;
      }

      // Try Open Food Facts API
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${code}.json`);
      const data = await res.json();

      if (data.status === 1 && data.product) {
        const p = data.product;
        const n = p.nutriments || {};
        const food = {
          id: crypto.randomUUID(),
          name: p.product_name || "Unknown Product",
          brand: p.brands || null,
          serving_size: Number(p.serving_quantity) || 100,
          serving_unit: "g",
          calories_per_serving: Math.round(n["energy-kcal_100g"] || n["energy-kcal"] || 0),
          protein_g: Math.round(n.proteins_100g || 0),
          carbs_g: Math.round(n.carbohydrates_100g || 0),
          fats_g: Math.round(n.fat_100g || 0),
          fiber_g: Math.round(n.fiber_100g || 0),
          barcode: code,
          source: "openfoodfacts",
        };
        setFoundFood(food);
      } else {
        toast.error("Product not found. Try creating it manually.");
        navigate("/food/create");
      }
    } catch {
      toast.error("Lookup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      lookupBarcode(manualBarcode.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full glass flex items-center justify-center">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <h1 className="text-lg font-bold text-foreground">Scan Barcode</h1>
        <div className="flex-1" />
        <button
          onClick={() => setManualMode(!manualMode)}
          className="w-10 h-10 rounded-full glass flex items-center justify-center"
        >
          <Keyboard className="h-5 w-5 text-foreground" />
        </button>
      </div>

      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/80">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {manualMode ? (
        <div className="flex items-center justify-center min-h-screen p-4">
          <form onSubmit={handleManualSubmit} className="w-full max-w-sm space-y-4">
            <h2 className="text-lg font-bold text-foreground">Enter Barcode</h2>
            <Input
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Enter barcode number"
              className="bg-muted/50 border-border/50 h-12"
              autoFocus
            />
            <Button
              type="submit"
              disabled={loading || !manualBarcode.trim()}
              className="w-full h-12 gradient-primary text-primary-foreground"
            >
              Look Up
            </Button>
          </form>
        </div>
      ) : (
        <div className="relative w-full h-screen">
          <div ref={videoRef} className="w-full h-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-40 border-2 border-primary rounded-2xl opacity-50" />
          </div>
          <p className="absolute bottom-8 left-0 right-0 text-center text-sm text-muted-foreground">
            Point camera at barcode
          </p>
        </div>
      )}

      {foundFood && (
        <FoodLogDialog food={foundFood} onClose={() => { setFoundFood(null); navigate(-1); }} />
      )}
    </div>
  );
}
