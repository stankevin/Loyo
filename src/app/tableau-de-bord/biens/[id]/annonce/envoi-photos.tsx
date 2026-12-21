"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { cls } from "@/components/ui";
import { creerClientNavigateur } from "@/lib/supabase/navigateur";
import { ajouterPhoto } from "../../../annonces/actions";

const COTE_MAX = 1600;

/** Réduit la photo (1600 px au plus) avant l'envoi : rapide même en 3G, et sans les données GPS du fichier. */
async function preparer(fichier: File): Promise<{ blob: Blob; extension: "webp" | "jpg" }> {
  const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  toile.getContext("2d")?.drawImage(image, 0, 0, toile.width, toile.height);
  image.close();
  const enBlob = (type: string) =>
    new Promise<Blob | null>((ok) => toile.toBlob((b) => ok(b), type, 0.82));
  const webp = await enBlob("image/webp");
  if (webp?.type === "image/webp") return { blob: webp, extension: "webp" };
  // Safari ne sait pas toujours écrire du WebP : on passe en JPEG.
  const jpeg = await enBlob("image/jpeg");
  if (!jpeg) throw new Error("Photo illisible.");
  return { blob: jpeg, extension: "jpg" };
}

export function EnvoiPhotos({
  userId,
  annonceId,
  restantes,
}: {
  userId: string;
  annonceId: string;
  restantes: number;
}) {
  const router = useRouter();
  const champ = useRef<HTMLInputElement>(null);
  const [etat, setEtat] = useState<{ enCours?: string; erreur?: string; succes?: string }>({});

  async function envoyer(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    const liste = [...fichiers].filter((f) => f.type.startsWith("image/")).slice(0, restantes);
    if (!liste.length) {
      setEtat({ erreur: "Choisis des photos (JPEG, PNG, WebP ou HEIC selon ton téléphone)." });
      return;
    }
    const supabase = creerClientNavigateur();
    let envoyees = 0;
    try {
      for (const [i, fichier] of liste.entries()) {
        setEtat({ enCours: `Envoi de la photo ${i + 1} sur ${liste.length}…` });
        const { blob, extension } = await preparer(fichier);
        const chemin = `${userId}/${annonceId}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage
          .from("annonces")
          .upload(chemin, blob, { contentType: blob.type, upsert: false, cacheControl: "31536000" });
        if (error) throw new Error("Le dépôt de la photo a échoué. Vérifie ta connexion et réessaie.");
        const resultat = await ajouterPhoto(annonceId, chemin);
        if (resultat.erreur) throw new Error(resultat.erreur);
        envoyees += 1;
      }
      setEtat({ succes: envoyees > 1 ? `${envoyees} photos ajoutées.` : "Photo ajoutée." });
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      setEtat({
        erreur:
          message && !message.includes("createImageBitmap")
            ? message
            : "Cette photo n'a pas pu être lue. Essaie une autre photo, ou une capture d'écran de celle-ci.",
      });
    } finally {
      if (champ.current) champ.current.value = "";
      router.refresh();
    }
  }

  if (restantes <= 0) {
    return <p className="text-sm text-texte-doux">Huit photos au plus. Retire une photo pour en ajouter une autre.</p>;
  }

  return (
    <div>
      <label className={`${cls.secondaire} cursor-pointer ${etat.enCours ? "pointer-events-none opacity-60" : ""}`}>
        <ImagePlus aria-hidden="true" className="size-4" />
        {etat.enCours ? "Envoi en cours…" : "Ajouter des photos"}
        <input
          ref={champ}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={Boolean(etat.enCours)}
          onChange={(e) => envoyer(e.currentTarget.files)}
        />
      </label>
      <p className={cls.aide}>
        Encore {restantes} possible{restantes > 1 ? "s" : ""}. Les photos sont réduites avant l&apos;envoi.
      </p>
      <p aria-live="polite" className="mt-2 text-sm">
        {etat.enCours ? <span className="text-texte-doux">{etat.enCours}</span> : null}
        {etat.erreur ? (
          <span role="alert" className="block rounded-lg bg-danger-doux px-3 py-2 text-danger">
            {etat.erreur}
          </span>
        ) : null}
        {etat.succes ? (
          <span className="block rounded-lg bg-succes-doux px-3 py-2 text-succes">{etat.succes}</span>
        ) : null}
      </p>
    </div>
  );
}
