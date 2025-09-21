import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { File, Clock, TrendingUp, Users, ArrowUpIcon, ArrowDownIcon } from "lucide-react";

export default function MetricsCards() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-8 bg-muted rounded animate-pulse" />
                  <div className="h-4 bg-muted rounded animate-pulse" />
                </div>
                <div className="w-12 h-12 bg-muted rounded-lg animate-pulse" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Active RFPs",
      value: (metrics as any)?.activeRFPs || 0,
      change: "+12% from last month",
      icon: File,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      changeIcon: ArrowUpIcon,
      changeColor: "text-success",
    },
    {
      title: "Pending Approvals",
      value: (metrics as any)?.pendingApprovals || 0,
      change: "Requires attention",
      icon: Clock,
      iconBg: "bg-warning/10",
      iconColor: "text-warning",
      changeIcon: Clock,
      changeColor: "text-warning",
    },
    {
      title: "AI Cost Savings",
      value: `$${Math.round(((metrics as any)?.costSavings || 0) / 1000)}K`,
      change: "18% reduction",
      icon: TrendingUp,
      iconBg: "bg-success/10",
      iconColor: "text-success",
      changeIcon: ArrowDownIcon,
      changeColor: "text-success",
    },
    {
      title: "Active Vendors",
      value: (metrics as any)?.activeVendors || 0,
      change: "98% compliance",
      icon: Users,
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary",
      changeIcon: null,
      changeColor: "text-success",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const ChangeIcon = card.changeIcon;
        
        return (
          <Card key={index} className="card-hover" data-testid={`card-metric-${index}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-2" data-testid={`text-metric-value-${index}`}>
                    {card.value}
                  </p>
                  <p className={`text-sm font-medium mt-1 flex items-center ${card.changeColor}`}>
                    {ChangeIcon && <ChangeIcon className="h-3 w-3 mr-1" />}
                    {card.change}
                  </p>
                </div>
                <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${card.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
