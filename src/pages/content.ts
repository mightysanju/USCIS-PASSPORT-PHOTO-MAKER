import type { Lang, PageId } from '../site';

export interface Guide {
  title: string;
  description: string;
  h1: string;
  intro: string;
  cta?: { label: string; query: string };
  facts?: { title: string; rows: [string, string][] };
  sections: { h: string; p?: string; list?: string[] }[];
  faqs?: [string, string][];
  source?: { label: string; url: string };
}
export type GuideId = Exclude<PageId, 'home' | 'app'>;

const PASSPORT_RULES = 'https://travel.state.gov/en/passports/apply/help/photos.html';
const VISA_RULES = 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html';

const en: Record<GuideId, Guide> = {
  passport: {
    title: 'US Passport Photo Online: Free, Takes Itself | ClearPass',
    description: 'Take a U.S. passport photo on your phone or laptop. Get the right file for online renewal or a 2×2 print sheet for mail. Free and private, with white and other backgrounds.',
    h1: 'U.S. passport photo from your phone or laptop',
    intro: 'Renewing online needs a digital file. Applying by mail or in person needs a printed 2 × 2 in photo. Take one photo here and save it either way.',
    cta: { label: 'Take my passport photo', query: '?for=passport-online' },
    facts: { title: 'Passport photo requirements', rows: [
      ['Online renewal file', 'JPG, PNG or HEIC, 54 KB to 10 MB'], ['Printed size', '2 × 2 in (51 × 51 mm)'], ['Head height', '1 to 1⅜ in (25–35 mm)'],
      ['Background', 'White or off-white, no shadows or lines'], ['Taken', 'Within the last 6 months, in color'], ['Glasses and hats', 'Off, with medical and religious exceptions'],
    ] },
    sections: [
      { h: 'How to take a photo that passes', list: ['Stand a few feet in front of a plain white wall, so your shadow doesn’t fall on it.', 'Face a window or a lamp. Light from one side leaves half your face dark.', 'Prop your phone at eye level or have someone hold it. The State Department suggests having someone else take the photo.', 'Look straight at the camera with both eyes open and a neutral look.'] },
      { h: 'Use a real white wall if you can', p: 'The State Department asks you not to change your photo with software, phone apps, filters or AI, and it checks. That includes replacing the background. A real white wall is the safest choice. ClearPass can swap in a white background if you don’t have one, but the decision to use that photo is yours.' },
    ],
    faqs: [['Can I take my own passport photo?', 'Yes, as long as it meets the rules. Prop up your phone instead of holding it at arm’s length, or ask someone to help.'], ['Can I wear glasses?', 'No. Take them off, unless you have a signed statement from a doctor saying you can’t.'], ['Can I smile?', 'Keep a neutral expression with both eyes open and your mouth closed.'], ['What if my photo is rejected?', 'You’ll be asked for a new one, which delays your application. Retake it against a plainer wall in more even light.']],
    source: { label: 'Passport photo rules on travel.state.gov', url: PASSPORT_RULES },
  },
  ds160: {
    title: 'DS-160 Visa Photo: 600×600, Under 240 KB, Free | ClearPass',
    description: 'Make a DS-160 visa photo that fits the upload rules: square JPEG, 600×600 pixels, 240 KB or less. Automatic framing and size, right in your browser.',
    h1: 'DS-160 visa photo, sized to upload',
    intro: 'The DS-160 form accepts a square JPEG between 600 × 600 and 1200 × 1200 pixels, no larger than 240 KB. ClearPass takes the photo and saves it at 600 × 600 under that limit.',
    cta: { label: 'Take my visa photo', query: '?for=ds160' },
    facts: { title: 'DS-160 photo requirements', rows: [
      ['File type', 'JPEG (.jpg), color'], ['Size in pixels', '600 × 600 to 1200 × 1200, square'], ['File size', '240 KB or less'], ['Head height', '50–69% of the photo'],
      ['Background', 'Plain white or off-white'], ['Taken', 'Within the last 6 months'], ['Glasses', 'Off'],
    ] },
    sections: [
      { h: 'If the DS-160 rejects your photo', list: ['Too large: the file is over 240 KB. Phone photos usually are, so they need to be resized.', 'Not square: the width and height have to match.', 'Head too small or too big: it has to fill 50–69% of the height, from chin to the top of your hair.', 'Background: stand in front of a plain white wall, a few feet away.'] },
      { h: 'Bring a printed photo if your embassy asks', p: 'Some embassies want a printed 2 × 2 in photo at the interview, even when the upload worked. Check your embassy’s instructions. You can save a print sheet from the same photo.' },
    ],
    faqs: [['Can I use my passport photo for a visa?', 'Only if it was taken in the last 6 months and shows how you look now.'], ['Can I replace the background?', 'ClearPass can do it, but the State Department says visa photos must not be digitally altered. Taking it against a plain white wall is safer.'], ['Does each family member need one?', 'Yes. Everyone applying needs their own photo, children included.']],
    source: { label: 'Visa photo rules on travel.state.gov', url: VISA_RULES },
  },
  dv: {
    title: 'DV Lottery Photo: 600×600 Rules and Free Tool | ClearPass',
    description: 'Green card lottery photo rules in plain words, plus a free tool that saves a 600×600 JPEG under 240 KB. No account and no uploads.',
    h1: 'DV lottery photo: size, rules and a free photo tool',
    intro: 'A Diversity Visa entry needs a square 600 × 600 px JPEG of 240 KB or less, taken in the last six months. Take one here and it’s saved in that format.',
    cta: { label: 'Take my DV photo', query: '?for=dv' },
    facts: { title: 'DV photo requirements', rows: [
      ['File type', 'JPEG (.jpg), color'], ['Size in pixels', '600 × 600'], ['File size', '240 KB or less'], ['Head height', '50–69% of the photo'],
      ['Background', 'Plain and light, white or off-white'], ['Taken', 'Within the last 6 months'], ['Glasses', 'Off'],
    ] },
    sections: [
      { h: 'Take a new photo for every entry', p: 'Using the same photo as a previous year’s entry can disqualify you. So can a photo that has been manipulated. Don’t replace the background, smooth your skin or reuse an old picture.' },
      { h: 'Enter only on the official site', p: 'The State Department announces the entry dates each year. Enter only at dvprogram.state.gov, during those dates. Nobody can improve your chances of being selected, and ClearPass doesn’t submit entries.' },
    ],
    faqs: [['Can I use last year’s photo?', 'No. It must be from the last six months, and reusing an earlier entry’s photo can disqualify you.'], ['Does each family member need one?', 'Yes. Your spouse and each child listed on the entry need their own photo. Group photos aren’t accepted.'], ['When does the lottery open?', 'Check dvprogram.state.gov. Entries are accepted only during the dates announced there.']],
    source: { label: 'Official DV entry site', url: 'https://dvprogram.state.gov/' },
  },
  uscis: {
    title: 'USCIS Photo Requirements: Do You Still Need One? | ClearPass',
    description: 'USCIS stopped accepting photos you take yourself on December 12, 2025. See what happens for N-400, I-485, I-90, I-765 and I-131.',
    h1: 'USCIS photo requirements changed. Check before you take one',
    intro: 'For requests filed on or after December 12, 2025, USCIS doesn’t accept photos you take yourself. It uses photos taken by USCIS or another authorized entity, usually at a biometrics appointment.',
    sections: [
      { h: 'What to do now', list: ['Follow the current instructions for your form. If they still ask for a photo, do what they say.', 'Watch for a biometrics notice. It gives you the date and place of your appointment.', 'Go to the appointment. That’s where your photo is taken.'] },
      { h: 'When you still need your own photo', p: 'Passports, DS-160 visas and the green card lottery are run by the State Department, not USCIS. They still take a photo you provide.' },
    ],
    faqs: [['Do I need passport photos for the N-400?', 'USCIS takes a new photo at your appointment and won’t reuse an old one for this form.'], ['Do I need photos for an I-765 work permit?', 'USCIS may use a photo it took in the last 36 months, or call you in for a new one. Some form instructions may still mention photos, so check the current version.'], ['I filed before December 12, 2025. Does this apply?', 'The policy covers requests filed on or after that date.']],
  },
  baby: {
    title: 'Baby Passport Photo at Home: Free and Automatic | ClearPass',
    description: 'Take a baby’s passport photo at home. Lay them on a white sheet, hold your phone above and it takes the photo when they look up. Free and private.',
    h1: 'Baby passport photo without the struggle',
    intro: 'Lay your baby on a plain white sheet and hold your phone above. Baby mode is patient: it waits for the right second, takes the photo by itself and can play a sound to catch their eye.',
    cta: { label: 'Take my baby’s photo', query: '?for=passport-online&who=baby' },
    facts: { title: 'What’s different for babies', rows: [
      ['Eyes', 'Partly open is fine for a baby'], ['Background', 'A plain white or off-white sheet'], ['In the picture', 'Only your baby. No hands, toys or pacifier'], ['Size', '2 × 2 in, same as an adult'], ['Taken', 'Within the last 6 months'],
    ] },
    sections: [
      { h: 'Two ways to set it up', list: ['Lying down: spread a white sheet on a bed or the floor and lay your baby on their back.', 'Sitting: cover a car seat with a white sheet and place your baby in it.', 'Use daylight from a window. Move so your own shadow doesn’t fall on their face.', 'Try after a nap and a feed, when they’re calm and awake.'] },
      { h: 'Your baby’s photo stays with you', p: 'The camera, the checks and the finished file all stay on your device. Nothing is uploaded, and there’s no account.' },
    ],
    faqs: [['Do a newborn’s eyes have to be open?', 'Not fully. The State Department accepts a baby’s eyes partly open. Older children need their eyes open.'], ['Can I hold my baby in the photo?', 'No one else can be in the picture, and that includes your hands.'], ['How long is a child’s passport photo good for?', 'It has to be from the last 6 months when you apply.']],
    source: { label: 'Passport photo rules on travel.state.gov', url: PASSPORT_RULES },
  },
  print: {
    title: 'Print a 2×2 Passport Photo at a Pharmacy or Home | ClearPass',
    description: 'Make a 4×6, 5×7 or letter sheet of 2×2 inch passport photos and print it as a regular photo. True size at 300 dpi, with cutting lines.',
    h1: 'Print 2 × 2 passport photos for the price of a photo print',
    intro: 'Take one photo and save it as a print sheet. Order it as a regular photo print at any store or print it at home, then cut along the lines.',
    cta: { label: 'Make my print sheet', query: '?for=passport-mail' },
    facts: { title: 'Pick a sheet', rows: [['4 × 6 in, full sheet', '6 photos'], ['4 × 6 in, wide edges', '2 photos, safest at a store'], ['5 × 7 in', '6 photos with room to cut'], ['8.5 × 11 in', '12 photos, for home printers']] },
    sections: [
      { h: 'Get the size right', list: ['Choose actual size or 100%. “Fit to page” changes the size of your photo.', 'Use photo paper, matte or glossy.', 'Some stores trim the edges of a borderless 4 × 6. Pick the sheet with wide edges to avoid that.', 'Measure one before you cut the rest. It should be exactly 2 × 2 inches.'] },
    ],
    faqs: [['Can I print at CVS, Walgreens or Walmart?', 'Yes. Upload the sheet as a normal 4 × 6 photo order, not as a passport photo service.'], ['How many photos do I need?', 'A U.S. passport application needs one. Spares help if one gets damaged.']],
    source: { label: 'Passport photo rules on travel.state.gov', url: PASSPORT_RULES },
  },
  privacy: {
    title: 'Privacy | ClearPass', description: 'ClearPass processes your photo in your browser. It has no accounts and never uploads your photo.',
    h1: 'Your photo stays with you', intro: 'ClearPass has no accounts and no photo server. Everything that touches your photo happens in your browser.',
    sections: [
      { h: 'Your camera and photos', p: 'The camera turns on only when you start a photo and turns off when it’s taken. Your photo is held in the page’s memory and is gone when you close it. The only copy is the file you save.' },
      { h: 'How we back that up', p: 'The photo page is set so your browser blocks it from sending data to any other website. The software that finds your face is downloaded from this site and runs on your device. It measures position and light. It doesn’t identify you or store a face print.' },
      { h: 'What the website host sees', p: 'The site is hosted on GitHub Pages. Like any host, GitHub may log technical details of page visits, such as your IP address. Those logs never include photos.' },
      { h: 'Storage on your device', p: 'Your browser keeps a copy of the app’s own files so it opens quickly and works offline. We don’t use cookies or tracking.' },
    ],
  },
  terms: {
    title: 'Terms | ClearPass', description: 'Terms for using ClearPass, an independent photo tool.',
    h1: 'Terms of use', intro: 'ClearPass is a free, independent tool. By using it you agree to these terms.',
    sections: [
      { h: 'No guarantee of acceptance', p: 'ClearPass checks your photo against published rules, but it can miss things. The agency you apply to makes the final decision. Check the official instructions before you submit.' },
      { h: 'Not a government site', p: 'ClearPass is not affiliated with USCIS, the U.S. Department of State or any other agency. It doesn’t give legal advice or submit applications.' },
      { h: 'Your responsibility', p: 'Use a true, recent photo of the person applying. Don’t use ClearPass to make a misleading photo.' },
      { h: 'As is', p: 'The tool is provided as is, without warranties. To the extent the law allows, we aren’t liable for delays, fees or losses from its use.' },
    ],
  },
  about: {
    title: 'About ClearPass', description: 'How ClearPass takes your ID photo and where its rules come from.',
    h1: 'A photo that’s right when it’s taken', intro: 'U.S. passport rules ask for a photo that hasn’t been edited, so ClearPass helps you take a good one in the first place. If you need a different background, you can choose one, and it tells you when that may be a problem.',
    sections: [
      { h: 'How it works', p: 'Software in your browser finds your face and measures the light, the wall, your distance and your pose several times a second. When everything holds, it takes the photo, crops it to the official proportions and saves the right file.' },
      { h: 'Where the rules come from', p: 'We follow the photo rules published by the U.S. Department of State and USCIS. Rules change, so each guide links to the official page.' },
      { h: 'What it can’t check', p: 'It can’t tell whether you’re wearing glasses or when the photo was taken. It reminds you, and you make the call.' },
    ],
  },
};

const es: Record<GuideId, Guide> = {
  passport: {
    title: 'Foto para pasaporte de EE. UU. gratis en línea | ClearPass',
    description: 'Toma tu foto para el pasaporte de EE. UU. con tu teléfono o laptop. Obtén el archivo para renovar en línea o una hoja 2×2 para imprimir. Gratis y privado.',
    h1: 'Foto para pasaporte de EE. UU. desde tu teléfono o laptop',
    intro: 'Para renovar en línea necesitas un archivo digital. Por correo o en persona, una foto impresa de 2 × 2 pulgadas. Toma una foto aquí y guárdala como la necesites.',
    cta: { label: 'Tomar mi foto de pasaporte', query: '?for=passport-online' },
    facts: { title: 'Requisitos de la foto de pasaporte', rows: [
      ['Archivo para renovar en línea', 'JPG, PNG o HEIC, de 54 KB a 10 MB'], ['Tamaño impreso', '2 × 2 pulg. (51 × 51 mm)'], ['Altura de la cabeza', '1 a 1⅜ pulg. (25–35 mm)'],
      ['Fondo', 'Blanco o casi blanco, sin sombras ni líneas'], ['Tomada', 'En los últimos 6 meses, a color'], ['Lentes y sombreros', 'No, salvo excepciones médicas o religiosas'],
    ] },
    sections: [
      { h: 'Cómo tomar una foto que cumpla', list: ['Ponte a unos pasos de una pared blanca lisa, para que tu sombra no caiga en ella.', 'Mira hacia una ventana o una lámpara. La luz de lado deja media cara oscura.', 'Apoya el teléfono a la altura de los ojos o pide que lo sostengan. El Departamento de Estado sugiere que otra persona tome la foto.', 'Mira directo a la cámara con los ojos abiertos y una expresión neutral.'] },
      { h: 'Usa una pared blanca real si puedes', p: 'El Departamento de Estado pide no cambiar la foto con programas, apps, filtros ni inteligencia artificial, y lo revisa. Eso incluye reemplazar el fondo. Lo más seguro es una pared blanca real. ClearPass puede poner un fondo blanco si no la tienes, pero la decisión de usar esa foto es tuya.' },
    ],
    faqs: [['¿Puedo tomar mi propia foto de pasaporte?', 'Sí, si cumple las reglas. Apoya el teléfono en vez de sostenerlo con el brazo estirado, o pide ayuda.'], ['¿Puedo usar lentes?', 'No. Quítatelos, a menos que tengas una carta firmada por un médico que diga que no puedes.'], ['¿Puedo sonreír?', 'Mantén una expresión neutral, con los ojos abiertos y la boca cerrada.'], ['¿Qué pasa si rechazan mi foto?', 'Te pedirán una nueva y tu trámite se retrasará. Tómala otra vez con una pared más lisa y luz más pareja.']],
    source: { label: 'Reglas de fotos en travel.state.gov (en inglés)', url: PASSPORT_RULES },
  },
  ds160: {
    title: 'Foto para visa DS-160: 600×600 y menos de 240 KB | ClearPass',
    description: 'Haz tu foto para la DS-160 con el tamaño correcto: JPEG cuadrado de 600×600 píxeles y 240 KB o menos. Gratis, automático y en tu navegador.',
    h1: 'Foto para la visa DS-160, lista para subir',
    intro: 'La DS-160 acepta un JPEG cuadrado de 600 × 600 a 1200 × 1200 píxeles, de 240 KB como máximo. ClearPass toma la foto y la guarda en 600 × 600 dentro de ese límite.',
    cta: { label: 'Tomar mi foto de visa', query: '?for=ds160' },
    facts: { title: 'Requisitos de la foto para la DS-160', rows: [
      ['Tipo de archivo', 'JPEG (.jpg), a color'], ['Tamaño en píxeles', '600 × 600 a 1200 × 1200, cuadrada'], ['Peso', '240 KB o menos'], ['Altura de la cabeza', '50–69% de la foto'],
      ['Fondo', 'Liso, blanco o casi blanco'], ['Tomada', 'En los últimos 6 meses'], ['Lentes', 'No'],
    ] },
    sections: [
      { h: 'Si la DS-160 rechaza tu foto', list: ['Pesa demasiado: supera los 240 KB. Casi todas las fotos del teléfono pesan más y hay que ajustarlas.', 'No es cuadrada: el ancho y el alto deben ser iguales.', 'Cabeza muy pequeña o muy grande: debe ocupar 50–69% de la altura, de la barbilla a la parte alta del pelo.', 'Fondo: ponte a unos pasos de una pared blanca lisa.'] },
      { h: 'Lleva una foto impresa si tu embajada la pide', p: 'Algunas embajadas piden una foto impresa de 2 × 2 pulgadas en la entrevista, aunque la hayas subido bien. Revisa las instrucciones de la tuya. Puedes guardar una hoja para imprimir con la misma foto.' },
    ],
    faqs: [['¿Puedo usar mi foto de pasaporte para la visa?', 'Solo si es de los últimos 6 meses y muestra cómo te ves ahora.'], ['¿Puedo cambiar el fondo?', 'ClearPass puede hacerlo, pero el Departamento de Estado dice que las fotos de visa no deben alterarse digitalmente. Es más seguro tomarla frente a una pared blanca lisa.'], ['¿Cada familiar necesita una?', 'Sí. Cada solicitante necesita su propia foto, incluidos los niños.']],
    source: { label: 'Reglas de fotos de visa en travel.state.gov (en inglés)', url: VISA_RULES },
  },
  dv: {
    title: 'Foto para la lotería de visas: 600×600 y reglas | ClearPass',
    description: 'Reglas de la foto para la lotería de visas y una herramienta gratis que guarda un JPEG de 600×600 y menos de 240 KB. Sin cuenta y sin subir tu foto.',
    h1: 'Foto para la lotería de visas: tamaño, reglas y herramienta gratis',
    intro: 'La inscripción pide un JPEG cuadrado de 600 × 600 píxeles y 240 KB o menos, tomado en los últimos seis meses. Tómala aquí y se guarda en ese formato.',
    cta: { label: 'Tomar mi foto para la lotería', query: '?for=dv' },
    facts: { title: 'Requisitos de la foto', rows: [
      ['Tipo de archivo', 'JPEG (.jpg), a color'], ['Tamaño en píxeles', '600 × 600'], ['Peso', '240 KB o menos'], ['Altura de la cabeza', '50–69% de la foto'],
      ['Fondo', 'Liso y claro, blanco o casi blanco'], ['Tomada', 'En los últimos 6 meses'], ['Lentes', 'No'],
    ] },
    sections: [
      { h: 'Toma una foto nueva para cada inscripción', p: 'Usar la misma foto de un año anterior puede descalificarte. También una foto manipulada. No reemplaces el fondo, no suavices la piel y no uses una foto vieja.' },
      { h: 'Inscríbete solo en el sitio oficial', p: 'El Departamento de Estado anuncia las fechas cada año. Inscríbete solo en dvprogram.state.gov y durante esas fechas. Nadie puede mejorar tus posibilidades, y ClearPass no envía inscripciones.' },
    ],
    faqs: [['¿Puedo usar la foto del año pasado?', 'No. Debe ser de los últimos seis meses, y repetir la foto de otra inscripción puede descalificarte.'], ['¿Cada familiar necesita una?', 'Sí. Tu cónyuge y cada hijo incluido necesitan su propia foto. No se aceptan fotos de grupo.'], ['¿Cuándo abre la lotería?', 'Consulta dvprogram.state.gov. Solo se aceptan inscripciones en las fechas que se anuncian ahí.']],
    source: { label: 'Sitio oficial de inscripción', url: 'https://dvprogram.state.gov/' },
  },
  uscis: {
    title: 'Fotos para USCIS: ¿todavía las necesitas? | ClearPass',
    description: 'USCIS dejó de aceptar fotos tomadas por ti el 12 de diciembre de 2025. Mira qué pasa con los formularios N-400, I-485, I-90, I-765 e I-131.',
    h1: 'Cambiaron las reglas de fotos de USCIS. Revisa antes de tomar una',
    intro: 'Para solicitudes presentadas desde el 12 de diciembre de 2025, USCIS no acepta fotos que tomes tú. Usa fotos tomadas por USCIS u otra entidad autorizada, casi siempre en una cita de datos biométricos.',
    sections: [
      { h: 'Qué hacer ahora', list: ['Sigue las instrucciones vigentes de tu formulario. Si todavía piden una foto, haz lo que indican.', 'Espera el aviso de datos biométricos con la fecha y el lugar de tu cita.', 'Ve a la cita. Ahí te toman la foto.'] },
      { h: 'Cuándo sí necesitas tu propia foto', p: 'Los pasaportes, las visas DS-160 y la lotería de visas dependen del Departamento de Estado, no de USCIS. Ahí todavía entregas tu propia foto.' },
    ],
    faqs: [['¿Necesito fotos para la N-400?', 'USCIS te toma una foto nueva en la cita y no reutiliza una anterior para este formulario.'], ['¿Necesito fotos para el permiso de trabajo I-765?', 'USCIS puede usar una foto que te tomó en los últimos 36 meses o citarte para una nueva. Algunas instrucciones aún pueden mencionar fotos, así que revisa la versión vigente.'], ['Presenté mi solicitud antes del 12 de diciembre de 2025. ¿Me afecta?', 'La política cubre las solicitudes presentadas desde esa fecha.']],
  },
  baby: {
    title: 'Foto de pasaporte para bebé en casa, gratis | ClearPass',
    description: 'Toma en casa la foto de pasaporte de tu bebé. Acuéstalo en una sábana blanca, sostén el teléfono arriba y la foto se toma sola. Gratis y privado.',
    h1: 'La foto de pasaporte de tu bebé, sin complicaciones',
    intro: 'Acuesta a tu bebé sobre una sábana blanca y sostén el teléfono arriba. El modo bebé tiene paciencia: espera el momento, toma la foto solo y puede hacer un sonido para llamar su atención.',
    cta: { label: 'Tomar la foto de mi bebé', query: '?for=passport-online&who=baby' },
    facts: { title: 'Qué cambia para un bebé', rows: [
      ['Ojos', 'Entreabiertos está bien'], ['Fondo', 'Una sábana lisa, blanca o casi blanca'], ['En la foto', 'Solo tu bebé. Sin manos, juguetes ni chupón'], ['Tamaño', '2 × 2 pulg., igual que un adulto'], ['Tomada', 'En los últimos 6 meses'],
    ] },
    sections: [
      { h: 'Dos formas de prepararlo', list: ['Acostado: extiende una sábana blanca en la cama o el piso y acuesta a tu bebé boca arriba.', 'Sentado: cubre la silla del auto con una sábana blanca y siéntalo ahí.', 'Usa la luz de una ventana. Muévete para que tu sombra no caiga en su cara.', 'Inténtalo después de la siesta y de comer, cuando esté tranquilo y despierto.'] },
      { h: 'La foto de tu bebé se queda contigo', p: 'La cámara, las revisiones y el archivo final se quedan en tu dispositivo. No se sube nada y no hay cuentas.' },
    ],
    faqs: [['¿Un recién nacido debe tener los ojos abiertos?', 'No del todo. El Departamento de Estado acepta los ojos entreabiertos de un bebé. Los niños más grandes deben tenerlos abiertos.'], ['¿Puedo sostener a mi bebé en la foto?', 'No puede aparecer nadie más, ni siquiera tus manos.'], ['¿Cuánto tiempo sirve la foto?', 'Debe ser de los últimos 6 meses al presentar la solicitud.']],
    source: { label: 'Reglas de fotos en travel.state.gov (en inglés)', url: PASSPORT_RULES },
  },
  print: {
    title: 'Imprimir foto de pasaporte 2×2 en farmacia o casa | ClearPass',
    description: 'Haz una hoja 4×6, 5×7 o carta con fotos de pasaporte de 2×2 pulgadas e imprímela como una foto normal. Tamaño real y líneas para cortar.',
    h1: 'Imprime fotos de pasaporte 2 × 2 al precio de una foto normal',
    intro: 'Toma una foto y guárdala como hoja para imprimir. Pídela como una foto normal en cualquier tienda o imprímela en casa y corta por las líneas.',
    cta: { label: 'Hacer mi hoja para imprimir', query: '?for=passport-mail' },
    facts: { title: 'Elige una hoja', rows: [['4 × 6 pulg., completa', '6 fotos'], ['4 × 6 pulg., márgenes anchos', '2 fotos, lo más seguro en tienda'], ['5 × 7 pulg.', '6 fotos con espacio para cortar'], ['8.5 × 11 pulg.', '12 fotos, para imprimir en casa']] },
    sections: [
      { h: 'Que salga del tamaño correcto', list: ['Elige tamaño real o 100%. “Ajustar a la página” cambia el tamaño de tu foto.', 'Usa papel fotográfico, mate o brillante.', 'Algunas tiendas recortan los bordes de la hoja 4 × 6. Elige márgenes anchos para evitarlo.', 'Mide una antes de cortar las demás. Debe medir exactamente 2 × 2 pulgadas.'] },
    ],
    faqs: [['¿Puedo imprimir en CVS, Walgreens o Walmart?', 'Sí. Sube la hoja como un pedido normal de foto 4 × 6, no como servicio de foto de pasaporte.'], ['¿Cuántas fotos necesito?', 'La solicitud de pasaporte de EE. UU. pide una. Conviene tener extras por si se daña.']],
    source: { label: 'Reglas de fotos en travel.state.gov (en inglés)', url: PASSPORT_RULES },
  },
  privacy: {
    title: 'Privacidad | ClearPass', description: 'ClearPass procesa tu foto en tu navegador. No tiene cuentas y nunca sube tu foto.',
    h1: 'Tu foto se queda contigo', intro: 'ClearPass no tiene cuentas ni un servidor de fotos. Todo lo que toca tu foto ocurre en tu navegador.',
    sections: [
      { h: 'Tu cámara y tus fotos', p: 'La cámara se enciende solo cuando empiezas una foto y se apaga al tomarla. Tu foto queda en la memoria de la página y desaparece al cerrarla. La única copia es el archivo que guardas.' },
      { h: 'Cómo lo aseguramos', p: 'La página de la foto está configurada para que tu navegador le impida enviar datos a otro sitio web. El programa que encuentra tu cara se descarga de este sitio y funciona en tu dispositivo. Mide posición y luz. No te identifica ni guarda datos de tu rostro.' },
      { h: 'Qué ve el servicio que aloja el sitio', p: 'El sitio está en GitHub Pages. Como cualquier servicio, GitHub puede registrar datos técnicos de las visitas, como tu dirección IP. Esos registros nunca incluyen fotos.' },
      { h: 'Almacenamiento en tu dispositivo', p: 'Tu navegador guarda una copia de los archivos de la app para abrirla rápido y sin conexión. No usamos cookies ni rastreo.' },
    ],
  },
  terms: {
    title: 'Términos | ClearPass', description: 'Términos para usar ClearPass, una herramienta de fotos independiente.',
    h1: 'Términos de uso', intro: 'ClearPass es una herramienta gratuita e independiente. Al usarla aceptas estos términos.',
    sections: [
      { h: 'Sin garantía de aceptación', p: 'ClearPass revisa tu foto con las reglas publicadas, pero puede pasar algo por alto. La agencia toma la decisión final. Consulta las instrucciones oficiales antes de enviarla.' },
      { h: 'No es un sitio del gobierno', p: 'ClearPass no está afiliado a USCIS, al Departamento de Estado de EE. UU. ni a otra agencia. No da asesoría legal ni envía solicitudes.' },
      { h: 'Tu responsabilidad', p: 'Usa una foto real y reciente de la persona que presenta la solicitud. No uses ClearPass para hacer una foto engañosa.' },
      { h: 'Tal como está', p: 'La herramienta se ofrece tal como está, sin garantías. Hasta donde permite la ley, no respondemos por retrasos, cargos o pérdidas derivados de su uso.' },
    ],
  },
  about: {
    title: 'Acerca de ClearPass', description: 'Cómo ClearPass toma tu foto y de dónde vienen sus reglas.',
    h1: 'Una foto correcta desde que se toma', intro: 'Las reglas del pasaporte de EE. UU. piden una foto sin editar, por eso ClearPass te ayuda a tomar una buena desde el principio. Si necesitas otro fondo, puedes elegirlo, y te avisa cuando eso puede ser un problema.',
    sections: [
      { h: 'Cómo funciona', p: 'Un programa en tu navegador encuentra tu cara y mide la luz, la pared, la distancia y la postura varias veces por segundo. Cuando todo está bien, toma la foto, la recorta con las proporciones oficiales y guarda el archivo correcto.' },
      { h: 'De dónde vienen las reglas', p: 'Seguimos las reglas publicadas por el Departamento de Estado de EE. UU. y USCIS. Las reglas cambian, por eso cada guía enlaza a la página oficial.' },
      { h: 'Qué no puede revisar', p: 'No sabe si usas lentes ni cuándo se tomó la foto. Te lo recuerda, y tú decides.' },
    ],
  },
};
export const GUIDES: Record<Lang, Record<GuideId, Guide>> = { en, es };

export const HOME = {
  en: {
    title: 'US Passport Photo Online Free: It Takes Itself | ClearPass',
    description: 'Free U.S. passport, DS-160 visa and DV lottery photos from your phone or laptop. ClearPass guides you, takes the photo by itself and saves the right file.',
    h1: 'The U.S. passport photo that takes itself',
    intro: 'Look at your phone or laptop. ClearPass guides your light, distance and pose, takes the shot when everything lines up, and saves the file your application asks for.',
    start: 'Start my photo', check: 'Check a photo I have',
    fine: 'Free. No account. Your photo is never uploaded.',
    tags: [['Light', 'Even'], ['Eyes', 'Open, level'], ['Distance', 'Just right']],
    pick: 'What’s the photo for?',
    cards: [['Passport renewal', 'Online file, 54 KB to 10 MB', '?for=passport-online'], ['Passport by mail', 'Printed photo, 2 × 2 in', '?for=passport-mail'], ['Visa, DS-160', 'Square JPEG, up to 240 KB', '?for=ds160'], ['Green card lottery', '600 × 600 px, up to 240 KB', '?for=dv']],
    also: 'Also: India, Canada, UK and Schengen sizes, plus profile photos.',
    flow: 'One screen, start to finish',
    flowText: 'Choose once, then look at the camera. It lines you up, takes the photo and hands you the file without a page change.',
    steps: [['Choose', 'Tap what the photo is for. That sets the size and file type.'], ['Look', 'Follow one instruction at a time. The photo takes itself.'], ['Save', 'Get the exact file, or a sheet to print at any store.']],
    features: [
      ['Coaches your light', 'It spots shadows and uneven light before the photo is taken, and tells you which way to turn.', '', ''],
      ['Any background', 'No white wall? Switch to white, or pick a color, a gradient, a blur or a transparent background.', '', ''],
      ['Baby mode', 'Patient with wiggles and half-open eyes, with a sound to catch their attention.', 'Baby photo guide', 'baby'],
      ['Never leaves your device', 'The photo page is blocked from sending data to other websites. No account, no photo server.', 'How we protect it', 'privacy'],
      ['Print for the price of a photo', 'Save a 4 × 6 sheet of 2 × 2 photos, true to size, with lines to cut along.', 'Printing guide', 'print'],
      ['Works like an app', 'Use it on iPhone, Android, Mac or Windows. Add it to your home screen and it opens full screen, even offline.', '', ''],
      ['Filing with USCIS?', 'You may not need a photo. Since December 12, 2025, it doesn’t accept ones you take yourself.', 'Look up my form', 'uscis'],
    ],
    faqTitle: 'Questions people ask',
    faqs: [
      ['Can I change the background to white?', 'Yes. Pick white, off-white or another background after you take the photo. For U.S. passports, visas and the lottery, the State Department asks you not to change the photo with software, so a real white wall is the safest choice.'],
      ['Does USCIS still accept photos I take myself?', 'Not for requests filed on or after December 12, 2025. It uses photos taken by USCIS or another authorized entity.'],
      ['Is my photo uploaded anywhere?', 'No. The camera, the checks and the finished file all stay in your browser.'],
      ['Will my photo be accepted?', 'ClearPass checks the published rules it can measure. The agency makes the final decision on every photo.'],
    ],
  },
  es: {
    title: 'Foto para pasaporte de EE. UU. gratis y automática | ClearPass',
    description: 'Fotos gratis para pasaporte de EE. UU., visa DS-160 y lotería de visas desde tu teléfono o laptop. ClearPass te guía, toma la foto y guarda el archivo correcto.',
    h1: 'La foto de pasaporte de EE. UU. que se toma sola',
    intro: 'Mira tu teléfono o laptop. ClearPass guía tu luz, distancia y postura, toma la foto cuando todo está bien y guarda el archivo que pide tu trámite.',
    start: 'Empezar mi foto', check: 'Revisar una foto que tengo',
    fine: 'Gratis. Sin cuenta. Tu foto nunca se sube.',
    tags: [['Luz', 'Pareja'], ['Ojos', 'Abiertos'], ['Distancia', 'Correcta']],
    pick: '¿Para qué es la foto?',
    cards: [['Renovar pasaporte', 'Archivo en línea, 54 KB a 10 MB', '?for=passport-online'], ['Pasaporte por correo', 'Impresa, 2 × 2 pulg.', '?for=passport-mail'], ['Visa, DS-160', 'JPEG cuadrado, hasta 240 KB', '?for=ds160'], ['Lotería de visas', '600 × 600 px, hasta 240 KB', '?for=dv']],
    also: 'También: India, Canadá, Reino Unido y Schengen, y fotos de perfil.',
    flow: 'Una sola pantalla, de principio a fin',
    flowText: 'Elige una vez y mira a la cámara. Te alinea, toma la foto y te da el archivo sin cambiar de página.',
    steps: [['Elige', 'Toca para qué es la foto. Eso define el tamaño y el archivo.'], ['Mira', 'Sigue una instrucción a la vez. La foto se toma sola.'], ['Guarda', 'Recibe el archivo exacto o una hoja para imprimir en cualquier tienda.']],
    features: [
      ['Te ayuda con la luz', 'Detecta sombras y luz dispareja antes de tomar la foto y te dice hacia dónde girar.', '', ''],
      ['Cualquier fondo', '¿No tienes pared blanca? Cámbialo a blanco o elige un color, un degradado, un desenfoque o un fondo transparente.', '', ''],
      ['Modo bebé', 'Tiene paciencia con los movimientos y los ojos entreabiertos, y un sonido para llamar su atención.', 'Guía para bebés', 'baby'],
      ['Nunca sale de tu dispositivo', 'La página de la foto no puede enviar datos a otros sitios web. Sin cuenta y sin servidor de fotos.', 'Cómo la protegemos', 'privacy'],
      ['Imprime al precio de una foto', 'Guarda una hoja 4 × 6 con fotos 2 × 2 en tamaño real y líneas para cortar.', 'Guía de impresión', 'print'],
      ['Funciona como una app', 'Úsala en iPhone, Android, Mac o Windows. Agrégala a tu pantalla de inicio y se abre completa, incluso sin conexión.', '', ''],
      ['¿Trámite con USCIS?', 'Quizá no necesites una foto. Desde el 12 de diciembre de 2025 no acepta las que tomes tú.', 'Buscar mi formulario', 'uscis'],
    ],
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      ['¿Puedo cambiar el fondo a blanco?', 'Sí. Elige blanco, casi blanco u otro fondo después de tomar la foto. Para pasaportes, visas y la lotería, el Departamento de Estado pide no cambiar la foto con programas, así que lo más seguro es una pared blanca real.'],
      ['¿USCIS todavía acepta fotos que tomo yo?', 'No para solicitudes presentadas desde el 12 de diciembre de 2025. Usa fotos tomadas por USCIS u otra entidad autorizada.'],
      ['¿Mi foto se sube a algún lado?', 'No. La cámara, las revisiones y el archivo final se quedan en tu navegador.'],
      ['¿Aceptarán mi foto?', 'ClearPass revisa las reglas publicadas que puede medir. La agencia toma la decisión final sobre cada foto.'],
    ],
  },
} satisfies Record<Lang, unknown>;

export const CHROME = {
  en: { nav: { passport: 'Passport', ds160: 'Visa', dv: 'Green card lottery', uscis: 'USCIS' }, navLabel: 'Photo types', related: 'More guides', questions: 'Common questions', yourForm: 'Look up your form', source: 'Check the official rules', skip: 'Skip to content', imageAlt: 'Example photo: head and shoulders on a plain white wall', heroAlt: 'Person facing the camera inside a ring of light', footer: 'ClearPass is an independent tool. It is not affiliated with USCIS or the U.S. Department of State. The agency makes the final decision on every photo.', other: 'Español', names: { passport: 'Passport photo', ds160: 'DS-160 visa photo', dv: 'DV lottery photo', uscis: 'USCIS photo rules', baby: 'Baby passport photo', print: 'Print at a store or home', privacy: 'Privacy', terms: 'Terms', about: 'About' }, missing: ['This page isn’t here', 'It may have moved. Start again from the home page.', 'Go to the home page'] },
  es: { nav: { passport: 'Pasaporte', ds160: 'Visa', dv: 'Lotería de visas', uscis: 'USCIS' }, navLabel: 'Tipos de foto', related: 'Más guías', questions: 'Preguntas frecuentes', yourForm: 'Busca tu formulario', source: 'Consulta las reglas oficiales', skip: 'Ir al contenido', imageAlt: 'Foto de ejemplo: cabeza y hombros frente a una pared blanca lisa', heroAlt: 'Persona mirando a la cámara dentro de un aro de luz', footer: 'ClearPass es una herramienta independiente. No está afiliada a USCIS ni al Departamento de Estado de EE. UU. La agencia toma la decisión final sobre cada foto.', other: 'English', names: { passport: 'Foto de pasaporte', ds160: 'Foto de visa DS-160', dv: 'Foto para la lotería', uscis: 'Reglas de USCIS', baby: 'Foto de pasaporte de bebé', print: 'Imprimir en tienda o casa', privacy: 'Privacidad', terms: 'Términos', about: 'Acerca de' }, missing: ['', '', ''] },
} satisfies Record<Lang, unknown>;
