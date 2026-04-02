import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
      <h1 className="text-6xl font-bold gradient-text mb-2">404</h1>
      <p className="text-muted-foreground mb-6">Page not found</p>
      <Button onClick={() => navigate("/")} className="gradient-primary text-primary-foreground">
        Go Home
      </Button>
    </div>
  );
}
