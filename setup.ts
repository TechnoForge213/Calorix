import { useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Upload, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

function compressImage(file: File, maxWidth = 1024, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg", quality).split(",")[1];
        resolve(base64);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function FoodCamera() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [base64, setBase64] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch {
      toast.error("Camera access denied. Use file upload instead.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
    setPreview(dataUrl);
    setBase64(dataUrl.split(",")[1]);
    stopCamera();
  }, [stopCamera]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setBase64(compressed);
      setPreview(`data:image/jpeg;base64,${compressed}`);
    } catch {
      toast.error("Failed to process image");
    }
  };

  const analyze = () => {
    if (!base64) return;
    navigate("/food/analysis", { state: { imageBase64: base64 } });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between p-4">
        <button onClick={() => { stopCamera(); navigate(-1); }}>
          <X className="h-6 w-6 text-foreground" />
        </button>
        <h1 className="text-lg font-semibold text-foreground">Capture Food</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
        {preview ? (
          <>
            <div className="w-full max-w-sm aspect-[4/3] rounded-2xl overflow-hidden border border-border">
              <img src={preview} alt="Food" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => { setPreview(null); setBase64(null); }}>
                <RotateCcw className="h-4 w-4 mr-2" /> Retake
              </Button>
              <Button onClick={analyze} className="gradient-primary text-primary-foreground">
                Analyze Food
              </Button>
            </div>
          </>
        ) : stream ? (
          <>
            <div className="w-full max-w-sm aspect-[4/3] rounded-2xl overflow-hidden border border-border">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            </div>
            <Button onClick={capturePhoto} size="lg" className="rounded-full w-16 h-16 gradient-primary">
              <Camera className="h-6 w-6 text-primary-foreground" />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-full max-w-sm aspect-[4/3] rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-4 bg-muted/20">
              <Camera className="h-16 w-16 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Take a photo or upload an image</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={startCamera} variant="outline">
                <Camera className="h-4 w-4 mr-2" /> Open Camera
              </Button>
              <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                <Upload className="h-4 w-4 mr-2" /> Upload
              </Button>
            </div>
          </div>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
    </div>
  );
}
