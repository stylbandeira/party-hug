import type { InputHTMLAttributes } from "react";
import { Input } from "./input";

export type DatePickerProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: string; helperText?: string; error?: string };
export function DatePicker(props: DatePickerProps) { return <Input type="date" {...props} />; }
