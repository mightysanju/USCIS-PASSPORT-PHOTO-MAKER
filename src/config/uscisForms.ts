export type UscisFormCode = 'I-765' | 'I-485' | 'N-400' | 'I-130' | 'I-131' | 'DS-160';

export interface UscisFormSpec {
  code: UscisFormCode;
  enTitle: string;
  esTitle: string;
  enNote: string;
  esNote: string;
  enBadge: string;
  esBadge: string;
}

export const USCIS_FORMS: UscisFormSpec[] = [
  {
    code: 'I-765',
    enTitle: 'Work Permit (EAD)',
    esTitle: 'Permiso de Trabajo (EAD)',
    enNote: '2×2 in prints or ≤240 KB digital upload',
    esNote: 'Impresión 2×2 pulg. o archivo digital ≤240 KB',
    enBadge: 'Mailed / Online',
    esBadge: 'Papel / En línea',
  },
  {
    code: 'I-485',
    enTitle: 'Green Card (Adjustment)',
    esTitle: 'Residencia (Green Card)',
    enNote: '2×2 in spec; check latest ASC biometrics note',
    esNote: 'Formato 2×2 pulg.; revisa aviso de biometría ASC',
    enBadge: '2×2 in Spec',
    esBadge: 'Formato 2×2',
  },
  {
    code: 'N-400',
    enTitle: 'US Citizenship',
    esTitle: 'Ciudadanía (N-400)',
    enNote: '600–1200 px digital or 2×2 in print backup',
    esNote: 'Digital 600–1200 px o respaldo impreso 2×2',
    enBadge: 'Naturalization',
    esBadge: 'Naturalización',
  },
  {
    code: 'I-130',
    enTitle: 'Family Petition',
    esTitle: 'Petición Familiar',
    enNote: 'Petitioner & spouse 2×2 in photos per instructions',
    esNote: 'Fotos 2×2 del peticionario y cónyuge según guía',
    enBadge: 'Petitioner / Spouse',
    esBadge: 'Peticionario',
  },
  {
    code: 'I-131',
    enTitle: 'Travel / Advance Parole',
    esTitle: 'Permiso de Viaje',
    enNote: 'Two 2×2 in photos on plain white background',
    esNote: 'Dos fotos 2×2 pulg. en fondo blanco liso',
    enBadge: 'Paper / Travel',
    esBadge: 'Viaje',
  },
  {
    code: 'DS-160',
    enTitle: 'US Visa Portal',
    esTitle: 'Portal Visa EE. UU.',
    enNote: '600×600 px sRGB JPEG strictly ≤240 KB',
    esNote: 'JPEG sRGB 600×600 px menor a 240 KB',
    enBadge: 'Digital Portal',
    esBadge: 'Portal Digital',
  },
];
