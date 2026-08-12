/* =====================================================================
   CONFIGURATION GLOBALE DU SITE
   ---------------------------------------------------------------------
   ⚠️  Modifiez UNIQUEMENT ce fichier pour personnaliser le site :
       nom de marque, coordonnées, numéro VASP, frais, cryptos, etc.
   ===================================================================== */

window.SITE_CONFIG = {

  /* --- Identité de marque (nom commercial affiché) ------------------ */
  brand:        "LOUVRE",
  brandSuffix:  "CRYPTO",
  domain:       "louvre-crypto.com",
  slogan:       "L'art d'échanger vos cryptos — en toute confiance, depuis l'Europe.",

  /* --- Entité légale (ne pas modifier : données KRS officielles) ---- */
  legalEntity:  "MAROAUTO Sp. z o.o.",
  krs:          "0001127091",
  nip:          "8982311934",
  regon:        "529660965",

  /* --- ⚠️ À COMPLÉTER : numéro d'enregistrement VASP / RDWW --------- */
  /*  Registre des activités en monnaies virtuelles (Dyrektor Izby
      Administracji Skarbowej w Katowicach). Remplacez la valeur ci-dessous
      par votre numéro officiel dès que vous l'avez.                     */
  vaspNumber:   "RDWW-1728",
  vaspAuthority:"Dyrektor Izby Administracji Skarbowej w Katowicach (Pologne)",

  /* --- Coordonnées (⚠️ vérifiez / remplacez email & téléphone) ------ */
  address:      "ul. Księcia Witolda 49/15",
  postalCity:   "50-202 Wrocław",
  country:      "Pologne",
  email:        "support@louvre-crypto.com",
  supportEmail: "support@louvre-crypto.com",
  amlEmail:     "compliance@louvre-crypto.com",   // <-- ajustez si besoin
  phone:        "+48 000 000 000",                // <-- REMPLACER

  /* --- Envoi du formulaire de contact ------------------------------ */
  /*  FormSubmit délivre les messages par e-mail sans backend ni compte.
      ⚠️ Au 1er envoi réel, FormSubmit envoie un e-mail d'activation à
      l'adresse ci-dessous : cliquez le lien pour activer la réception.
      Laissez vide ("") pour désactiver l'envoi (affiche juste un accusé). */
  formEndpoint: "https://formsubmit.co/ajax/support@louvre-crypto.com",

  /* --- Commission de base + barème dégressif ----------------------- */
  baseFeePct: 5.5,
  feeTiers: [
    { min: 0,      max: 999.99,   pct: 5.5, label: "Découverte", labelEn: "Discovery" },
    { min: 1000,   max: 4999.99,  pct: 4.5, label: "Standard",   labelEn: "Standard"  },
    { min: 5000,   max: 19999.99, pct: 3.5, label: "Argent",     labelEn: "Silver"    },
    { min: 20000,  max: 49999.99, pct: 2.5, label: "Or",         labelEn: "Gold"      },
    { min: 50000,  max: Infinity, pct: 1.5, label: "Platine",    labelEn: "Platinum"  }
  ],

  /* --- Cryptos supportées + taux INDICATIFS en EUR ----------------- */
  /*  Ces taux sont des valeurs de démonstration. En production,
      branchez une API de prix (ex. CoinGecko) dans main.js.           */
  coins: [
    { sym: "BTC",  name: "Bitcoin",  eur: 92000,  decimals: 6, color: "#f7931a", icon: "₿" },
    { sym: "ETH",  name: "Ethereum", eur: 3250,   decimals: 5, color: "#627eea", icon: "Ξ" },
    { sym: "XRP",  name: "XRP",      eur: 2.15,   decimals: 2, color: "#23b6c7", icon: "✕" },
    { sym: "USDT", name: "Tether",   eur: 0.92,   decimals: 2, color: "#26a17b", icon: "₮" }
  ],

  /* --- Zone d'opération : EEE (UE + Islande, Liechtenstein, Norvège) */
  eeaCountries: [
    "Allemagne","Autriche","Belgique","Bulgarie","Chypre","Croatie","Danemark",
    "Espagne","Estonie","Finlande","France","Grèce","Hongrie","Irlande","Islande",
    "Italie","Lettonie","Liechtenstein","Lituanie","Luxembourg","Malte","Norvège",
    "Pays-Bas","Pologne","Portugal","République tchèque","Roumanie","Slovaquie",
    "Slovénie","Suède"
  ],

  /* --- Réseaux sociaux (optionnel, laissez vide pour masquer) ------- */
  social: {
    x:        "",
    linkedin: "",
    telegram: ""
  }
};
