import type { InputHTMLAttributes, ReactNode } from "react";
import { classes, fieldIds } from "./utils";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  helperText?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function Input({ label, helperText, error, leading, trailing, className, id, name, ...props }: InputProps) {
  const ids = fieldIds(id, name);
  const describedBy = error ? ids.errorId : helperText ? ids.helperId : undefined;
  return (
    <label className="ui-field" htmlFor={ids.id}>
      {label && <span className="ui-field__label">{label}</span>}
      <span className="ui-control" data-invalid={Boolean(error)}>
        {leading && <span className="ui-control__adornment">{leading}</span>}
        <input className={classes("ui-input", className)} id={ids.id} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} />
        {trailing && <span className="ui-control__adornment">{trailing}</span>}
      </span>
      {error ? <span className="ui-field__error" id={ids.errorId}>{error}</span> : helperText && <span className="ui-field__helper" id={ids.helperId}>{helperText}</span>}
    </label>
  );
}
