/**
 * Formulaire d'avis : validation au blur, résumé d'erreurs, compteur, photo compressée (WebP 1200 px, q 0,8,
 * EXIF supprimé), honeypot, Cloudflare Turnstile, envoi à la Netlify Function submit-review.
 */
import { track } from '../lib/analytics';

const ENDPOINT = '/.netlify/functions/submit-review';
const MAX_INPUT = 8 * 1024 * 1024;
const TYPES = /^(image\/(jpeg|png|webp|heic|heif))$/i;
const NAME = /^\p{L}[\p{L}'’ -]{0,28}\s+\p{L}\.?$/u;
const inited = new WeakSet<HTMLFormElement>();
let turnstileLoading: Promise<void> | null = null;

export function initReviewForm(form: HTMLFormElement) {
  if (inited.has(form)) return;
  inited.add(form);
  const q = <T extends Element = HTMLElement>(s: string) => form.querySelector<T>(s);
  const comment = q<HTMLTextAreaElement>('textarea[name="comment"]')!;
  const counter = q('[data-counter]')!;
  const fileInput = q<HTMLInputElement>('input[type="file"]')!;
  const preview = q('[data-photo-preview]')!;
  const previewImg = preview.querySelector('img')!;
  const photoStatus = q('[data-photo-status]')!;
  const status = q('[data-status]')!;
  const submit = q<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = submit.querySelector('.btn__label')!;
  const submitText = submitLabel.textContent ?? '';
  const i18n = JSON.parse(form.dataset.i18n || '{}') as Record<string, string>;
  let photo: Blob | null = null;
  let token = '';
  let widgetId: string | undefined;

  const updateCounter = () => { counter.textContent = `${comment.value.trim().length} / 500`; };
  comment.addEventListener('input', updateCounter);
  updateCounter();

  // — Validation —
  const rules: Record<string, () => boolean> = {
    rating: () => !!q('input[name="rating"]:checked'),
    name: () => NAME.test((q<HTMLInputElement>('input[name="display_name"]')!.value || '').trim()),
    comment: () => { const n = comment.value.trim().length; return n >= 20 && n <= 500; },
    consent: () => q<HTMLInputElement>('input[name="consent"]')!.checked,
    photo: () => !fileInput.dataset.invalid,
  };
  const showError = (field: string, invalid: boolean) => {
    const wrap = q(`[data-field="${field}"]`); if (!wrap) return;
    wrap.toggleAttribute('data-invalid', invalid);
    const err = wrap.querySelector<HTMLElement>('[data-error]'); if (err) err.hidden = !invalid;
    wrap.querySelectorAll('input, textarea, select').forEach((el) => {
      if ((el as HTMLInputElement).type !== 'radio' || (el as HTMLInputElement).value === '1') el.setAttribute('aria-invalid', String(invalid));
    });
  };
  const validate = (field: string) => { const ok = rules[field](); showError(field, !ok); return ok; };
  form.querySelector('input[name="display_name"]')!.addEventListener('blur', () => validate('name'));
  comment.addEventListener('blur', () => { if (comment.value) validate('comment'); });
  form.querySelectorAll('input[name="rating"]').forEach((r) => r.addEventListener('change', () => validate('rating')));
  form.querySelector('input[name="consent"]')!.addEventListener('change', () => validate('consent'));

  // — Photo —
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    delete fileInput.dataset.invalid; photo = null; preview.hidden = true;
    if (!file) return validate('photo');
    const isHeic = /\.hei[cf]$/i.test(file.name);
    if ((!TYPES.test(file.type) && !isHeic) || file.size > MAX_INPUT) { fileInput.dataset.invalid = '1'; fileInput.value = ''; return validate('photo'); }
    validate('photo');
    photoStatus.textContent = i18n.processing;
    try {
      const { compressImage } = await import('../lib/image');
      photo = await compressImage(file);
      previewImg.src = URL.createObjectURL(photo);
      preview.hidden = false; photoStatus.textContent = '';
    } catch {
      fileInput.dataset.invalid = '1'; fileInput.value = ''; photoStatus.textContent = ''; validate('photo');
    }
  });
  q('[data-photo-remove]')!.addEventListener('click', () => {
    photo = null; fileInput.value = ''; preview.hidden = true; fileInput.focus();
  });

  // — Turnstile (chargé à l'ouverture du formulaire) —
  const siteKey = form.dataset.turnstileKey;
  const slot = q('[data-turnstile]');
  if (siteKey && slot) {
    loadTurnstile().then(() => {
      widgetId = window.turnstile?.render(slot, {
        sitekey: siteKey, language: 'fr', theme: 'light',
        callback: (t: string) => { token = t; }, 'expired-callback': () => { token = ''; }, 'error-callback': () => { token = ''; },
      });
    }).catch(() => { /* réseau : l'erreur sera signalée à l'envoi */ });
  }

  // — Envoi —
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.state === 'sending') return;
    const fields = ['rating', 'name', 'comment', 'photo', 'consent'];
    const invalid = fields.filter((f) => !validate(f));
    const summary = q('[data-error-summary]')!;
    if (invalid.length) {
      const ul = summary.querySelector('[data-error-list]')!;
      ul.replaceChildren(...invalid.map((f) => {
        const wrap = q(`[data-field="${f}"]`)!;
        const target = wrap.querySelector<HTMLElement>('input, textarea, select')!;
        const li = document.createElement('li'); const a = document.createElement('a');
        a.href = `#${target.id || ''}`; a.textContent = wrap.querySelector('[data-error]')?.textContent ?? '';
        a.addEventListener('click', (ev) => { ev.preventDefault(); target.focus(); });
        li.append(a); return li;
      }));
      summary.hidden = false;
      if (invalid.length > 1) summary.focus(); else q<HTMLElement>(`[data-field="${invalid[0]}"] input, [data-field="${invalid[0]}"] textarea`)?.focus();
      return;
    }
    summary.hidden = true;

    const data = new FormData(form);
    // Honeypot rempli → on simule un succès, sans rien envoyer.
    if ((data.get('website') as string)?.trim()) return success();

    form.dataset.state = 'sending'; submit.setAttribute('aria-disabled', 'true'); submitLabel.textContent = i18n.sending; status.textContent = '';
    try {
      const body = {
        rating: Number(data.get('rating')), display_name: String(data.get('display_name')).trim(),
        product_id: String(data.get('product_id') || '') || null, comment: String(data.get('comment')).trim(),
        consent: data.get('consent') === 'on', website: '', turnstileToken: token, photo: photo ? await toDataUrl(photo) : null,
      };
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { track('review_submit', { rating: String(body.rating) }); return success(); }
      const msg = res.status === 429 ? i18n.rate : res.status === 403 ? i18n.captcha
        : res.status === 404 || res.status === 503 ? i18n.notConfigured : i18n.network;
      fail(msg);
    } catch {
      fail(i18n.network);
    }
  });

  function fail(msg: string) {
    form.dataset.state = 'error'; submit.removeAttribute('aria-disabled'); submitLabel.textContent = i18n.retry;
    status.textContent = msg; token = ''; if (widgetId !== undefined) window.turnstile?.reset(widgetId);
  }
  function success() {
    form.dataset.state = 'done'; submitLabel.textContent = submitText;
    const ok = q<HTMLElement>('[data-success]')!; ok.hidden = false; ok.focus();
  }
}

function toDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(blob); });
}

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  turnstileLoading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.onload = () => resolve(); s.onerror = reject;
    document.head.append(s);
  });
  return turnstileLoading;
}
