import { site } from "@/config/site";

export default function Accueil() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">{site.nom}</h1>
      <p className="mt-2">{site.slogan}</p>
    </main>
  );
}
