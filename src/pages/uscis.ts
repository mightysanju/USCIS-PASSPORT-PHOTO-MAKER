import type { Lang } from '../site';

/** From USCIS Policy Alert PA-2025-29, December 12, 2025. */
export const USCIS_NOTICE =
  'https://www.uscis.gov/newsroom/alerts/new-photo-policy-helps-prevent-immigration-fraud-through-enhanced-identity-verification';

export const FORMS: { code: string; name: Record<Lang, string>; fresh: boolean }[] = [
  { code: 'N-400', name: { en: 'Citizenship', es: 'Ciudadanía' }, fresh: true },
  { code: 'I-485', name: { en: 'Green card', es: 'Residencia permanente' }, fresh: true },
  { code: 'I-90', name: { en: 'Replace green card', es: 'Reemplazar la tarjeta verde' }, fresh: true },
  { code: 'N-600', name: { en: 'Certificate of citizenship', es: 'Certificado de ciudadanía' }, fresh: true },
  { code: 'I-765', name: { en: 'Work permit', es: 'Permiso de trabajo' }, fresh: false },
  { code: 'I-131', name: { en: 'Travel document', es: 'Documento de viaje' }, fresh: false },
];

export const USCIS_TEXT = {
  en: {
    title: 'USCIS will take this photo for you',
    lead: 'For requests filed since December 12, 2025, it doesn’t accept photos you take yourself.',
    form: 'Your form',
    freshTitle: 'New photo at your appointment',
    fresh: 'USCIS won’t reuse an old photo for this form. Watch for a biometrics notice with your date and place.',
    reuseTitle: 'USCIS may reuse a recent photo',
    reuse: 'It can use a photo it took in the last 36 months. If it needs a new one, you’ll get a biometrics notice.',
    follow: 'Always follow the current instructions for your form.',
    notice: 'Read the USCIS notice',
    make: 'Make a 2 × 2 photo anyway',
    other: 'Back to all photos',
  },
  es: {
    title: 'USCIS te tomará esta foto',
    lead: 'Para solicitudes presentadas desde el 12 de diciembre de 2025, no acepta fotos que tomes tú.',
    form: 'Tu formulario',
    freshTitle: 'Foto nueva en tu cita',
    fresh: 'USCIS no reutiliza una foto anterior para este formulario. Espera un aviso de datos biométricos con la fecha y el lugar.',
    reuseTitle: 'USCIS puede reutilizar una foto reciente',
    reuse: 'Puede usar una foto que te tomó en los últimos 36 meses. Si necesita una nueva, recibirás un aviso de datos biométricos.',
    follow: 'Sigue siempre las instrucciones vigentes de tu formulario.',
    notice: 'Leer el aviso de USCIS (en inglés)',
    make: 'Hacer una foto 2 × 2 de todos modos',
    other: 'Volver a todas las fotos',
  },
} satisfies Record<Lang, Record<string, string>>;
