/**
 * Liens WhatsApp. Ne jamais inventer de numéro : s'il n'est pas configuré, la fonction renvoie null
 * et les boutons s'affichent désactivés.
 */
import { site, hasWhatsApp } from '../config/site';
import { t } from '../content/i18n';

export interface ProductLike { name: string; pieces: number }

export function whatsAppMessage(product?: ProductLike): string {
  return product
    ? t('whatsapp.messageProduct', { pieces: product.pieces, name: product.name })
    : t('whatsapp.messageGeneral');
}

export function buildWhatsAppLink(product?: ProductLike): string | null {
  if (!hasWhatsApp) return null;
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(whatsAppMessage(product))}`;
}
