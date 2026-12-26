import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="text-sm font-medium text-muted">404</div>
      <div className="mt-1 text-lg font-semibold text-ink">Page not found</div>
      <Link href="/dashboard" className="btn-primary mt-5">
        Go to dashboard
      </Link>
    </div>
  );
}
