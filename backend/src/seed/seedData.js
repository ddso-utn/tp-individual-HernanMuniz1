const bcrypt = require("bcryptjs");
const categoryRepository = require("../repositories/category.repository");
const userRepository = require("../repositories/user.repository");
const gigRepository = require("../repositories/gig.repository");
const packageRepository = require("../repositories/package.repository");

// Index 0 is filled in by the real "Ana Freelancer" demo account (see run()) so
// gigs referencing freelancer index 0 show up under her "Mis Gigs" for the demo login.
const EXTRA_FREELANCERS = [
  { name: "Bruno Souza", email: "bruno.souza@gmail.com" },
  { name: "Camila Rodriguez", email: "camila.rodriguez@gmail.com" },
  { name: "Diego Fernandez", email: "diego.fernandez@gmail.com" },
  { name: "Elena Castro", email: "elena.castro@gmail.com" },
  { name: "Franco Gimenez", email: "franco.gimenez@gmail.com" },
  { name: "Gabriela Nunez", email: "gabriela.nunez@gmail.com" },
  { name: "Hernan Diaz", email: "hernan.diaz@gmail.com" },
];

// gigs[].image: picsum.photos seeded URLs so covers are stable across restarts;
// a handful are left without an image on purpose to exercise the no-cover fallback in the UI.
const GIGS = [
  {
    category: "Diseño",
    title: "Diseño de logo profesional para tu marca",
    description: "Creo logos modernos y minimalistas, con archivos listos para redes e impresión.",
    freelancer: 0,
    image: "https://picsum.photos/seed/logo1/400/300",
    rating: [4.8, 32],
    daysAgo: 40,
    packages: [
      { name: "Básico", price: 20, deliveryDays: 3 },
      { name: "Estándar", price: 45, deliveryDays: 5 },
      { name: "Premium", price: 90, deliveryDays: 7 },
    ],
  },
  {
    category: "Diseño",
    title: "Identidad visual completa: logo + paleta + tipografía",
    description: "Paquete de branding integral para empresas que están arrancando.",
    freelancer: 2,
    image: "https://picsum.photos/seed/branding2/400/300",
    rating: [4.6, 18],
    daysAgo: 5,
    packages: [
      { name: "Básico", price: 80, deliveryDays: 6 },
      { name: "Premium", price: 150, deliveryDays: 10 },
    ],
  },
  {
    category: "Diseño",
    title: "Ilustración digital de personajes estilo anime",
    description: "Ilustro personajes originales o fan art en estilo anime/manga, full color.",
    freelancer: 6,
    image: "https://picsum.photos/seed/illustration3/400/300",
    rating: [4.9, 54],
    daysAgo: 60,
    packages: [
      { name: "Boceto", price: 15, deliveryDays: 2 },
      { name: "Full color", price: 40, deliveryDays: 4 },
    ],
  },
  {
    category: "Diseño",
    title: "Diseño de posteo para Instagram y redes sociales",
    description: "Plantillas y piezas gráficas para tus publicaciones semanales.",
    freelancer: 4,
    image: null,
    rating: [4.3, 9],
    daysAgo: 2,
    packages: [{ name: "Pack 10 posteos", price: 35, deliveryDays: 3 }],
  },
  {
    category: "Desarrollo",
    title: "Desarrollo de API REST con Node y Express",
    description: "Backend a medida para tu app web o mobile, con documentación incluida.",
    freelancer: 1,
    image: "https://picsum.photos/seed/api4/400/300",
    rating: [4.7, 21],
    daysAgo: 25,
    packages: [
      { name: "Básico", price: 60, deliveryDays: 4 },
      { name: "Completo", price: 140, deliveryDays: 8 },
    ],
  },
  {
    category: "Desarrollo",
    title: "Landing page responsive en React",
    description: "Landing pages rápidas, responsive y optimizadas para conversión.",
    freelancer: 3,
    image: "https://picsum.photos/seed/landing5/400/300",
    rating: [4.5, 15],
    packages: [
      { name: "1 página", price: 50, deliveryDays: 3 },
      { name: "Sitio completo", price: 120, deliveryDays: 7 },
    ],
  },
  {
    category: "Desarrollo",
    title: "Automatización de tareas con scripts de Python",
    description: "Automatizo procesos repetitivos: scraping, reportes, integraciones simples.",
    freelancer: 7,
    image: null,
    rating: [4.4, 11],
    daysAgo: 10,
    packages: [{ name: "Script simple", price: 30, deliveryDays: 2 }],
  },
  {
    category: "Desarrollo",
    title: "Desarrollo de app móvil con React Native",
    description: "Apps mobile multiplataforma, desde el prototipo hasta la publicación.",
    freelancer: 1,
    image: "https://picsum.photos/seed/mobile6/400/300",
    rating: [4.9, 40],
    daysAgo: 50,
    packages: [
      { name: "MVP", price: 200, deliveryDays: 14 },
      { name: "App completa", price: 450, deliveryDays: 30 },
    ],
  },
  {
    category: "Marketing",
    title: "Gestión de redes sociales por un mes",
    description: "Planificación de contenido, publicación y respuesta a comentarios.",
    freelancer: 4,
    image: "https://picsum.photos/seed/social7/400/300",
    rating: [4.2, 12],
    daysAgo: 3,
    packages: [
      { name: "1 red social", price: 90, deliveryDays: 30 },
      { name: "3 redes sociales", price: 220, deliveryDays: 30 },
    ],
  },
  {
    category: "Marketing",
    title: "Campaña de anuncios en Google Ads",
    description: "Configuro y optimizo campañas de búsqueda para captar más clientes.",
    freelancer: 5,
    image: "https://picsum.photos/seed/ads8/400/300",
    rating: [4.6, 19],
    packages: [{ name: "Setup + 1 mes", price: 150, deliveryDays: 5 }],
  },
  {
    category: "Marketing",
    title: "Estrategia de SEO para tu sitio web",
    description: "Auditoría técnica, palabras clave y plan de contenido para posicionar tu web.",
    freelancer: 2,
    image: null,
    rating: [4.7, 26],
    daysAgo: 15,
    packages: [{ name: "Auditoría + plan", price: 100, deliveryDays: 7 }],
  },
  {
    category: "Redacción",
    title: "Redacción de artículos de blog optimizados para SEO",
    description: "Artículos originales, investigados y adaptados a tu tono de marca.",
    freelancer: 6,
    image: "https://picsum.photos/seed/writing9/400/300",
    rating: [4.5, 22],
    daysAgo: 33,
    packages: [
      { name: "Artículo 500 palabras", price: 15, deliveryDays: 2 },
      { name: "Pack de 5 artículos", price: 65, deliveryDays: 5 },
    ],
  },
  {
    category: "Redacción",
    title: "Traducción de textos al inglés y portugués",
    description: "Traducciones profesionales para documentos, webs y materiales de marketing.",
    freelancer: 7,
    image: "https://picsum.photos/seed/translation10/400/300",
    rating: [4.8, 33],
    packages: [
      { name: "Hasta 1000 palabras", price: 20, deliveryDays: 2 },
      { name: "Hasta 5000 palabras", price: 80, deliveryDays: 5 },
    ],
  },
  {
    category: "Redacción",
    title: "Corrección y edición de textos académicos",
    description: "Reviso ortografía, gramática y estilo en tesis, ensayos y papers.",
    freelancer: 5,
    image: null,
    rating: [4.9, 17],
    daysAgo: 7,
    packages: [{ name: "Hasta 20 páginas", price: 35, deliveryDays: 4 }],
  },
  {
    category: "Video y Animación",
    title: "Edición de video para YouTube y redes sociales",
    description: "Edito tus videos con cortes dinámicos, subtítulos y música.",
    freelancer: 3,
    image: "https://picsum.photos/seed/video11/400/300",
    rating: [4.6, 29],
    daysAgo: 20,
    packages: [
      { name: "Video corto", price: 25, deliveryDays: 2 },
      { name: "Video largo", price: 70, deliveryDays: 4 },
    ],
  },
  {
    category: "Video y Animación",
    title: "Animación 2D explicativa para tu producto",
    description: "Videos animados estilo explainer para presentar servicios o productos.",
    freelancer: 0,
    image: "https://picsum.photos/seed/animation12/400/300",
    rating: [4.7, 14],
    daysAgo: 45,
    packages: [{ name: "Video de 30 segundos", price: 120, deliveryDays: 10 }],
  },
  {
    category: "Video y Animación",
    title: "Intro y outro animados para tu canal",
    description: "Piezas cortas y llamativas para abrir y cerrar tus videos.",
    freelancer: 6,
    image: null,
    rating: [4.3, 8],
    packages: [{ name: "Intro + outro", price: 40, deliveryDays: 3 }],
  },
  {
    category: "Música y Audio",
    title: "Composición de música original para proyectos",
    description: "Compongo pistas originales para videos, podcasts o videojuegos.",
    freelancer: 7,
    image: "https://picsum.photos/seed/music13/400/300",
    rating: [4.8, 20],
    daysAgo: 12,
    packages: [{ name: "Pista de 1 minuto", price: 50, deliveryDays: 5 }],
  },
  {
    category: "Música y Audio",
    title: "Edición y mezcla de podcast",
    description: "Limpieza de audio, mezcla y masterización para tu podcast semanal.",
    freelancer: 2,
    image: "https://picsum.photos/seed/podcast14/400/300",
    rating: [4.5, 16],
    packages: [{ name: "Episodio de hasta 1 hora", price: 30, deliveryDays: 2 }],
  },
  {
    category: "Negocios",
    title: "Armado de plan de negocios para inversores",
    description: "Plan de negocios completo con proyecciones financieras y análisis de mercado.",
    freelancer: 4,
    image: "https://picsum.photos/seed/business15/400/300",
    rating: [4.6, 13],
    daysAgo: 55,
    packages: [{ name: "Plan completo", price: 180, deliveryDays: 12 }],
  },
  {
    category: "Negocios",
    title: "Armado de planilla de finanzas personales en Excel",
    description: "Planillas a medida para controlar ingresos, gastos y ahorro mensual.",
    freelancer: 5,
    image: null,
    rating: [4.4, 10],
    daysAgo: 1,
    packages: [{ name: "Planilla básica", price: 25, deliveryDays: 2 }],
  },
  {
    category: "Negocios",
    title: "Asesoría para armar tu primera tienda online",
    description: "Te acompaño a definir catálogo, medios de pago y logística inicial.",
    freelancer: 3,
    image: "https://picsum.photos/seed/ecommerce16/400/300",
    rating: [4.7, 24],
    packages: [{ name: "Asesoría de 2 horas", price: 45, deliveryDays: 1 }],
  },
  {
    category: "Desarrollo",
    title: "Diseño de logo y desarrollo web para tu marca personal",
    description: "Combo de branding básico + sitio de una página lista para publicar.",
    freelancer: 0,
    image: "https://picsum.photos/seed/combo17/400/300",
    rating: [4.9, 37],
    daysAgo: 8,
    packages: [{ name: "Combo completo", price: 160, deliveryDays: 9 }],
  },
];

function run() {
  const categoryByName = new Map();
  for (const gig of GIGS) {
    if (!categoryByName.has(gig.category)) {
      categoryByName.set(gig.category, categoryRepository.create({ name: gig.category }));
    }
  }

  const passwordHash = bcrypt.hashSync("123", 10);

  const freelancer = userRepository.create({
    name: "Ana Freelancer",
    email: "ana@gmail.com",
    passwordHash,
    role: "freelancer",
  });
  userRepository.create({
    name: "Carlos Cliente",
    email: "carlos@gmail.com",
    passwordHash,
    role: "client",
  });

  const freelancerPool = [
    freelancer,
    ...EXTRA_FREELANCERS.map((f) => userRepository.create({ ...f, passwordHash, role: "freelancer" })),
  ];

  for (const gigData of GIGS) {
    const category = categoryByName.get(gigData.category);
    const owner = freelancerPool[gigData.freelancer] || freelancer;

    const gig = gigRepository.create({
      freelancerId: owner.id,
      title: gigData.title,
      description: gigData.description,
      categoryId: category.id,
      images: gigData.image ? [gigData.image] : [],
    });

    for (const pkg of gigData.packages) {
      packageRepository.create({
        gigId: gig.id,
        name: pkg.name,
        description: pkg.description || "",
        price: pkg.price,
        deliveryDays: pkg.deliveryDays,
      });
    }

    const [avgRating, ratingCount] = gigData.rating;
    const patch = { avgRating, ratingCount };
    if (gigData.daysAgo) {
      const MS_PER_DAY = 24 * 60 * 60 * 1000;
      patch.createdAt = new Date(Date.now() - gigData.daysAgo * MS_PER_DAY).toISOString();
    }
    gigRepository.update(gig.id, patch);
  }
}

module.exports = { run };
