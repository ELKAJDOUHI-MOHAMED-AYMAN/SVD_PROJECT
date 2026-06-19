import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface RecommendationCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  items: string[];
  variant?: "primary" | "secondary" | "accent";
  priority?: "high" | "medium" | "low";
}

const variantStyles = {
  primary: {
    card: "border-primary/20 hover:border-primary/40",
    icon: "bg-primary/10 text-primary",
  },
  secondary: {
    card: "border-secondary/20 hover:border-secondary/40",
    icon: "bg-secondary/10 text-secondary",
  },
  accent: {
    card: "border-accent/20 hover:border-accent/40",
    icon: "bg-accent/10 text-accent",
  },
};

const priorityStyles = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-accent/10 text-accent",
  low: "bg-secondary/10 text-secondary",
};

export function RecommendationCard({
  icon: Icon,
  title,
  description,
  items,
  variant = "primary",
  priority,
}: RecommendationCardProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn(
      "glass-card glass-card-hover p-6 rounded-xl border transition-all",
      styles.card
    )}>
      <div className="flex items-start gap-4">
        <div className={cn(
          "flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center",
          styles.icon
        )}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-lg">{title}</h3>
            {priority && (
              <Badge variant="outline" className={priorityStyles[priority]}>
                {priority === "high" ? "Priorité haute" : priority === "medium" ? "Priorité moyenne" : "Priorité basse"}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-4">{description}</p>
          <ul className="space-y-2">
            {items.map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="text-primary mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
