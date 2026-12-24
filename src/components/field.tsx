import { useId } from "react";

export const controlClass =
  "min-h-11 w-full rounded-md border border-stone-400 bg-white px-3 text-base aria-invalid:border-red-700 md:min-h-9 md:text-sm";

type Props = { label: string; error?: string; hint?: string } & (
  | ({ options?: undefined } & React.ComponentProps<"input">)
  | ({ options: { value: string; label: string }[] } & React.ComponentProps<"select">)
);

export function Field({ label, error, hint, ...props }: Props) {
  const id = useId();
  const messageId = `${id}-message`;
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
      </label>
      {props.options ? (
        <select {...props} {...shared}>
          {props.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
