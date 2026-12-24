import { RequiredMark } from "./field";

const signUpRoles = [
  { value: "player", label: "Book turfs" },
  { value: "owner", label: "List my turf" },
];

type Props = {
  value: string;
  onChange: (role: string) => void;
  required?: boolean;
  label?: string;
  options?: { value: string; label: string }[];
  error?: string;
};

export function RoleChoice({
  value,
  onChange,
  required,
  label = "I want to",
  options = signUpRoles,
  error,
}: Props) {
  return (
    <fieldset className="grid auto-cols-fr grid-flow-col gap-2">
      <legend className="mb-1 text-sm font-medium">
        {label}
        {required && <RequiredMark />}
      </legend>
      {options.map((role) => (
        <label
          key={role.value}
          className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-stone-400 bg-white text-sm font-medium has-checked:border-emerald-700 has-checked:bg-emerald-50 has-checked:text-emerald-800 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-700"
        >
          <input
            type="radio"
            name="role"
            value={role.value}
            required={required}
            checked={value === role.value}
            onChange={() => onChange(role.value)}
            className="sr-only"
          />
          {role.label}
        </label>
      ))}
      {error && <p className="col-span-full row-start-2 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
