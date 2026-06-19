import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface PatternCardProps {
  emoji: string;
  title: string;
  description: string;
  members: string[];
  suggestion: string;
  variant?: "primary" | "secondary" | "accent";
  percentage?: number;
}

const variantStyles = {
  primary: {
    card: "border-primary/20 bg-primary/5",
    badge: "bg-primary/10 text-primary hover:bg-primary/20",
    emoji: "bg-primary/10",
  },
  secondary: {
    card: "border-secondary/20 bg-secondary/5",
    badge: "bg-secondary/10 text-secondary hover:bg-secondary/20",
    emoji: "bg-secondary/10",
  },
  accent: {
    card: "border-accent/20 bg-accent/5",
    badge: "bg-accent/10 text-accent hover:bg-accent/20",
    emoji: "bg-accent/10",
  },
};

export function PatternCard({
  emoji,
  title,
  description,
  members,
  suggestion,
  variant = "primary",
  percentage,
}: PatternCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn(
      "glass-card glass-card-hover p-6 rounded-xl border",
      styles.card
    )}>
      <div className="flex items-start gap-4">
        <div className={cn(
          "flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-2xl",
          styles.emoji
        )}>
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-lg">{title}</h3>
            {percentage !== undefined && (
              <Badge variant="outline" className={styles.badge}>
                {percentage.toFixed(1)}%
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          
          <div className="flex flex-wrap gap-1.5 mb-3">
            {members.slice(0, 5).map((member) => (
              <Badge key={member} variant="outline" className="text-xs">
                {member}
              </Badge>
            ))}
            {members.length > 5 && (
              <Badge variant="outline" className="text-xs">
                +{members.length - 5}
              </Badge>
            )}
          </div>
          
          <div className="p-3 rounded-lg bg-background/50 border border-border/50">
            <p className="text-sm">
              <span className="font-medium">💡 Suggestion :</span>{" "}
              <span className="text-muted-foreground">{suggestion}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
