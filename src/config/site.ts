/**
 * Configuration centrale du site. Pour un non-développeur : voir GUIDE_MODIFICATION.md.
 * Les valeurs [À FOURNIR] peuvent être saisies ici OU dans les variables d'environnement Netlify
 * (les variables Netlify ont priorité).
 */
const env = import.meta.env;

/** Nettoie un numéro : garde uniquement les chiffres (format international sans « + »). */
const digits = (v?: string) => (v ?? '').replace(/\D/g, '');

export const site = {
  siteName: 'WITISUSHI',
  /** [À FOURNIR] Domaine final, sans slash. */
  domain: (env.PUBLIC_SITE_URL || 'https://witisushi.netlify.app').replace(/\/$/, ''),
  /** Numéro de commande WhatsApp (fourni par le client), format international sans « + ».
   *  Une variable Netlify PUBLIC_WHATSAPP_NUMBER le remplace si elle est définie. Vide = boutons désactivés. */
  whatsappNumber: digits(env.PUBLIC_WHATSAPP_NUMBER || '33679746018'),
  /** Numéro affiché (lisible). */
  whatsappDisplay: '+33 6 79 74 60 18',
  /** Autres numéros de contact (fournis par le client). Les commandes WhatsApp restent sur whatsappNumber. */
  extraContacts: [
    { country: 'Belgique', display: '+32 465 83 64 41', tel: '+32465836441' },
  ],
  /** Ville de la marque (fournie par le client). Aucune adresse précise ni zone de livraison. */
  city: 'Marrakech',
  country: 'Maroc',
  countryCode: 'MA',
  /** Page Instagram (fournie par le client). Une variable Netlify PUBLIC_INSTAGRAM_URL la remplace si elle est définie. */
  instagramUrl: env.PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/witisushi',
  /** [À FOURNIR] */
  tiktokUrl: env.PUBLIC_TIKTOK_URL || '',
  /** [À FOURNIR] */
  facebookUrl: env.PUBLIC_FACEBOOK_URL || '',
  /** Grande section « Suivez-nous » de l'accueil : masquée tant que ses visuels ne sont pas revus (les icônes, elles, sont actives). */
  showSocialSection: false,
  /** Staging : bannières de configuration visibles + noindex. */
  isStaging: (env.PUBLIC_STAGING ?? 'true') !== 'false',
  locale: 'fr',
  currencyLabel: 'DH',
  themeColor: '#3A1F0F',
  backgroundColor: '#F7E9D8',
  supabase: {
    /** Projet Supabase WITISUSHI. La clé « anon » est publique par conception : la base est protégée par RLS. */
    url: env.PUBLIC_SUPABASE_URL || 'https://qzyqwhrdqgrphjaonqjn.supabase.co',
    anonKey: env.PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6eXF3aHJkcWdycGhqYW9ucWpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTg4OTUsImV4cCI6MjExMTg5NDg5NX0.IiqFlDRwtUmnBKqD6BVJ6rDUPmonRsFYoZEQcS2i9m8',
    photoBucket: 'review-photos',
  },
  turnstileSiteKey: env.PUBLIC_TURNSTILE_SITE_KEY || '',
  plausibleDomain: env.PUBLIC_PLAUSIBLE_DOMAIN || '',
} as const;

export const hasWhatsApp = site.whatsappNumber.length >= 8;
export const hasReviewsBackend = Boolean(site.supabase.url && site.supabase.anonKey);
