import type { HTMLAttributes } from "react";
import { classes } from "./utils";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & { variant?: "neutral" | "primary" | "success" | "warning" | "error" };
export function Badge({ variant = "neutral", className, ...props }: BadgeProps) { return <span className={classes("ui-badge", className)} data-variant={variant} {...props} />; }
