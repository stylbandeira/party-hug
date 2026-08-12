import type { HTMLAttributes } from "react";
import { classes } from "./utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={classes("ui-card", className)} {...props} />; }
