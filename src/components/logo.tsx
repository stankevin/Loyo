import Image from "next/image";
import logo from "@/assets/logo-loyo.png";

// Le logo Loyo : des maisons sur des collines vertes. Fond transparent,
// lisible sur le fond clair comme sur le fond sombre.
export function SymboleLoyo({ className = "h-6" }: { className?: string }) {
  return <Image src={logo} alt="" aria-hidden="true" priority className={`w-auto shrink-0 ${className}`} />;
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <SymboleLoyo className="h-9" />
      <span className="text-xl font-extrabold tracking-tight text-texte">Loyo</span>
    </span>
  );
}
