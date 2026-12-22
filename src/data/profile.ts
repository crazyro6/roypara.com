// Todo el contenido personal del portfolio vive aquí.
// Los textos traducibles van como { es, en }; el resto es igual en ambos idiomas.

import type { T } from "@/i18n/ui";
import rocketLeague from "@/assets/rocket-league.png";

export const profile = {
  name: "Roy Para Olivera",
  shortName: "Roy Para",
  role: {
    es: "Desarrollador full-stack en formación",
    en: "Full-stack developer in training",
  } satisfies T,
  location: "Vecindario, Gran Canaria",
  coordinates: "27°50′N 15°26′W",
  timeZone: "Atlantic/Canary",
  // Presentación de la portada, en primera persona.
  intro: [
    {
      es: "Estudio Desarrollo de Aplicaciones Multiplataforma y busco mis primeras prácticas o un primer empleo como desarrollador.",
      en: "I'm studying Multiplatform Application Development and looking for my first internship or junior developer role.",
    },
    {
      es: "Me gusta construir cosas que leen datos de verdad, como un radar de aviones con una Raspberry Pi o un panel en vivo para Rocket League.",
      en: "I like building things that read real-world data, like an aircraft radar on a Raspberry Pi or a live dashboard for Rocket League.",
    },
  ] satisfies T[],
  // Bloque «Ahora». Cámbialo cuando cambie algo y actualiza la fecha.
  now: {
    updated: { es: "noviembre de 2026", en: "November 2026" } satisfies T,
    items: [
      {
        es: "Estudiando DAM en el IES Lomo de la Herradura.",
        en: "Studying Multiplatform App Development at IES Lomo de la Herradura.",
      },
      {
        es: "Buscando prácticas o mi primer empleo, en Gran Canaria o en remoto.",
        en: "Looking for an internship or my first job, in Gran Canaria or remote.",
      },
      {
        es: "Enseñando en esta web, en directo, lo que capta mi antena ADS-B.",
        en: "Showing what my ADS-B antenna picks up, live, on this site.",
      },
    ] satisfies T[],
  },
  email: "roypara@icloud.com",
  // Teléfono en la sección de contacto; null lo oculta.
  phone: "+34 611 146 257" as string | null,
  // PDF de la carpeta public/. Cada uno solo aparece en el botón si su
  // archivo existe; se enlaza el del idioma de la página.
  cv: {
    standard: {
      es: "/cv-roy-para.pdf",
      en: "/cv-roy-para-en.pdf",
    } satisfies T,
    europass: {
      es: "/cv-roy-para-europass-es.pdf",
      en: "/cv-roy-para-europass-en.pdf",
    } satisfies T,
  },
  links: {
    github: "https://github.com/crazyro6",
    linkedin: "https://www.linkedin.com/in/roy-para/",
  },
  githubUser: "crazyro6",
  // Calendario de contribuciones de GitHub. Cambia a true para mostrarlo.
  showGithubCalendar: false,
  // Enlace al código de esta web en el footer; null lo oculta.
  sourceRepo: "https://github.com/crazyro6/roypara.com" as string | null,
};

export type Project = {
  name: string;
  year: string;
  description: T;
  stack: string[];
  repo?: string;
  // Un texto, o uno por idioma si la web del proyecto está traducida.
  demo?: string | T;
  // Foto o captura: guárdala en src/assets/ e impórtala arriba,
  // p. ej. `import radar from "@/assets/radar.jpg"` → `image: radar`.
  image?: ImageMetadata;
  // Describe la foto; mientras no hay foto, en local sale como recordatorio.
  imageAlt: T;
  // En vez de foto, un mini radar en directo con los aviones de mi antena.
  miniRadar?: boolean;
};

export const projects: Project[] = [
  {
    name: "RL Match Pulse",
    year: "2026",
    description: {
      es: "App de Windows para tener la partida de Rocket League en la otra pantalla. Lee la Stats API local del juego: marcador, rangos y MMR de cada jugador, historial de sesiones y un feed de eventos.",
      en: "Windows app that puts your Rocket League match on the other screen. It reads the game's local Stats API: live scoreboard, every player's rank and MMR, session history and an event feed.",
    },
    stack: ["React", "Vite", "Tauri", "Rust"],
    image: rocketLeague,
    imageAlt: {
      es: "El panel durante una partida 3v3: marcador, los seis jugadores con su rango y MMR, estadísticas de la sesión y eventos de la partida",
      en: "The dashboard during a 3v3 match: scoreboard, all six players with rank and MMR, session stats and the match event feed",
    },
    repo: "https://github.com/crazyro6/Rocket-League-Live-Dashboard",
    demo: { es: "/pulse/", en: "/en/pulse/" }, // repo rl-pulse-landing-page, con su propio Worker
  },
  {
    name: "Radar ADS-B",
    year: "2026",
    description: {
      es: "Mapa 3D en directo de lo que capta mi receptor ADS-B (Raspberry Pi + RTL-SDR con readsb y tar1090). Cruza cada avión con HexDB y Planespotters para mostrar matrícula, ruta y foto.",
      en: "Live 3D map of what my ADS-B receiver picks up (Raspberry Pi + RTL-SDR running readsb and tar1090). Each aircraft is cross-referenced with HexDB and Planespotters to show its registration, route and photo. Interface in Spanish.",
    },
    stack: ["React", "Vite", "MapLibre", "deck.gl", "Raspberry Pi"],
    miniRadar: true,
    imageAlt: {
      es: "Mini radar en directo con los aviones que capta mi antena sobre Gran Canaria",
      en: "Live mini radar showing the aircraft my antenna picks up over Gran Canaria",
    },
    repo: "https://github.com/crazyro6/Fronted-Feeder-FR24",
    demo: "/radar/", // compilado desde ese repo en public/radar/ (npm run publicar)
  },
];

export type TimelineItem = {
  title: T;
  place: string;
  placeUrl?: string;
  period: T;
  note: T;
  // PDF en public/ (p. ej. un certificado). El enlace solo aparece si el archivo existe.
  file?: string;
};

export const experience: TimelineItem[] = [
  {
    title: { es: "Desarrollador web en prácticas", en: "Web developer intern" },
    place: "Fraemma · Telde",
    period: { es: "may — jun 2026", en: "May — Jun 2026" },
    note: {
      es: "Prácticas del ciclo de DAM. Participé en la migración y el desarrollo posterior de un ERP/CRM privado con PHP y Laravel.",
      en: "Work placement within the DAM programme. I took part in migrating a private ERP/CRM and then building on it with PHP and Laravel.",
    },
  },
];

export const education: TimelineItem[] = [
  {
    title: {
      es: "CFGS Desarrollo de Aplicaciones Multiplataforma",
      en: "Higher VET Diploma in Multiplatform App Development",
    },
    place: "IES Lomo de la Herradura",
    period: { es: "2025 — actualidad", en: "2025 — present" },
    note: {
      es: "Programación, bases de datos, entornos de desarrollo y lenguajes de marcas.",
      en: "Programming, databases, development environments and markup languages.",
    },
  },
  {
    title: {
      es: "Bachillerato Tecnológico",
      en: "Baccalaureate, Science & Technology track",
    },
    place: "Colegio Heidelberg",
    period: { es: "2022 — 2024", en: "2022 — 2024" },
    note: {
      es: "La base de física y matemáticas que hay detrás del software.",
      en: "The physics and maths foundations behind software.",
    },
  },
];

// Para añadir uno nuevo: copia un bloque, cambia los textos y, si tienes el
// PDF, guárdalo en public/ con el nombre que pongas en `file`.
export const certifications: TimelineItem[] = [
  {
    title: { es: "C1 Advanced (CAE)", en: "C1 Advanced (CAE)" },
    place: "Cambridge English",
    period: { es: "jun 2024", en: "Jun 2024" },
    note: {
      es: "Inglés, nivel C1. Puntuación global 186: Reading 172 · Use of English 196 · Writing 183 · Listening 196 · Speaking 181.",
      en: "English, CEFR level C1. Overall score 186: Reading 172 · Use of English 196 · Writing 183 · Listening 196 · Speaking 181.",
    },
    file: "/certificado-c1-cambridge.pdf",
  },
  {
    title: { es: "Goethe-Zertifikat B1", en: "Goethe-Zertifikat B1" },
    place: "Goethe-Institut",
    period: { es: "abr 2024", en: "Apr 2024" },
    note: { es: "Alemán, nivel B1.", en: "German, CEFR level B1." },
    file: "/certificado-b1-goethe.pdf",
  },
];

export const stack: { group: T; items: string[] }[] = [
  {
    group: { es: "Lenguajes", en: "Programming" },
    items: ["Java", "JavaScript", "PHP", "Kotlin", "Python", "SQL", "HTML", "CSS"],
  },
  {
    group: { es: "Frontend", en: "Front end" },
    items: ["React", "Vite", "Bootstrap", "CSS Grid / Flexbox"],
  },
  {
    group: { es: "Backend y datos", en: "Back end & data" },
    items: ["Node.js", "Laravel", "PostgreSQL", "MySQL", "MongoDB"],
  },
  {
    group: { es: "Herramientas", en: "Tools" },
    items: ["Git", "IntelliJ IDEA", "VS Code", "Android Studio", "NetBeans", "AWS", "Raspberry Pi"],
  },
];

export const languages: { name: T; level: T }[] = [
  { name: { es: "Español", en: "Spanish" }, level: { es: "Nativo", en: "Native" } },
  { name: { es: "Inglés", en: "English" }, level: { es: "C1", en: "C1" } },
  { name: { es: "Alemán", en: "German" }, level: { es: "B1", en: "B1" } },
];
