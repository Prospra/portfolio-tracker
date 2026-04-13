import { AlertTriangle, LoaderCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function LoadingPanel({ label = "Loading portfolio workspace..." }: { label?: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-6 text-muted-foreground">
        <LoaderCircle className="h-4 w-4 animate-spin" />
        <span>{label}</span>
      </CardContent>
    </Card>
  );
}

export function ErrorPanel({ label }: { label: string }) {
  return (
    <Card className="border-loss/30">
      <CardContent className="flex items-center gap-3 p-6 text-loss">
        <AlertTriangle className="h-4 w-4" />
        <span>{label}</span>
      </CardContent>
    </Card>
  );
}
