import type { InputHTMLAttributes } from "react";
import { Input } from "./input";

export type TimePickerProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: string; helperText?: string; error?: string };
export function TimePicker(props: TimePickerProps) { return <Input type="time" {...props} />; }
