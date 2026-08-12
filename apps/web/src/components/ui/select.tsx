import type { SelectHTMLAttributes } from "react";
import { classes, fieldIds } from "./utils";

export type SelectOption = { label: string; value: string; disabled?: boolean };
export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; helperText?: string; error?: string; options: readonly SelectOption[]; placeholder?: string };

export function Select({ label, helperText, error, options, placeholder, className, id, name, ...props }: SelectProps) {
  const ids = fieldIds(id, name);
  return (
    <label className="ui-field" htmlFor={ids.id}>
      {label && <span className="ui-field__label">{label}</span>}
      <span className="ui-control ui-control--select" data-invalid={Boolean(error)}>
        <select className={classes("ui-select", className)} id={ids.id} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? ids.errorId : helperText ? ids.helperId : undefined} {...props}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
        </select>
      </span>
      {error ? <span className="ui-field__error" id={ids.errorId}>{error}</span> : helperText && <span className="ui-field__helper" id={ids.helperId}>{helperText}</span>}
    </label>
  );
}
