import React from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  onAction, 
  className 
}) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-12 text-center animate-fade-in",
      "border-2 border-dashed border-muted-foreground/20 rounded-xl bg-muted/10",
      className
    )}>
      {Icon && (
        <div className="h-20 w-20 rounded-full bg-muted/30 flex items-center justify-center mb-6">
          <Icon className="h-10 w-10 text-muted-foreground" />
        </div>
      )}
      <h3 className="text-xl font-semibold tracking-tight mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-8">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="shadow-soft hover:shadow-soft-lg transition-all">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
