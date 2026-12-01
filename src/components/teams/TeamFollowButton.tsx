import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getFavoriteTeamIds, setFavoriteTeam } from "@/services/favoritesService";

type Props = {
  teamId: string;
  initialFavorite?: boolean;
  compact?: boolean;
  onChange?: (favorite: boolean) => void;
};

const TeamFollowButton = ({ teamId, initialFavorite, compact = false, onChange }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [favorite, setFavorite] = useState(initialFavorite ?? false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialFavorite !== undefined) {
      setFavorite(initialFavorite);
      return;
    }
    let active = true;
    getFavoriteTeamIds(user?.id).then((ids) => {
      if (active) setFavorite(ids.includes(teamId));
    });
    return () => {
      active = false;
    };
  }, [teamId, user?.id, initialFavorite]);

  const toggle = async () => {
    if (loading) return;
    const next = !favorite;
    setLoading(true);
    const result = await setFavoriteTeam(teamId, user?.id ?? null, next);
    if (result.error) {
      toast({
        title: "Preference saved on this device",
        description: "Account sync failed. Your team is still saved locally.",
        variant: "destructive",
      });
    }
    setFavorite(next);
    onChange?.(next);
    setLoading(false);
  };

  return (
    <Button
      type="button"
      size={compact ? "icon" : "sm"}
      variant={favorite ? "secondary" : "outline"}
      className={compact ? "h-8 w-8 rounded-full" : "gap-2"}
      onClick={toggle}
      disabled={loading}
      aria-label={favorite ? "Remove team from My Teams" : "Add team to My Teams"}
      aria-pressed={favorite}
      title={favorite ? "Following team" : "Follow team"}
    >
      <Star className={favorite ? "h-4 w-4 fill-current text-primary" : "h-4 w-4"} />
      {!compact && (favorite ? "Following" : "Follow")}
    </Button>
  );
};

export default TeamFollowButton;
