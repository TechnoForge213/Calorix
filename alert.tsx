import { useState, useRef, useCallback } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function VoiceInput() {
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice input not supported in this browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      const result = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join("");
      setTranscript(result);
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = (e: any) => {
      console.error("Speech error:", e.error);
      setListening(false);
      if (e.error === "not-allowed") toast.error("Microphone access denied");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const analyzeVoice = () => {
    if (!transcript.trim()) return;
    navigate("/food/analysis", { state: { textInput: transcript } });
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6">
      <button
        onClick={listening ? stopListening : startListening}
        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
          listening
            ? "bg-destructive/20 animate-pulse border-2 border-destructive"
            : "bg-secondary/20 border-2 border-secondary"
        }`}
      >
        {listening ? (
          <MicOff className="h-8 w-8 text-destructive" />
        ) : (
          <Mic className="h-8 w-8 text-secondary" />
        )}
      </button>

      <p className="text-sm text-muted-foreground">
        {listening ? "Listening... speak now" : "Tap to start speaking"}
      </p>

      {transcript && (
        <div className="w-full space-y-3">
          <div className="glass rounded-xl p-3">
            <p className="text-sm text-foreground">{transcript}</p>
          </div>
          <Button onClick={analyzeVoice} className="w-full gradient-primary text-primary-foreground">
            Analyze with AI
          </Button>
        </div>
      )}
    </div>
  );
}
