import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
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
          Données de ton agence isolées et protégées · Hébergées en Europe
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
        <div className="absolute inset-0 bg-profond/55" />
        <div className="absolute inset-x-8 bottom-8 rounded-3xl bg-profond/90 p-8 text-sur-profond backdrop-blur-sm xl:inset-x-12 xl:bottom-12">
          <p className="font-titre text-3xl font-bold leading-tight">Chaque matin, tu sais qui n&apos;a pas payé.</p>
          <ul className="mt-6 space-y-2.5 text-profond-doux">
            {[
              "Les retards d'abord, triés pour toi",
              "La relance WhatsApp déjà écrite",
              "Le rapport du propriétaire en un lien",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Check aria-hidden="true" className="size-4 text-cta" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-profond-doux/80">Abidjan · Photo : djebi abraham philippe, Unsplash</p>
        </div>
      </aside>
    </div>
  );
}
