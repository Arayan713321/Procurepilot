import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  variant?: "default" | "success" | "warning" | "destructive";
  children?: React.ReactNode;
  className?: string;
}

export default function StatusBadge({ 
  status, 
  variant = "default", 
  children, 
  className 
}: StatusBadgeProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case "success":
        return "bg-accent/10 text-accent";
      case "warning":
        return "bg-warning/10 text-warning";
      case "destructive":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  return (
    <span
      className={cn(
        "status-badge inline-flex items-center",
        getVariantClasses(),
        className
      )}
    >
      {children || status}
    </span>
  );
}
