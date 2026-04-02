import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { LogOut, Settings, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { profile, signOut } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <h1 className="text-xl font-bold text-foreground">Profile</h1>

      {/* User Card */}
      <div className="glass rounded-2xl p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xl font-bold">
          {(profile?.display_name || "U")[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground truncate">{profile?.display_name || "User"}</p>
          <p className="text-sm text-muted-foreground truncate">{profile?.email}</p>
        </div>
        {profile?.is_premium && (
          <Crown className="h-5 w-5 text-warning flex-shrink-0" />
        )}
      </div>

      {/* Actions */}
      <div className="glass rounded-2xl divide-y divide-border/50">
        <button
          onClick={() => navigate("/settings")}
          className="w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors"
        >
          <Settings className="h-5 w-5 text-muted-foreground" />
          <span className="text-foreground text-sm">Settings</span>
        </button>
      </div>

      <Button
        variant="ghost"
        onClick={signOut}
        className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
