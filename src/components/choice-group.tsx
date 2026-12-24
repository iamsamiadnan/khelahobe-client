import { RequiredMark } from "./field";

type Props = {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
};

// Radio buttons drawn as a row of buttons, for a choice between a few options
export function ChoiceGroup({ name, label, options, value, onChange, required, error }: Props) {
  return (
    <fieldset className="grid auto-cols-fr grid-flow-col gap-2">
      <legend className="mb-1 text-sm font-medium">
        {label}
        {required && <RequiredMark />}
      </legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-stone-400 bg-white text-sm font-medium has-checked:border-emerald-700 has-checked:bg-emerald-50 has-checked:text-emerald-800 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-700"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            required={required}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
      {error && <p className="col-span-full row-start-2 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
