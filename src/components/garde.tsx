import { Suspense, type ReactNode } from "react";
import { exigerUtilisateur } from "@/lib/auth";
import { Squelette } from "@/components/ui";

/** Pour une page protégée sans données : vérifie la session avant d'afficher. */
export function Garde({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Squelette lignes={2} />}>
      <Verifier>{children}</Verifier>
    </Suspense>
  );
}

async function Verifier({ children }: { children: ReactNode }) {
  await exigerUtilisateur();
  return <>{children}</>;
}
