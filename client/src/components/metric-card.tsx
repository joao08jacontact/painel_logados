import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  iconColor?: string;
  testId?: string;
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  iconColor = "text-primary",
  testId,
}: MetricCardProps) {
  return (
    <Card className="hover-elevate" data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-2">
              {title}
            </p>
            <p className="text-3xl font-bold tabular-nums" data-testid={`${testId}-value`}>
              {value}
            </p>
            {trend && (
              <p
                className={cn(
                  "text-xs mt-2 flex items-center gap-1",
                  trend.isPositive ? "text-status-present" : "text-status-unjustified"
                )}
              >
                <span>{trend.isPositive ? "↑" : "↓"}</span>
                <span>{Math.abs(trend.value)}%</span>
                <span className="text-muted-foreground">vs mês anterior</span>
              </p>
            )}
          </div>
          <div className={cn("p-3 rounded-lg bg-card", iconColor)}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
