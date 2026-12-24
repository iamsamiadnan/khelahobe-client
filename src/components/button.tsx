const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium disabled:cursor-default disabled:opacity-60 md:min-h-9";

const variants = {
  primary: "border-emerald-700 bg-emerald-700 text-white enabled:hover:bg-emerald-800",
  secondary: "border-stone-300 bg-white text-stone-900 hover:border-stone-500",
  danger: "border-red-700 bg-white text-red-700 enabled:hover:bg-red-50",
  // Colours fixed by Google's branding rules
  google: "border-[#747775] bg-white text-[#1f1f1f] enabled:hover:bg-stone-50",
};

export const buttonClass = (variant: keyof typeof variants = "primary") =>
  `${base} ${variants[variant]}`;

type Props = React.ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  loading?: boolean;
};

export function Button({ variant, loading, className = "", children, ...props }: Props) {
  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      className={`${buttonClass(variant)} ${className}`}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
