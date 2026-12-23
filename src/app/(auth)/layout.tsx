import Link from "next/link";
import { Link2 } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-sm space-y-6">
        <Link
          href="/"
          aria-label="Clink, accueil"
          className="focus-visible:ring-ring mx-auto flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2"
        >
          <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-xl">
            <Link2 className="size-5 text-brand" aria-hidden="true" />
          </span>
          <span className="text-foreground text-xl font-bold tracking-tight">Clink</span>
        </Link>
        {children}
      </div>
    </div>
  );
}
