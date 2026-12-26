export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-2xl font-semibold tracking-tight text-ink">
            Dukaan Khata
          </div>
          <div className="mt-1 text-sm text-muted">Udhaar ledger for small shops</div>
        </div>
        {children}
      </div>
    </div>
  );
}
