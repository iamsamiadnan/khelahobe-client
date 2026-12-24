"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export const controlClass =
  "min-h-11 w-full rounded-md border border-stone-400 bg-white px-3 text-base placeholder:text-stone-500 aria-invalid:border-red-700 md:min-h-9 md:text-sm";

// Extra spacing for the controls that are not a single line of text
const textareaClass = `${controlClass} py-2`;
const fileClass = `${controlClass} py-2 file:mr-3 file:border-0 file:bg-transparent file:font-medium md:py-1.5`;

// Visual only: screen readers get "required" from the input itself
export function RequiredMark() {
  return (
    <span aria-hidden className="text-red-700">
      {" "}
      *
    </span>
  );
}

// `options` makes a select, `rows` a textarea, neither an input
type Props = { label: string; error?: string } & (
  | ({ options?: undefined; rows?: undefined } & React.ComponentProps<"input">)
  | ({ options?: undefined; rows: number } & React.ComponentProps<"textarea">)
  | ({
      options: { value: string; label: string }[];
      rows?: undefined;
    } & React.ComponentProps<"select">)
);

export function Field({ label, error, ...props }: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const [shown, setShown] = useState(false);
  const shared = {
    id,
    className: controlClass,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? messageId : undefined,
  };

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {props.required && <RequiredMark />}
      </label>
      {props.rows !== undefined ? (
        <textarea {...props} {...shared} className={textareaClass} />
      ) : props.options ? (
        <select {...props} {...shared}>
          {props.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : props.type === "password" ? (
        <div className="relative">
          {/* No spell check, so a shown password is never sent to a spelling service */}
          <input
            {...props}
            {...shared}
            type={shown ? "text" : "password"}
            spellCheck={false}
            className={`${controlClass} pr-11`}
          />
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-md text-stone-600 hover:text-stone-900"
          >
            {shown ? (
              <EyeOff aria-hidden className="size-5" />
            ) : (
              <Eye aria-hidden className="size-5" />
            )}
          </button>
        </div>
      ) : props.type === "file" ? (
        <input {...props} {...shared} className={fileClass} />
      ) : (
        <input {...props} {...shared} />
      )}
      {error && (
        <p id={messageId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
