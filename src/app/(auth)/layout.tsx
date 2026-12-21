import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import photoImmeuble from "@/assets/photos/abidjan-immeuble.webp";

// Connexion et inscription : le formulaire à gauche, Abidjan à droite (grand écran).
export default function MiseEnPageAuth({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <Link href="/" aria-label="Loyo, accueil" className="self-start rounded-lg">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</main>
        <p className="text-center text-xs text-texte-doux lg:text-left">
          Les données de ton agence sont isolées et hébergées en Europe.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden lg:block">
        <Image
          src={photoImmeuble}
          alt=""
          placeholder="blur"
          priority
          sizes="50vw"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-profond px-10 py-8 text-sur-profond xl:px-14">
          <p className="max-w-md text-3xl font-extrabold leading-tight">Chaque matin, tu sais qui n&apos;a pas payé.</p>
          <p className="mt-3 text-sm text-profond-doux">Abidjan. Photo de djebi abraham philippe, sur Unsplash.</p>
        </div>
      </aside>
    </div>
  );
}
