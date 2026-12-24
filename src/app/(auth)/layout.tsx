export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-container">
      <div className="max-w-sm">{children}</div>
    </div>
  );
}
