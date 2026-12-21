import Link from "next/link";
import { Logo } from "@/components/logo";

export default function MiseEnPageAuth({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-10">
      <Link href="/" aria-label="Loyo, accueil" className="mb-8">
        <Logo />
      </Link>
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}
