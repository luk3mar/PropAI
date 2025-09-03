import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes } from "react";
export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className, ...rest } = props;
  return <button className={cn("btn bg-accent/20 hover:bg-accent/30", className)} {...rest} />;
}
