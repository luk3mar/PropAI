import { cn } from "@/lib/utils";
export function Card({ className, children }: { className?: string; children: any }) {
  return <div className={cn("card", className)}>{children}</div>;
}
