import { PresetId } from '../types/photo';

export type Lang = 'en' | 'es';

export interface TranslationDict {
  common: {
    brand: string;
    home: string;
    openStudio: string;
    download: string;
    specs: string;
    howItWorks: string;
    faq: string;
    switchToEs: string;
    switchToEn: string;
  };
  landing: {
    title: string;
    metaDescription: string;
    heroHeadline: string;
    heroSubhead: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    proofTitle: string;
    proofHeadLabel: string;
    proofHeadVal: string;
    proofEyeLabel: string;
    proofEyeVal: string;
    proofOutputLabel: string;
    proofOutputVal: string;
    proofFooterLeft: string;
    proofFooterRight: string;
    reqTitle: string;
    reqSubhead: string;
    reqSourceLink: string;
    specs: Array<{ label: string; value: string }>;
    doTitle: string;
    doItems: string[];
    dontTitle: string;
    dontItems: string[];
    howTitle: string;
    howSubhead: string;
    steps: Array<{ step: string; title: string; desc: string }>;
    modeCalloutTitle: string;
    modeCalloutDesc: string;
    modeCalloutPrimary: string;
    modeCalloutSecondary: string;
    faqTitle: string;
    faqSubhead: string;
    faqs: Array<{ q: string; a: string }>;
    footerDescPrefix: string;
    footerDescSuffix: string;
    footerRight: string;
    privacyLink: string;
    termsLink: string;
    aboutLink: string;
    formsTitle: string;
    formsSubhead: string;
    formsOpenBtn: string;
    pharmacyTitle: string;
    pharmacyDesc: string;
    faqExpandAll: string;
    faqCollapseAll: string;
  };
  studio: {
    titlePrefix: string;
    uscisFormLabel: string;
    notificationsLabel: string;
    dismissLabel: string;
    toolbarLabel: string;
    toastAutoFramed: string;
    toastFramingReset: string;
    toastPhotoCaptured: string;
    toastDownloaded: string;
    categories: {
      uscis: string;
      uscisShort: string;
      profile: string;
      profileShort: string;
      globalId: string;
    };
    formatLabel: string;
    tabs: {
      capture: string;
      background: string;
      frame: string;
      checks: string;
      export: string;
    };
    presets: Record<PresetId, { name: string; shortLabel: string; description: string }>;
  };
  canvas: {
    guidesOn: string;
    guidesOff: string;
    compare: string;
    circleView: string;
    autoFrame: string;
    resetTitle: string;
    liveCamera: string;
    headInOval: string;
    eyesInBand: string;
    originalTag: string;
    idlePrompt: string;
    openCamera: string;
    upload: string;
    demo: string;
    capturePhoto: string;
    capturingIn: string;
    timerOff: string;
    front: string;
    rear: string;
    stop: string;
    split: string;
    segmenting: string;
    dragHint: string;
    retakeCamera: string;
    replacePhoto: string;
    foreheadLine: string;
    eyeLine: string;
    chinLine: string;
    closeCamera: string;
    captureHint: string;
  };
  capture: {
    activeTitle: string;
    activeSubtitle: string;
    idleTitle: string;
    idleSubtitle: string;
    selectCamera: string;
    defaultCamera: string;
    openLiveCamera: string;
    uploadImage: string;
    useDemo: string;
    beforeYouCapture: string;
    tips: string[];
  };
  background: {
    title: string;
    engineMediapipe: string;
    engineFallback: string;
    engineDefault: string;
    uscisWarning: string;
    uscisCompliant: string;
    requiredForUsVisa: string;
    studioBackdrops: string;
    forProfileMode: string;
    custom: string;
    refinementTitle: string;
    edgeFeather: string;
    cutoutSensitivity: string;
    bokehStrength: string;
    options: Record<string, string>;
  };
  frame: {
    notice: string;
    rotation: string;
    exposure: string;
    naturalRange: string;
    contrast: string;
    whiteBalance: string;
    autoCenterHead: string;
    reset: string;
  };
  checks: {
    verificationSuffix: string;
    ready: string;
    review: string;
    actionNeeded: string;
    checklistTitle: string;
    checklistItems: {
      noGlasses: string;
      neutralExpression: string;
      recentSixMonths: string;
      noHatsOrUniforms: string;
    };
    complianceLabel: string;
    headLabel: string;
    exportBtn: string;
  };
  exportPanel: {
    outputFormat: string;
    pngTransparent: string;
    srgbJpeg: string;
    standardHighRes: string;
    portalSizeCap: string;
    noCap: string;
    optimizingJpeg: string;
    downloadUscis: string;
    downloadStandard: string;
    renderingHd: string;
    downloadHd: string;
    buildingSheet: string;
    downloadSheet: string;
    exportingPng: string;
    downloadTransparentPng: string;
    downloadLosslessPng: string;
    printSheetTitle: string;
    printSheetSubtitle: string;
    cutLinesLabel: string;
    cutLinesOn: string;
    cutLinesOff: string;
    printSheetTip: string;
    paperSizeLabel: string;
    printSheetHeader: string;
    paperSizes: {
      '4x6': string;
      '5x7': string;
      letter: string;
    };
  };
  policies: {
    lastUpdated: string;
    privacy: {
      title: string;
      intro: string;
      sections: Array<{ heading: string; body: string }>;
    };
    terms: {
      title: string;
      intro: string;
      sections: Array<{ heading: string; body: string }>;
    };
    about: {
      title: string;
      intro: string;
      sections: Array<{ heading: string; body: string }>;
    };
  };
}

export const TRANSLATIONS: Record<Lang, TranslationDict> = {
  en: {
    common: {
      brand: 'ClearPass Studio',
      home: 'Home',
      openStudio: 'Open Studio',
      download: 'Download',
      specs: 'Specifications',
      howItWorks: 'How it works',
      faq: 'FAQ',
      switchToEs: 'Switch language to Spanish',
      switchToEn: 'Switch language to English',
    },
    landing: {
      title: 'ClearPass Studio — USCIS & US Passport Photo Maker (2×2 in, ≤240 KB)',
      metaDescription:
        'Create USCIS, US Visa, and Passport-compliant 2×2 inch (600×600 to 1200×1200 px, ≤240 KB) photos in your browser using a phone or laptop camera. Non-distorting white background replacement, 4×6 printable sheet, travel.state.gov checks, and English/Spanish support.',
      heroHeadline: 'USCIS and US passport photos from your phone or laptop',
      heroSubhead:
        'Frame your portrait to official travel.state.gov proportions without stretching, replace uneven wall backgrounds with plain white, and export a JPEG under 240 KB on your own device.',
      heroPrimaryCta: 'Open Photo Studio',
      heroSecondaryCta: 'Try with demo portrait',
      proofTitle: 'USCIS Digital Calibration Proof',
      proofHeadLabel: 'Head height',
      proofHeadVal: '50–69% of frame',
      proofEyeLabel: 'Eye line from bottom',
      proofEyeVal: '56–69% of height',
      proofOutputLabel: 'Output file',
      proofOutputVal: 'JPEG · 184 KB / ≤ 240 KB',
      proofFooterLeft: 'Processed locally in your browser',
      proofFooterRight: 'sRGB · Pure White #FFFFFF',
      reqTitle: 'Official USCIS and US Department of State requirements',
      reqSubhead:
        'ClearPass Studio enforces the exact technical specifications published by the U.S. Department of State for digital visa uploads and 2×2 inch prints.',
      reqSourceLink: 'Source on travel.state.gov',
      specs: [
        { label: 'Aspect ratio and print size', value: '1:1 square · 2 × 2 in (51 × 51 mm)' },
        { label: 'Digital dimensions', value: '600 × 600 px to 1200 × 1200 px' },
        { label: 'Format and color space', value: 'JPEG (.jpg) · 24-bit sRGB' },
        { label: 'Maximum file size', value: '240 KB or less (compression ≤ 20:1)' },
        { label: 'Head height (chin to top)', value: '50% – 69% of height (25 – 35 mm)' },
        { label: 'Eye height from bottom', value: '56% – 69% of height (28 – 35 mm)' },
        { label: 'Background', value: 'Plain white or off-white, no shadows' },
        { label: 'Recency and pose', value: 'Taken within 6 months · neutral face' },
      ],
      doTitle: 'What passes inspection',
      doItems: [
        'Face the camera directly with full face and hairline visible',
        'Stand slightly away from a wall under even light to prevent shadows',
        'Wear normal daily clothing with no uniforms or camouflage',
        'Remove eyeglasses completely before capturing your portrait',
      ],
      dontTitle: 'Common rejection reasons',
      dontItems: [
        'Do not apply skin smoothing, beauty filters, or non-uniform stretching',
        'Do not wear hats or head coverings except for daily religious or medical wear',
        'Do not wear headphones, wireless earbuds, or hands-free devices',
        'Do not submit photos with wall corners, patterns, or glare on the face',
      ],
      howTitle: 'How ClearPass Studio works',
      howSubhead:
        'Three steps from any room to a compliant USCIS upload or clean professional headshot.',
      steps: [
        {
          step: '01',
          title: 'Capture on phone or laptop',
          desc: 'Open your live front or rear camera with the USCIS alignment guide, or upload an existing portrait.',
        },
        {
          step: '02',
          title: 'Auto-frame and whiten background',
          desc: 'On-device segmentation isolates your silhouette without altering facial proportions and sets a plain white backdrop.',
        },
        {
          step: '03',
          title: 'Download JPEG or 4×6 print sheet',
          desc: 'Export a 600×600 or 1200×1200 sRGB JPEG capped at 240 KB, or a 300 DPI sheet with six 2×2 inch prints.',
        },
      ],
      modeCalloutTitle: 'Also built for LinkedIn, resumes, and global IDs',
      modeCalloutDesc:
        'USCIS 2×2 is active by default. Inside the Studio you can switch to Pro Profile Pic (LinkedIn 1:1, Resume 4:5, Social Avatar, transparent PNG) or UK, EU, India, and Canada passport sizes.',
      modeCalloutPrimary: 'Start USCIS photo',
      modeCalloutSecondary: 'Open Profile Pic mode',
      faqTitle: 'Frequently asked questions',
      faqSubhead: 'Direct answers aligned with US Department of State photo guidelines.',
      faqs: [
        {
          q: 'What are the official USCIS and US Visa digital photo size requirements?',
          a: 'Per travel.state.gov, a US visa or passport digital photo must be a 1:1 square JPEG in 24-bit sRGB color between 600×600 and 1200×1200 pixels, with a file size of 240 KB or less. Head height must measure 50% to 69% of the total image height, and eye height must be 56% to 69% from the bottom.',
        },
        {
          q: 'Does changing the background distort my face or violate USCIS rules?',
          a: 'ClearPass Studio uses uniform 1:1 scaling so your facial proportions are never stretched or distorted, and isolates only background pixels to replace cluttered walls or shadows with plain white (#FFFFFF). Official guidelines still prohibit digital retouching of your facial features or skin.',
        },
        {
          q: 'Are my photos uploaded to a server?',
          a: 'No. All camera capture, background segmentation, cropping, and JPEG compression run locally inside your browser. Your photos never leave your phone or computer.',
        },
        {
          q: 'Can I wear eyeglasses in a US passport or USCIS visa photo?',
          a: 'No. Eyeglasses are not permitted in US passport or visa photos except in rare, medically documented cases accompanied by a signed statement from a medical professional.',
        },
        {
          q: 'How do I print my 2×2 inch passport photo at a pharmacy or at home?',
          a: 'Click Download 4×6 Printable Sheet in the Download tab. ClearPass Studio generates an 1800×1200 pixel (300 DPI) 4×6 inch JPEG containing six 2×2 inch photos with cut marks that you can print at any pharmacy photo kiosk.',
        },
        {
          q: 'Can I also make LinkedIn or professional profile pictures here?',
          a: 'Yes. Switch the preset selector from USCIS / US Visa to Pro Profile Pic to access LinkedIn, Resume (4:5), and Social Avatar sizes with studio colors, portrait blur, or transparent PNG export.',
        },
      ],
      footerDescPrefix: 'Built referencing public',
      footerDescSuffix: 'photo specifications. Not affiliated with USCIS or the U.S. Department of State.',
      footerRight: 'On-device processing · Zero server uploads',
      privacyLink: 'Privacy Policy',
      termsLink: 'Terms',
      aboutLink: 'About',
      formsTitle: 'Supported USCIS & US Visa forms',
      formsSubhead:
        'Select your exact immigration or visa form to open the studio pre-configured for 2×2 inch prints and ≤240 KB digital submission.',
      formsOpenBtn: 'Prepare photo',
      pharmacyTitle: 'Save on printing at CVS, Walgreens, or Walmart',
      pharmacyDesc:
        'Download a 4×6 in (6 photos), 5×7 in (6 photos), or 8.5×11 in Letter (12 photos) 300 DPI sheet and print it as a regular photo for pennies.',
      faqExpandAll: 'Expand all',
      faqCollapseAll: 'Collapse all',
    },
    studio: {
      titlePrefix: 'Photo Studio',
      uscisFormLabel: 'USCIS form',
      notificationsLabel: 'Studio notifications',
      dismissLabel: 'Dismiss notification',
      toolbarLabel: 'Photo stage tools',
      toastAutoFramed: 'Auto-framed to compliance guides',
      toastFramingReset: 'Framing reset to default',
      toastPhotoCaptured: 'Photo captured — adjust framing or background',
      toastDownloaded: 'Download ready',
      categories: {
        uscis: 'USCIS / US Visa',
        uscisShort: 'USCIS',
        profile: 'Pro Profile Pic',
        profileShort: 'Profile Pic',
        globalId: 'Global IDs',
      },
      formatLabel: 'Format',
      tabs: {
        capture: 'Capture',
        background: 'Backdrop',
        frame: 'Frame',
        checks: 'Checks',
        export: 'Download',
      },
      presets: {
        uscis: {
          name: 'USCIS / US Visa & Passport',
          shortLabel: 'USCIS / US Visa',
          description:
            'Official US Department of State & USCIS digital + 2×2 in print specification (600–1200 px square, ≤240 KB JPEG).',
        },
        'uk-eu': {
          name: 'UK / Schengen EU Visa & Passport',
          shortLabel: 'UK / EU (35×45mm)',
          description: 'Standard European & UK biometric passport size with 35:45 aspect ratio and light neutral backdrop.',
        },
        india: {
          name: 'India Visa / OCI / Passport',
          shortLabel: 'India (2×2 in)',
          description: '2×2 inch square Indian Passport & OCI portal format on plain white background.',
        },
        canada: {
          name: 'Canada Passport & PR',
          shortLabel: 'Canada (50×70mm)',
          description: 'IRCC 50×70 mm vertical portrait format with plain white or light background.',
        },
        'profile-linkedin': {
          name: 'LinkedIn Executive Headshot',
          shortLabel: 'LinkedIn (1:1)',
          description: 'Crisp 800×800 px square headshot with circular crop preview & studio gradients.',
        },
        'profile-resume': {
          name: 'Resume / Portfolio Portrait',
          shortLabel: 'Resume (4:5)',
          description: 'Editorial 4:5 portrait framing ideal for CVs, speaker bios, and company directories.',
        },
        'profile-social': {
          name: 'Social / Avatar High-Res',
          shortLabel: 'Social Avatar (1:1)',
          description: 'High-impact square & circular avatar for GitHub, Slack, X, and personal branding.',
        },
      },
    },
    canvas: {
        guidesOn: 'Guides on',
        guidesOff: 'Guides off',
        compare: 'Compare',
        circleView: 'Circle view',
        autoFrame: 'Auto-frame',
        resetTitle: 'Reset framing',
        liveCamera: 'Live camera',
        headInOval: 'Head in oval',
        eyesInBand: 'Eyes in band',
        originalTag: 'Original',
        idlePrompt: 'Start your camera, upload a portrait, or load the demo photo',
        openCamera: 'Open camera',
        upload: 'Upload',
        demo: 'Demo',
        capturePhoto: 'Capture photo',
        capturingIn: 'Capturing in',
        timerOff: 'Off',
        front: 'Front',
        rear: 'Rear',
        stop: 'Stop',
        split: 'Split',
        segmenting: 'Isolating subject and detecting eyes',
        dragHint: 'Drag portrait to pan · Use slider for uniform zoom',
        retakeCamera: 'Retake with camera',
        replacePhoto: 'Replace photo',
        foreheadLine: 'Forehead',
        eyeLine: 'Eyes',
        chinLine: 'Chin',
        closeCamera: 'Close',
        captureHint: 'Remove glasses · Neutral expression · Even light',
      },
      capture: {
        activeTitle: 'Camera active in viewfinder',
        activeSubtitle: 'Align your head inside the green oval and eyes inside the blue band',
        idleTitle: 'Capture with camera or upload a portrait',
        idleSubtitle: 'Drop a JPEG, PNG, or HEIC photo here, or start your live camera in the viewfinder',
        selectCamera: 'Camera',
        defaultCamera: 'Default camera',
        openLiveCamera: 'Open live camera',
        uploadImage: 'Upload image',
        useDemo: 'Use demo portrait',
        beforeYouCapture: 'Before you capture',
        tips: [
          'Remove eyeglasses so both eyes are clearly visible with zero glare',
          'Face even indoor daylight or a window to avoid shadows on one side',
          'Keep a neutral expression with mouth closed and shoulders square',
        ],
      },
      background: {
        title: 'Background replacement',
        engineMediapipe: 'MediaPipe segmentation active',
        engineFallback: 'On-device adaptive matting',
        engineDefault: 'Non-distorting subject cutout',
        uscisWarning:
          'USCIS rules require a plain white or off-white background. Switch back to Pure White before submitting.',
        uscisCompliant: 'USCIS compliant',
        requiredForUsVisa: 'Required for US visa',
        studioBackdrops: 'Profile studio backdrops',
        forProfileMode: 'For Profile Pic mode',
        custom: 'Custom',
        refinementTitle: 'Cutout edge refinement',
        edgeFeather: 'Edge feather',
        cutoutSensitivity: 'Cutout sensitivity',
        bokehStrength: 'Bokeh blur strength',
        options: {
          'pure-white': 'Pure White',
          'off-white': 'Soft Off-White',
          'light-pearl': 'Light Pearl',
          'slate-studio': 'Studio Slate',
          'exec-navy': 'Executive Navy',
          'grad-ocean': 'Ocean Glass',
          'grad-indigo': 'Midnight Studio',
          'grad-warm': 'Warm Sandstone',
          'blur-bokeh': 'Portrait Bokeh',
          transparent: 'Transparent PNG',
        },
      },
      frame: {
        notice: 'Framing enforces uniform 1:1 scaling so facial proportions are never distorted.',
        rotation: 'Straighten / rotation',
        exposure: 'Exposure',
        naturalRange: '(natural range)',
        contrast: 'Contrast',
        whiteBalance: 'White balance',
        autoCenterHead: 'Auto-center head',
        reset: 'Reset',
      },
      checks: {
        verificationSuffix: 'verification',
        ready: 'Portal ready',
        review: 'Adjustment recommended',
        actionNeeded: 'Action needed',
        checklistTitle: 'Pose and appearance self-check (travel.state.gov)',
        checklistItems: {
          noGlasses: 'Eyeglasses removed (no glare or frames)',
          neutralExpression: 'Neutral expression, both eyes open, facing camera directly',
          recentSixMonths: 'Taken within the last 6 months and not digitally retouched',
          noHatsOrUniforms: 'Daily attire (no hats, headphones, camouflage, or uniforms)',
        },
        complianceLabel: 'Compliance',
        headLabel: 'Head',
        exportBtn: 'Export',
      },
      exportPanel: {
        outputFormat: 'Output format',
        pngTransparent: 'PNG (Transparent)',
        srgbJpeg: '24-bit sRGB JPEG',
        standardHighRes: 'Standard / High-res',
        portalSizeCap: 'Portal size cap',
        noCap: 'No cap',
        optimizingJpeg: 'Optimizing JPEG',
        downloadUscis: 'Download USCIS photo (600×600)',
        downloadStandard: 'Download standard',
        renderingHd: 'Rendering high-res',
        downloadHd: 'Download high-res',
        buildingSheet: 'Building 4×6 sheet',
        downloadSheet: 'Download 4×6 print sheet (6 photos)',
        exportingPng: 'Exporting PNG',
        downloadTransparentPng: 'Download transparent PNG',
        downloadLosslessPng: 'Download lossless PNG',
        printSheetTitle: '4×6 Printable Sheet (6 Photos)',
        printSheetSubtitle: '1800 × 1200 px · 300 DPI · Six 2×2 in prints',
        cutLinesLabel: 'Cut guides',
        cutLinesOn: 'On',
        cutLinesOff: 'Off',
        printSheetTip: 'Print as a standard photo at any pharmacy kiosk (CVS, Walgreens, Walmart) or home printer without scaling.',
        paperSizeLabel: 'Paper size',
        printSheetHeader: 'Printable Sheet Template',
        paperSizes: {
          '4x6': '4×6 in (6×)',
          '5x7': '5×7 in (6×)',
          letter: '8.5×11 in (12×)',
        },
      },
      policies: {
        lastUpdated: 'Updated December 2026',
        privacy: {
          title: 'Privacy Policy',
          intro:
            'ClearPass Studio is designed so your passport, visa, and profile photos remain strictly private on your own device.',
          sections: [
            {
              heading: '1. Zero Photo Uploads (100% On-Device Processing)',
              body: 'All live camera streams, portrait uploads, MediaPipe background segmentation, framing adjustments, and JPEG/PNG exports execute locally inside your web browser. Your images are never transmitted to, stored on, or analyzed by our servers.',
            },
            {
              heading: '2. Browser Storage & Language Preference',
              body: 'ClearPass Studio stores only your active session language selection (English or Spanish) in browser session storage. No biometric templates or photo data are persisted after you close the tab.',
            },
            {
              heading: '3. Google AdSense & Advertising Cookies',
              body: 'When advertising is enabled, third-party vendors including Google use cookies (such as the DoubleClick cookie) to serve ads based on prior visits to this website or other websites. You may opt out of personalized advertising by visiting Google Ads Settings (adssettings.google.com) or aboutads.info.',
            },
            {
              heading: '4. Official Guidelines & Contact',
              body: 'This tool formats images according to publicly available U.S. Department of State (travel.state.gov) specifications. For questions or feedback, open an issue on the project GitHub repository.',
            },
          ],
        },
        terms: {
          title: 'Terms of Service',
          intro:
            'By using ClearPass Studio, you agree to the following terms regarding image preparation and compliance.',
          sections: [
            {
              heading: '1. Independent Utility — No Government Affiliation',
              body: 'ClearPass Studio is an independent browser tool and is not affiliated with, endorsed by, or connected to USCIS, the U.S. Department of State, or any foreign government agency.',
            },
            {
              heading: '2. Applicant Responsibility',
              body: 'While ClearPass Studio enforces official pixel dimensions, aspect ratios, head/eye geometry guides, and ≤240 KB JPEG size limits, final acceptance of any passport or visa photo rests with the reviewing officer or portal. Always verify neutral expression, absence of eyeglasses, and even natural lighting.',
            },
            {
              heading: '3. Availability & Warranty',
              body: 'ClearPass Studio is provided free of charge on an "as is" basis without warranties of any kind.',
            },
          ],
        },
        about: {
          title: 'About ClearPass Studio',
          intro:
            'ClearPass Studio helps applicants create compliant USCIS, US Visa, and Passport photos — plus clean professional profile pictures — directly from a phone or laptop camera.',
          sections: [
            {
              heading: 'How It Works Technically',
              body: 'Unlike upload-based photo apps, ClearPass Studio pairs WebRTC camera capture with client-side portrait segmentation and uniform 1:1 scaling so faces are never stretched or sent over the internet.',
            },
            {
              heading: 'Support & Source Code',
              body: 'ClearPass Studio is maintained openly on GitHub at github.com/mightysanju/USCIS-PASSPORT-PHOTO-MAKER.',
            },
          ],
        },
      },
    },
  es: {
    common: {
      brand: 'ClearPass Studio',
      home: 'Inicio',
      openStudio: 'Abrir Estudio',
      download: 'Descargar',
      specs: 'Requisitos',
      howItWorks: 'Cómo funciona',
      faq: 'Preguntas',
      switchToEs: 'Cambiar idioma a español',
      switchToEn: 'Cambiar idioma a inglés',
    },
    landing: {
      title: 'ClearPass Studio — Fotos para USCIS y Pasaporte EE. UU. (2×2 pulg., ≤240 KB)',
      metaDescription:
        'Crea fotos para USCIS, Visa y Pasaporte de EE. UU. de 2×2 pulgadas (600×600 a 1200×1200 px, ≤240 KB) en tu navegador con cámara de teléfono o portátil. Cambio a fondo blanco sin deformación, lámina 4×6 para imprimir y soporte en inglés y español.',
      heroHeadline: 'Fotos para USCIS y pasaporte de EE. UU. desde tu teléfono o portátil',
      heroSubhead:
        'Encuadra tu retrato con las proporciones oficiales de travel.state.gov sin deformar el rostro, cambia paredes irregulares por fondo blanco liso y exporta un JPEG menor de 240 KB en tu propio dispositivo.',
      heroPrimaryCta: 'Abrir Estudio de Fotos',
      heroSecondaryCta: 'Probar con retrato de ejemplo',
      proofTitle: 'Prueba de Calibración Digital USCIS',
      proofHeadLabel: 'Altura de cabeza',
      proofHeadVal: '50–69% del cuadro',
      proofEyeLabel: 'Nivel de ojos desde abajo',
      proofEyeVal: '56–69% de altura',
      proofOutputLabel: 'Archivo final',
      proofOutputVal: 'JPEG · 184 KB / ≤ 240 KB',
      proofFooterLeft: 'Procesado localmente en tu navegador',
      proofFooterRight: 'sRGB · Blanco Puro #FFFFFF',
      reqTitle: 'Requisitos oficiales de USCIS y del Departamento de Estado',
      reqSubhead:
        'ClearPass Studio aplica las especificaciones técnicas publicadas por el Departamento de Estado de EE. UU. para envíos digitales de visa e impresiones de 2×2 pulgadas.',
      reqSourceLink: 'Fuente en travel.state.gov',
      specs: [
        { label: 'Proporción e impresión', value: '1:1 cuadrado · 2 × 2 pulg. (51 × 51 mm)' },
        { label: 'Dimensiones digitales', value: '600 × 600 px a 1200 × 1200 px' },
        { label: 'Formato y espacio de color', value: 'JPEG (.jpg) · sRGB de 24 bits' },
        { label: 'Tamaño máximo de archivo', value: '240 KB o menos (compresión ≤ 20:1)' },
        { label: 'Tamaño de cabeza (mentón a coronilla)', value: '50% – 69% de altura (25 – 35 mm)' },
        { label: 'Altura de ojos desde abajo', value: '56% – 69% de altura (28 – 35 mm)' },
        { label: 'Fondo', value: 'Blanco o blanco suave liso, sin sombras' },
        { label: 'Antigüedad y postura', value: 'Tomada en los últimos 6 meses · rostro neutral' },
      ],
      doTitle: 'Qué cumple la inspección',
      doItems: [
        'Mira directamente a la cámara con el rostro completo y la línea del cabello visibles',
        'Colócate un poco separado de la pared con luz uniforme para evitar sombras',
        'Usa ropa diaria normal, sin uniformes ni camuflaje',
        'Quítate los anteojos por completo antes de tomar el retrato',
      ],
      dontTitle: 'Motivos frecuentes de rechazo',
      dontItems: [
        'No apliques retoques de piel, filtros ni estiramientos desproporcionados',
        'No uses sombreros ni pañuelos salvo por uso diario religioso o médico',
        'No uses audífonos, auriculares inalámbricos ni dispositivos manos libres',
        'No envíes fotos con esquinas de pared, texturas ni reflejos en el rostro',
      ],
      howTitle: 'Cómo funciona ClearPass Studio',
      howSubhead:
        'Tres pasos desde cualquier habitación hasta una foto lista para USCIS o un retrato profesional.',
      steps: [
        {
          step: '01',
          title: 'Captura desde teléfono o portátil',
          desc: 'Abre tu cámara frontal o trasera con la guía de alineación USCIS, o sube una foto existente.',
        },
        {
          step: '02',
          title: 'Encuadra y cambia el fondo a blanco',
          desc: 'La segmentación en tu dispositivo aísla tu silueta sin alterar tus facciones y coloca un fondo blanco uniforme.',
        },
        {
          step: '03',
          title: 'Descarga JPEG o lámina 4×6',
          desc: 'Exporta un JPEG sRGB de 600×600 o 1200×1200 optimizado bajo 240 KB, o una hoja de 300 DPI con seis fotos de 2×2.',
        },
      ],
      modeCalloutTitle: 'También diseñado para LinkedIn, currículums y documentos globales',
      modeCalloutDesc:
        'El formato USCIS 2×2 viene activo por defecto. Dentro del Estudio puedes cambiar a Foto de Perfil Pro (LinkedIn 1:1, Currículum 4:5, Avatar Social, PNG transparente) o pasaportes de Reino Unido, UE, India y Canadá.',
      modeCalloutPrimary: 'Crear foto USCIS',
      modeCalloutSecondary: 'Abrir modo Foto de Perfil',
      faqTitle: 'Preguntas frecuentes',
      faqSubhead: 'Respuestas directas basadas en las normas del Departamento de Estado de EE. UU.',
      faqs: [
        {
          q: '¿Cuáles son los requisitos oficiales de tamaño digital para USCIS y visa de EE. UU.?',
          a: 'Según travel.state.gov, la foto digital debe ser un JPEG cuadrado 1:1 en color sRGB de 24 bits entre 600×600 y 1200×1200 píxeles, con un peso máximo de 240 KB. La cabeza debe ocupar entre 50% y 69% de la altura total y los ojos entre 56% y 69% desde la base.',
        },
        {
          q: '¿Cambiar el fondo distorsiona mi rostro o incumple las normas de USCIS?',
          a: 'ClearPass Studio aplica escala uniforme 1:1 para no deformar tus facciones y solo reemplaza los píxeles del fondo por blanco puro (#FFFFFF). Las reglas oficiales prohíben retocar rasgos faciales o suavizar la piel.',
        },
        {
          q: '¿Mis fotos se suben a algún servidor?',
          a: 'No. Toda la captura de cámara, segmentación, recorte y compresión JPEG se ejecutan localmente en tu navegador. Tus fotos nunca salen de tu teléfono o computadora.',
        },
        {
          q: '¿Puedo usar anteojos en una foto de pasaporte o visa de EE. UU.?',
          a: 'No. No se permiten anteojos en fotos de pasaporte o visa estadounidense, salvo excepciones médicas documentadas con una declaración firmada por un médico.',
        },
        {
          q: '¿Cómo imprimo mi foto de 2×2 pulgadas en una farmacia o en casa?',
          a: 'Haz clic en Descargar lámina 4×6 en la pestaña Descargar. ClearPass Studio genera un JPEG de 1800×1200 píxeles (300 DPI) con seis fotos de 2×2 pulgadas y marcas de corte.',
        },
        {
          q: '¿También puedo crear fotos profesionales para LinkedIn o currículum?',
          a: 'Sí. Cambia el selector superior de USCIS / Visa EE. UU. a Foto de Perfil Pro para usar tamaños de LinkedIn, Currículum (4:5) y Avatar Social con fondos de estudio, desenfoque o PNG transparente.',
        },
      ],
      footerDescPrefix: 'Creado usando las especificaciones públicas de',
      footerDescSuffix: 'No afiliado a USCIS ni al Departamento de Estado de EE. UU.',
      footerRight: 'Procesamiento local · Sin subidas a servidores',
      privacyLink: 'Privacidad',
      termsLink: 'Términos',
      aboutLink: 'Acerca de',
      formsTitle: 'Formularios USCIS y Visa EE. UU. compatibles',
      formsSubhead:
        'Elige tu formulario de inmigración o visa para abrir el estudio preconfigurado en 2×2 pulgadas y archivo digital ≤240 KB.',
      formsOpenBtn: 'Preparar foto',
      pharmacyTitle: 'Ahorra imprimiendo en CVS, Walgreens o Walmart',
      pharmacyDesc:
        'Descarga una lámina de 300 DPI en 4×6 pulg. (6 fotos), 5×7 pulg. (6 fotos) o Carta 8.5×11 pulg. (12 fotos) e imprímela como fotografía estándar.',
      faqExpandAll: 'Expandir todo',
      faqCollapseAll: 'Contraer todo',
    },
    studio: {
      titlePrefix: 'Estudio de Fotos',
      uscisFormLabel: 'Formulario',
      notificationsLabel: 'Notificaciones del estudio',
      dismissLabel: 'Cerrar notificación',
      toolbarLabel: 'Herramientas del visor',
      toastAutoFramed: 'Autoencuadre aplicado a las guías',
      toastFramingReset: 'Encuadre restablecido',
      toastPhotoCaptured: 'Foto capturada — ajusta encuadre o fondo',
      toastDownloaded: 'Descarga lista',
      categories: {
        uscis: 'USCIS / Visa EE. UU.',
        uscisShort: 'USCIS',
        profile: 'Foto de Perfil Pro',
        profileShort: 'Perfil Pro',
        globalId: 'IDs Globales',
      },
      formatLabel: 'Formato',
      tabs: {
        capture: 'Capturar',
        background: 'Fondo',
        frame: 'Encuadre',
        checks: 'Control',
        export: 'Descargar',
      },
      presets: {
        uscis: {
          name: 'USCIS / Visa y Pasaporte EE. UU.',
          shortLabel: 'USCIS / Visa',
          description:
            'Especificación oficial digital e impresa 2×2 pulg. del Departamento de Estado y USCIS (600–1200 px, ≤240 KB JPEG).',
        },
        'uk-eu': {
          name: 'Visa y Pasaporte Reino Unido / UE Schengen',
          shortLabel: 'UK / UE (35×45mm)',
          description: 'Tamaño biométrico europeo y británico con proporción 35:45 y fondo neutro claro.',
        },
        india: {
          name: 'Visa India / OCI / Pasaporte',
          shortLabel: 'India (2×2 pulg.)',
          description: 'Formato cuadrado 2×2 pulgadas para pasaporte e OCI de India sobre fondo blanco liso.',
        },
        canada: {
          name: 'Pasaporte y PR de Canadá',
          shortLabel: 'Canadá (50×70mm)',
          description: 'Formato vertical IRCC 50×70 mm con fondo blanco o claro liso.',
        },
        'profile-linkedin': {
          name: 'Retrato Ejecutivo para LinkedIn',
          shortLabel: 'LinkedIn (1:1)',
          description: 'Retrato cuadrado de 800×800 px con vista circular y fondos de estudio.',
        },
        'profile-resume': {
          name: 'Retrato para Currículum / Portafolio',
          shortLabel: 'Currículum (4:5)',
          description: 'Encuadre editorial 4:5 ideal para CV, biografías y directorios profesionales.',
        },
        'profile-social': {
          name: 'Avatar Social Alta Resolución',
          shortLabel: 'Avatar Social (1:1)',
          description: 'Avatar cuadrado y circular de alta definición para GitHub, Slack, X y marca personal.',
        },
      },
    },
    canvas: {
        guidesOn: 'Guías sí',
        guidesOff: 'Guías no',
        compare: 'Comparar',
        circleView: 'Vista circular',
        autoFrame: 'Autoencuadre',
        resetTitle: 'Restablecer encuadre',
        liveCamera: 'Cámara en vivo',
        headInOval: 'Cabeza en óvalo',
        eyesInBand: 'Ojos en banda',
        originalTag: 'Original',
        idlePrompt: 'Abre tu cámara, sube un retrato o prueba la foto de ejemplo',
        openCamera: 'Abrir cámara',
        upload: 'Subir',
        demo: 'Ejemplo',
        capturePhoto: 'Tomar foto',
        capturingIn: 'Capturando en',
        timerOff: 'No',
        front: 'Frontal',
        rear: 'Trasera',
        stop: 'Detener',
        split: 'Dividir',
        segmenting: 'Aislando sujeto y detectando ojos',
        dragHint: 'Arrastra para mover · Usa el control para zoom uniforme',
        retakeCamera: 'Repetir con cámara',
        replacePhoto: 'Cambiar foto',
        foreheadLine: 'Frente',
        eyeLine: 'Ojos',
        chinLine: 'Mentón',
        closeCamera: 'Cerrar',
        captureHint: 'Sin anteojos · Expresión neutral · Luz uniforme',
      },
      capture: {
        activeTitle: 'Cámara activa en el visor',
        activeSubtitle: 'Alinea tu cabeza dentro del óvalo verde y los ojos en la banda azul',
        idleTitle: 'Captura con cámara o sube un retrato',
        idleSubtitle: 'Arrastra una foto JPEG, PNG o HEIC aquí, o inicia la cámara en el visor',
        selectCamera: 'Cámara',
        defaultCamera: 'Cámara predeterminada',
        openLiveCamera: 'Abrir cámara en vivo',
        uploadImage: 'Subir imagen',
        useDemo: 'Usar retrato de ejemplo',
        beforeYouCapture: 'Antes de capturar',
        tips: [
          'Quítate los anteojos para que ambos ojos se vean claros y sin reflejos',
          'Colócate frente a luz uniforme o una ventana para evitar sombras laterales',
          'Mantén una expresión neutral, boca cerrada y hombros rectos',
        ],
      },
      background: {
        title: 'Cambio de fondo',
        engineMediapipe: 'Segmentación MediaPipe activa',
        engineFallback: 'Recorte adaptativo en dispositivo',
        engineDefault: 'Recorte sin deformar el sujeto',
        uscisWarning:
          'Las normas de USCIS exigen fondo blanco o blanco suave liso. Cambia a Blanco Puro antes de enviar.',
        uscisCompliant: 'Apto para USCIS',
        requiredForUsVisa: 'Requerido para visa EE. UU.',
        studioBackdrops: 'Fondos de estudio para perfil',
        forProfileMode: 'Para modo Foto de Perfil',
        custom: 'Personalizado',
        refinementTitle: 'Ajuste de bordes del recorte',
        edgeFeather: 'Suavizado de borde',
        cutoutSensitivity: 'Sensibilidad de recorte',
        bokehStrength: 'Intensidad de desenfoque',
        options: {
          'pure-white': 'Blanco Puro',
          'off-white': 'Blanco Suave',
          'light-pearl': 'Perla Claro',
          'slate-studio': 'Pizarra Estudio',
          'exec-navy': 'Azul Ejecutivo',
          'grad-ocean': 'Cristal Océano',
          'grad-indigo': 'Estudio Nocturno',
          'grad-warm': 'Arena Cálida',
          'blur-bokeh': 'Desenfoque Retrato',
          transparent: 'PNG Transparente',
        },
      },
      frame: {
        notice: 'El encuadre aplica escala uniforme 1:1 para nunca deformar tus facciones.',
        rotation: 'Enderezar / rotación',
        exposure: 'Exposición',
        naturalRange: '(rango natural)',
        contrast: 'Contraste',
        whiteBalance: 'Balance de blancos',
        autoCenterHead: 'Centrar cabeza',
        reset: 'Restablecer',
      },
      checks: {
        verificationSuffix: 'verificación',
        ready: 'Lista para portal',
        review: 'Ajuste recomendado',
        actionNeeded: 'Requiere acción',
        checklistTitle: 'Autoverificación de postura (travel.state.gov)',
        checklistItems: {
          noGlasses: 'Sin anteojos (ni reflejos o marcos)',
          neutralExpression: 'Expresión neutral, ojos abiertos, mirando directo a cámara',
          recentSixMonths: 'Tomada en los últimos 6 meses y sin retoque digital',
          noHatsOrUniforms: 'Ropa diaria (sin gorras, audífonos, camuflaje ni uniformes)',
        },
        complianceLabel: 'Cumplimiento',
        headLabel: 'Cabeza',
        exportBtn: 'Exportar',
      },
      exportPanel: {
        outputFormat: 'Formato de salida',
        pngTransparent: 'PNG (Transparente)',
        srgbJpeg: 'JPEG sRGB 24 bits',
        standardHighRes: 'Estándar / Alta res.',
        portalSizeCap: 'Límite del portal',
        noCap: 'Sin límite',
        optimizingJpeg: 'Optimizando JPEG',
        downloadUscis: 'Descargar foto USCIS (600×600)',
        downloadStandard: 'Descargar estándar',
        renderingHd: 'Generando alta res.',
        downloadHd: 'Descargar alta res.',
        buildingSheet: 'Creando lámina 4×6',
        downloadSheet: 'Descargar lámina 4×6 (6 fotos)',
        exportingPng: 'Exportando PNG',
        downloadTransparentPng: 'Descargar PNG transparente',
        downloadLosslessPng: 'Descargar PNG sin pérdida',
        printSheetTitle: 'Lámina Imprimible 4×6 (6 Fotos)',
        printSheetSubtitle: '1800 × 1200 px · 300 DPI · Seis fotos de 2×2 pulg.',
        cutLinesLabel: 'Guías de corte',
        cutLinesOn: 'Sí',
        cutLinesOff: 'No',
        printSheetTip: 'Imprime como fotografía estándar en farmacia (CVS, Walgreens, Walmart) o en casa sin ajustar la escala.',
        paperSizeLabel: 'Tamaño de hoja',
        printSheetHeader: 'Plantilla Imprimible',
        paperSizes: {
          '4x6': '4×6 pulg. (6×)',
          '5x7': '5×7 pulg. (6×)',
          letter: 'Carta (12×)',
        },
      },
      policies: {
        lastUpdated: 'Actualizado en diciembre de 2026',
        privacy: {
          title: 'Política de Privacidad',
          intro:
            'ClearPass Studio está diseñado para que tus fotos de pasaporte, visa y perfil permanezcan estrictamente privadas en tu dispositivo.',
          sections: [
            {
              heading: '1. Cero Subidas de Fotos (100% en tu Dispositivo)',
              body: 'La cámara en vivo, carga de retratos, segmentación de fondo con MediaPipe, encuadre y exportación JPEG/PNG se ejecutan localmente en tu navegador. Tus imágenes nunca se envían ni se almacenan en servidores.',
            },
            {
              heading: '2. Almacenamiento del Navegador e Idioma',
              body: 'ClearPass Studio solo guarda tu idioma elegido durante la sesión (inglés o español). Ningún dato biométrico ni fotografía se conserva al cerrar la pestaña.',
            },
            {
              heading: '3. Cookies de Publicidad y Google AdSense',
              body: 'Cuando la publicidad está activa, proveedores externos incluido Google utilizan cookies para mostrar anuncios relevantes según visitas previas. Puedes desactivar la publicidad personalizada en la Configuración de anuncios de Google (adssettings.google.com) o aboutads.info.',
            },
            {
              heading: '4. Guías Oficiales y Contacto',
              body: 'Esta herramienta formatea imágenes según las especificaciones públicas del Departamento de Estado de EE. UU. (travel.state.gov). Para consultas, abre un issue en el repositorio de GitHub.',
            },
          ],
        },
        terms: {
          title: 'Términos de Servicio',
          intro:
            'Al usar ClearPass Studio aceptas las siguientes condiciones sobre preparación y verificación de fotografías.',
          sections: [
            {
              heading: '1. Herramienta Independiente — Sin Afiliación Gubernamental',
              body: 'ClearPass Studio es una utilidad web independiente y no está afiliada ni respaldada por USCIS, el Departamento de Estado de EE. UU. ni ninguna agencia gubernamental.',
            },
            {
              heading: '2. Responsabilidad del Solicitante',
              body: 'Aunque ClearPass Studio aplica dimensiones en píxeles, proporción 1:1, guías de cabeza/ojos y el límite de 240 KB, la aprobación final depende del oficial o portal receptor. Verifica siempre expresión neutral, ausencia de anteojos e iluminación uniforme.',
            },
            {
              heading: '3. Disponibilidad',
              body: 'ClearPass Studio se ofrece de forma gratuita tal como está, sin garantías de ningún tipo.',
            },
          ],
        },
        about: {
          title: 'Acerca de ClearPass Studio',
          intro:
            'ClearPass Studio ayuda a solicitantes a crear fotos compatibles con USCIS, visas y pasaportes de EE. UU., además de retratos profesionales, directo desde el teléfono o portátil.',
          sections: [
            {
              heading: 'Cómo Funciona Técnicamente',
              body: 'A diferencia de sitios que suben tus fotos a la nube, ClearPass Studio combina captura WebRTC con segmentación local en tu navegador y escala uniforme 1:1 para nunca deformar tu rostro.',
            },
            {
              heading: 'Código Fuente y Soporte',
              body: 'ClearPass Studio está publicado en GitHub en github.com/mightysanju/USCIS-PASSPORT-PHOTO-MAKER.',
            },
          ],
        },
      },
    },
};
