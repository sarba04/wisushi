// Génère public/assets/qr-avis.svg vers <PUBLIC_SITE_URL>/avis (brun sur ivoire, imprimable).
// Usage : PUBLIC_SITE_URL=https://votre-domaine.ma npm run qr
import QRCode from 'qrcode';
import { writeFileSync } from 'node:fs';
const site = (process.env.PUBLIC_SITE_URL || 'https://witisushi.netlify.app').replace(/\/$/, '');
const url = `${site}/avis`;
const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 2, color: { dark: '#3A1F0F', light: '#F7E9D8' } });
writeFileSync('public/assets/qr-avis.svg', `<!-- QR code vers ${url} — régénérer avec « npm run qr » si le domaine change -->\n${svg}`);
console.log(`QR code généré pour ${url}`);
