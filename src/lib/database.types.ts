// Généré depuis le projet Supabase « loyo » (connecteur Supabase, generate_typescript_types).
// Ne pas modifier à la main : régénérer après chaque migration.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      annonce_photos: {
        Row: {
          annonce_id: string
          chemin: string
          cree_le: string
          id: string
          ordre: number
          user_id: string
        }
        Insert: {
          annonce_id: string
          chemin: string
          cree_le?: string
          id?: string
          ordre?: number
          user_id?: string
        }
        Update: {
          annonce_id?: string
          chemin?: string
          cree_le?: string
          id?: string
          ordre?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "annonce_photos_annonce_id_user_id_fkey"
            columns: ["annonce_id", "user_id"]
            isOneToOne: false
            referencedRelation: "annonces"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      annonces: {
        Row: {
          avance_mois: number
          bien_id: string
          caution_mois: number
          chambres: number
          cree_le: string
          description: string | null
          disponible_le: string | null
          douches: number
          equipements: string[]
          id: string
          loyer: number
          modifiee_le: string
          publiee: boolean
          user_id: string
        }
        Insert: {
          avance_mois?: number
          bien_id: string
          caution_mois?: number
          chambres?: number
          cree_le?: string
          description?: string | null
          disponible_le?: string | null
          douches?: number
          equipements?: string[]
          id?: string
          loyer: number
          modifiee_le?: string
          publiee?: boolean
          user_id?: string
        }
        Update: {
          avance_mois?: number
          bien_id?: string
          caution_mois?: number
          chambres?: number
          cree_le?: string
          description?: string | null
          disponible_le?: string | null
          douches?: number
          equipements?: string[]
          id?: string
          loyer?: number
          modifiee_le?: string
          publiee?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "annonces_bien_id_user_id_fkey"
            columns: ["bien_id", "user_id"]
            isOneToOne: false
            referencedRelation: "biens"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      baux: {
        Row: {
          bien_id: string;
          cree_le: string;
          debut: string;
          fin: string | null;
          id: string;
          jour_echeance: number;
          locataire_id: string;
          loyer_mensuel: number;
          user_id: string;
        };
        Insert: {
          bien_id: string;
          cree_le?: string;
          debut: string;
          fin?: string | null;
          id?: string;
          jour_echeance?: number;
          locataire_id: string;
          loyer_mensuel: number;
          user_id?: string;
        };
        Update: {
          bien_id?: string;
          cree_le?: string;
          debut?: string;
          fin?: string | null;
          id?: string;
          jour_echeance?: number;
          locataire_id?: string;
          loyer_mensuel?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "baux_bien_id_user_id_fkey";
            columns: ["bien_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "biens";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "baux_locataire_id_user_id_fkey";
            columns: ["locataire_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "locataires";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      biens: {
        Row: {
          adresse: string | null;
          cree_le: string;
          id: string;
          nom: string;
          proprietaire_id: string;
          quartier: string;
          type: string;
          user_id: string;
          ville: string;
        };
        Insert: {
          adresse?: string | null;
          cree_le?: string;
          id?: string;
          nom: string;
          proprietaire_id: string;
          quartier: string;
          type?: string;
          user_id?: string;
          ville?: string;
        };
        Update: {
          adresse?: string | null;
          cree_le?: string;
          id?: string;
          nom?: string;
          proprietaire_id?: string;
          quartier?: string;
          type?: string;
          user_id?: string;
          ville?: string;
        };
        Relationships: [
          {
            foreignKeyName: "biens_proprietaire_id_user_id_fkey";
            columns: ["proprietaire_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "proprietaires";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      echeances: {
        Row: {
          bail_id: string;
          cree_le: string;
          date_limite: string;
          id: string;
          mois: string;
          montant_du: number;
          user_id: string;
        };
        Insert: {
          bail_id: string;
          cree_le?: string;
          date_limite: string;
          id?: string;
          mois: string;
          montant_du: number;
          user_id?: string;
        };
        Update: {
          bail_id?: string;
          cree_le?: string;
          date_limite?: string;
          id?: string;
          mois?: string;
          montant_du?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "echeances_bail_id_user_id_fkey";
            columns: ["bail_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "baux";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      locataires: {
        Row: {
          cree_le: string;
          id: string;
          nom_complet: string;
          telephone: string;
          user_id: string;
        };
        Insert: {
          cree_le?: string;
          id?: string;
          nom_complet: string;
          telephone: string;
          user_id?: string;
        };
        Update: {
          cree_le?: string;
          id?: string;
          nom_complet?: string;
          telephone?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      paiements_loyer: {
        Row: {
          cree_le: string;
          echeance_id: string;
          id: string;
          montant: number;
          moyen: string;
          note: string | null;
          paye_le: string;
          user_id: string;
        };
        Insert: {
          cree_le?: string;
          echeance_id: string;
          id?: string;
          montant: number;
          moyen?: string;
          note?: string | null;
          paye_le?: string;
          user_id?: string;
        };
        Update: {
          cree_le?: string;
          echeance_id?: string;
          id?: string;
          montant?: number;
          moyen?: string;
          note?: string | null;
          paye_le?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "paiements_loyer_echeance_id_user_id_fkey";
            columns: ["echeance_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "echeances";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      abonnements: {
        Row: {
          debut: string;
          fin: string | null;
          modifie_le: string;
          plan: string;
          statut: string;
          user_id: string;
        };
        Insert: {
          debut?: string;
          fin?: string | null;
          modifie_le?: string;
          plan?: string;
          statut?: string;
          user_id?: string;
        };
        Update: {
          debut?: string;
          fin?: string | null;
          modifie_le?: string;
          plan?: string;
          statut?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      journal_admin: {
        Row: {
          action: string;
          admin_id: string | null;
          cible: string | null;
          created_at: string;
          details: Json;
          id: string;
        };
        Insert: {
          action?: string;
          admin_id?: string | null;
          cible?: string | null;
          created_at?: string;
          details?: Json;
          id?: string;
        };
        Update: {
          action?: string;
          admin_id?: string | null;
          cible?: string | null;
          created_at?: string;
          details?: Json;
          id?: string;
        };
        Relationships: [];
      };
      paiements_abonnement: {
        Row: {
          agence: string;
          devise: string;
          fournisseur: string;
          id: string;
          jours: number;
          montant: number;
          paye_le: string;
          reference: string;
          saisi_par: string | null;
          statut: string;
          user_id: string | null;
        };
        Insert: {
          agence?: string;
          devise?: string;
          fournisseur?: string;
          id?: string;
          jours?: number;
          montant?: number;
          paye_le?: string;
          reference?: string;
          saisi_par?: string | null;
          statut?: string;
          user_id?: string | null;
        };
        Update: {
          agence?: string;
          devise?: string;
          fournisseur?: string;
          id?: string;
          jours?: number;
          montant?: number;
          paye_le?: string;
          reference?: string;
          saisi_par?: string | null;
          statut?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      profils: {
        Row: {
          cree_le: string;
          nom_agence: string;
          derniere_activite: string | null;
          page_annonces: string | null;
          plan: string;
          telephone: string | null;
          user_id: string;
        };
        Insert: {
          cree_le?: string;
          nom_agence?: string;
          derniere_activite?: string | null;
          page_annonces?: string | null;
          plan?: string;
          telephone?: string | null;
          user_id?: string;
        };
        Update: {
          cree_le?: string;
          nom_agence?: string;
          derniere_activite?: string | null;
          page_annonces?: string | null;
          plan?: string;
          telephone?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      proprietaires: {
        Row: {
          cree_le: string;
          email: string | null;
          id: string;
          jeton_rapport: string;
          nom_complet: string;
          pays: string;
          telephone: string | null;
          user_id: string;
        };
        Insert: {
          cree_le?: string;
          email?: string | null;
          id?: string;
          jeton_rapport?: string;
          nom_complet: string;
          pays?: string;
          telephone?: string | null;
          user_id?: string;
        };
        Update: {
          cree_le?: string;
          email?: string | null;
          id?: string;
          jeton_rapport?: string;
          nom_complet?: string;
          pays?: string;
          telephone?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      vue_echeances: {
        Row: {
          bail_id: string | null;
          bien_id: string | null;
          bien_nom: string | null;
          bien_quartier: string | null;
          date_limite: string | null;
          id: string | null;
          locataire_id: string | null;
          locataire_nom: string | null;
          locataire_telephone: string | null;
          mois: string | null;
          montant_du: number | null;
          proprietaire_id: string | null;
          proprietaire_nom: string | null;
          reste_du: number | null;
          statut: string | null;
          total_paye: number | null;
          user_id: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_activer: {
        Args: { p_user: string; p_reference: string; p_montant?: number; p_devise?: string; p_jours?: number };
        Returns: string;
      };
      admin_changer_plan: { Args: { p_user: string; p_plan: string }; Returns: undefined };
      admin_prolonger: { Args: { p_user: string; p_jours?: number; p_motif?: string }; Returns: string };
      admin_suspendre: { Args: { p_user: string; p_motif?: string }; Returns: undefined };
      admin_utilisateurs: {
        Args: { p_user?: string };
        Returns: {
          user_id: string;
          email: string;
          nom_agence: string;
          telephone: string | null;
          inscrit_le: string;
          derniere_connexion: string | null;
          derniere_activite: string | null;
          plan: string;
          statut: string;
          debut: string | null;
          fin: string | null;
          nb_biens: number;
          nb_baux_actifs: number;
          nb_locataires: number;
          nb_annonces_en_ligne: number;
          est_admin: boolean;
        }[];
      };
      est_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      noter_activite: { Args: Record<PropertyKey, never>; Returns: undefined };
      plan_effectif: { Args: { p_user?: string }; Returns: string };
      annonces_publiques: {
        Args: { p_page: string }
        Returns: {
          agence_nom: string
          agence_telephone: string | null
          annonce_id: string | null
          avance_mois: number | null
          caution_mois: number | null
          chambres: number | null
          description: string | null
          disponible_le: string | null
          douches: number | null
          equipements: string[] | null
          loyer: number | null
          modifiee_le: string | null
          photos: string[] | null
          quartier: string | null
          type: string | null
          ville: string | null
        }[]
      }
      annonces_toutes_agences: {
        Args: { p_quartier?: string | null; p_type?: string | null; p_loyer_max?: number | null };
        Returns: {
          agence_nom: string;
          agence_telephone: string | null;
          agence_page: string;
          annonce_id: string;
          avance_mois: number;
          caution_mois: number;
          chambres: number;
          description: string | null;
          disponible_le: string | null;
          douches: number;
          equipements: string[];
          loyer: number;
          modifiee_le: string;
          photos: string[];
          quartier: string;
          type: string;
          ville: string;
        }[];
      };
      quartiers_annonces: {
        Args: Record<PropertyKey, never>;
        Returns: { quartier: string; nombre: number }[];
      };
      assurer_page_annonces: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generer_echeances: { Args: { p_mois: string }; Returns: number };
      rapport_proprietaire: {
        Args: { p_jeton: string; p_mois: string };
        Returns: {
          agence_nom: string | null;
          bien_nom: string | null;
          montant_du: number | null;
          proprietaire_nom: string;
          quartier: string | null;
          statut: string | null;
          total_paye: number | null;
        }[];
      };
      regenerer_jeton_rapport: {
        Args: { p_proprietaire: string };
        Returns: string | null;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
