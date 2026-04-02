import { useState } from "react";
import { Camera, Mic, Type, Barcode } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { VoiceInput } from "@/components/food/VoiceInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const addOptions = [
  { icon: Camera, label: "Camera", desc: "Scan your food", action: "camera", color: "text-primary" },
  { icon: Type, label: "Text", desc: "Type what you ate", action: "text", color: "text-success" },
  { icon: Mic, label: "Voice", desc: "Say what you ate", action: "voice", color: "text-secondary" },
  { icon: Barcode, label: "Barcode", desc: "Scan a product", action: "barcode", color: "text-warning" },
];

export default function FoodAdd() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");

  const handleOption = (action: string) => {
    if (action === "camera") navigate("/food/camera");
    else if (action === "barcode") navigate("/food/barcode");
    else setMode(action);
  };

  const analyzeText = () => {
    if (!textInput.trim()) return;
    navigate("/food/analysis", { state: { textInput } });
  };

  return (
    <div className="p-4 max-w-lg mx-auto space-y-6">
      <h1 className="text-xl font-bold text-foreground">Log Food</h1>

      {!mode && (
        <div className="grid grid-cols-2 gap-3">
          {addOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={() => handleOption(opt.action)}
              className="glass rounded-2xl p-5 flex flex-col items-center gap-3 hover:bg-muted/40 transition-colors active:scale-95"
            >
              <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center">
                <opt.icon className={`h-6 w-6 ${opt.color}`} />
              </div>
              <div className="text-center">
                <p className="font-medium text-foreground text-sm">{opt.label}</p>
                <p className="text-[10px] text-muted-foreground">{opt.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {mode === "text" && (
        <div className="space-y-3">
          <button onClick={() => setMode(null)} className="text-sm text-primary">← Back</button>
          <p className="text-sm text-muted-foreground">Describe what you ate (e.g. "2 rotis with dal and rice")</p>
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="I had..."
            className="glass border-border"
            onKeyDown={(e) => e.key === "Enter" && analyzeText()}
          />
          <div className="flex gap-2">
            <Button onClick={analyzeText} className="flex-1 gradient-primary text-primary-foreground" disabled={!textInput.trim()}>
              Analyze with AI
            </Button>
            <Button variant="outline" onClick={() => navigate("/food/search")}>
              Manual Search
            </Button>
          </div>
        </div>
      )}

      {mode === "voice" && (
        <div className="space-y-3">
          <button onClick={() => setMode(null)} className="text-sm text-primary">← Back</button>
          <VoiceInput />
        </div>
      )}
    </div>
  );
}
