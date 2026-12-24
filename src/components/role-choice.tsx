import { RequiredMark } from "./field";

const roles = [
  { value: "player", label: "Book turfs" },
  { value: "owner", label: "List my turf" },
];

type Props = { value: string; onChange: (role: string) => void; required?: boolean };

export function RoleChoice({ value, onChange, required }: Props) {
  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="mb-1 text-sm font-medium">
        I want to
        {required && <RequiredMark />}
      </legend>
      {roles.map((role) => (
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
    </fieldset>
  );
}
