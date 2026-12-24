import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export const controlClass =
  "min-h-11 w-full rounded-md border border-stone-400 bg-white px-3 text-base aria-invalid:border-red-700 md:min-h-9 md:text-sm";

// Visual only: screen readers get "required" from the input itself
export function RequiredMark() {
  return (
    <span aria-hidden className="text-red-700">
      {" "}
      *
    </span>
  );
}

type Props = { label: string; error?: string; hint?: string } & (
  | ({ options?: undefined } & React.ComponentProps<"input">)
  | ({ options: { value: string; label: string }[] } & React.ComponentProps<"select">)
);

export function Field({ label, error, hint, ...props }: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const [shown, setShown] = useState(false);
  const shared = {
    id,
    className: controlClass,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? messageId : undefined,
  };

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {props.required && <RequiredMark />}
      </label>
      {props.options ? (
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
      ) : (
        <input {...props} {...shared} />
      )}
      {(error || hint) && (
        <p id={messageId} className={`text-sm ${error ? "text-red-700" : "text-stone-600"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
