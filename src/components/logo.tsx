import Image from "next/image";
import logo from "@/assets/logo-loyo.png";

// Le logo Loyo : des maisons sur des collines vertes. Fond transparent,
// lisible sur le fond clair comme sur le fond sombre.
export function SymboleLoyo({ className = "h-6" }: { className?: string }) {
  return <Image src={logo} alt="" aria-hidden="true" priority className={`w-auto shrink-0 ${className}`} />;
}

export function Logo({ className = "", ville = false }: { className?: string; ville?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <SymboleLoyo className="h-9" />
      <span className="font-titre text-xl font-semibold tracking-tight text-texte">Loyo</span>
      {ville ? (
        <span className="hidden rounded-full bg-alerte-doux px-2 py-0.5 text-xs font-medium text-alerte sm:inline">
          Abidjan
        </span>
      ) : null}
    </span>
  );
}
