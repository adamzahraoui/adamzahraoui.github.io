export type Locale = 'en' | 'fr'
export type Copy = readonly [string, string]
export const local = (copy: Copy, lang: Locale) => copy[lang === 'fr' ? 1 : 0]
export const profile = {
  name: 'Adam Zahraoui',
  alias: 'AKIRA',
  origin: 'https://adamzahraoui.me',
  location: ['Morocco', 'Maroc'] as Copy,
  title: ['Full-Stack Developer & DevOps Enthusiast', 'Développeur full-stack & passionné de DevOps'] as Copy,
  available: [
    'Open to paid internships and professional opportunities.',
    'Disponible pour des stages rémunérés et des opportunités professionnelles.',
  ] as Copy,
  languages: [
    'Arabic (native) · French and English (intermediate)',
    'Arabe (langue maternelle) · Français et anglais (intermédiaire)',
  ] as Copy,
  interests: [
    'Frontend, full-stack, DevOps, software architecture, AI and creative engineering.',
    'Frontend, full-stack, DevOps, architecture logicielle, IA et développement créatif.',
  ] as Copy,
  email: 'adamzahraoui1337@gmail.com',
  github: 'https://github.com/adamzahraoui',
  linkedin: 'https://www.linkedin.com/in/adam-zahraoui-a9bb8a32a/',
  cv: { en: '/cv/adam-zahraoui-cv-en.pdf', fr: '/cv/adam-zahraoui-cv-fr.pdf' },
  portrait: '/images/adam-zahraoui.webp',
  story: [
    [
      'I’m Adam, a developer based in Morocco. I completed the 42 Common Core at 1337 School (UM6P) in December 2026.',
      'Je suis Adam, développeur au Maroc. J’ai terminé le tronc commun de 42 à l’école 1337 (UM6P) en décembre 2026.',
    ],
    [
      'I started with C and Unix, working close to processes, memory and sockets. Today I bring that same curiosity to web interfaces, real-time applications and the infrastructure that runs them.',
      'J’ai commencé par le C et Unix, au plus près des processus, de la mémoire et des sockets. Aujourd’hui, j’applique cette curiosité aux interfaces web, aux applications temps réel et à leur infrastructure.',
    ],
  ] satisfies Copy[],
}

type Shot = { src: string; alt: Copy; width?: number; height?: number }
export type Project = {
  id: string
  name: string
  type: Copy
  status: Copy
  role: Copy
  summary: Copy
  problem: Copy
  solution: Copy
  architecture: Copy
  decisions: Copy
  lesson: Copy
  features: Copy[]
  tech: string[]
  repo?: string
  demo?: string
  shots?: Shot[]
  diagram?: string[]
}
export const projects: Project[] = [
  {
    id: 'talentfit',
    name: 'TalentFit',
    type: ['Final Common Core project · Dec 2026', 'Projet final du tronc commun · déc. 2026'],
    status: ['Completed', 'Terminé'],
    role: ['Frontend Developer · Team project', 'Développeur frontend · Projet d’équipe'],
    summary: [
      'An interview preparation platform with an AI mentor, learning dashboards, talent profiles and real-time messaging.',
      'Une plateforme de préparation aux entretiens avec mentor IA, tableaux de progression, profils et messagerie en temps réel.',
    ],
    problem: [
      'Give candidates one place to prepare for interviews, track what they learn and stay in touch with peers.',
      'Donner aux candidats un espace unique pour préparer leurs entretiens, suivre leurs acquis et échanger entre pairs.',
    ],
    solution: [
      'The team built TalentFit around topic-based preparation with Atlas, progress tracking, a directory of talent profiles and private messaging between friends.',
      'L’équipe a organisé TalentFit autour de la préparation par thèmes avec Atlas, du suivi des progrès, d’un annuaire de profils et de messages privés entre amis.',
    ],
    architecture: [
      'React and TypeScript consume an Express API and WebSocket events. Teammates owned the backend, persistence, AI and deployment across Prisma, PostgreSQL, Redis, AI services and an Nginx edge.',
      'React et TypeScript consomment une API Express et des événements WebSocket. Mes coéquipiers ont pris en charge le backend, la persistance, l’IA et le déploiement avec Prisma, PostgreSQL, Redis, les services IA et Nginx.',
    ],
    decisions: [
      'I organized the frontend by feature and shared components across public, authentication and talent routes. Loading, errors and empty states are part of the interface around API calls and uploads.',
      'J’ai organisé le frontend par fonctionnalité et mutualisé les composants des routes publiques, d’authentification et de l’espace talent. Chargement, erreurs et états vides accompagnent les appels API et les téléversements.',
    ],
    lesson: [
      'Real-time and asynchronous flows work better when reconnection, pending and failure states are designed with the happy path.',
      'Les parcours asynchrones et temps réel gagnent à intégrer dès le départ les états de reconnexion, d’attente et d’échec.',
    ],
    features: [
      [
        'Frontend architecture, reusable components, responsive layouts and client-side routing.',
        'Architecture frontend, composants réutilisables, interfaces responsives et routage client.',
      ],
      [
        'Authentication screens, dashboards, profile editing, file uploads and talent search.',
        'Écrans d’authentification, tableaux de bord, édition de profil, fichiers et recherche de talents.',
      ],
      [
        'REST API integration, real-time chat UI, and loading and error states.',
        'Intégration de l’API REST, interface de chat temps réel et états de chargement et d’erreur.',
      ],
      [
        'Coordinated delivery and tracked blockers within the team.',
        'Coordination de la livraison et suivi des blocages avec l’équipe.',
      ],
    ],
    tech: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Express',
      'REST APIs',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'WebSockets',
      'Docker',
      'Docker Compose',
      'Nginx',
      'GitHub Actions',
    ],
    repo: 'https://github.com/M-elhouary/Talentfit',
    shots: [
      {
        src: '/images/projects/talentfit.webp',
        alt: ['TalentFit public landing page', 'Page d’accueil publique de TalentFit'],
      },
      {
        src: '/images/projects/talentfit-sign-in.webp',
        alt: ['TalentFit sign-in screen', 'Écran de connexion de TalentFit'],
      },
    ],
  },
  {
    id: 'zahraoui-cover',
    name: 'Zahraoui Cover',
    type: ['Full-stack web application', 'Application web full-stack'],
    status: ['Staging-ready', 'Prêt pour la préproduction'],
    role: ['Sole Developer', 'Développeur unique'],
    summary: [
      'A brokerage website, quote workflow and staff dashboard built around insurance operations.',
      'Un site de courtage, un parcours de devis et un tableau de bord métier pour une agence d’assurance.',
    ],
    problem: [
      'Bring the public insurance catalogue and the agency’s quote and customer workflows into a single application.',
      'Réunir le catalogue public, les devis et la gestion des clients de l’agence dans une seule application.',
    ],
    solution: [
      'I built a public catalogue, guided quote requests and a staff workspace for reviewing requests and managing customers.',
      'J’ai créé un catalogue public, des demandes de devis guidées et un espace de traitement pour le personnel.',
    ],
    architecture: [
      'A React client talks to an Express API and PostgreSQL through Prisma. A separate worker handles background jobs. Docker Compose runs the staging stack behind Nginx.',
      'Le client React communique avec une API Express et PostgreSQL via Prisma. Un worker traite les tâches de fond. Docker Compose orchestre la préproduction derrière Nginx.',
    ],
    decisions: [
      'Public and staff flows have separate access requirements. Protected documents stay outside the web root, and role checks belong on the API.',
      'Les parcours publics et internes ont des exigences d’accès distinctes. Les documents protégés restent hors de la racine web et les droits sont vérifiés par l’API.',
    ],
    lesson: [
      'A realistic staging environment with fictional data is a practical way to validate complete public and staff workflows before release.',
      'Une préproduction réaliste avec des données fictives permet de valider les parcours publics et internes avant ouverture.',
    ],
    features: [
      ['Responsive catalogue and quote requests.', 'Catalogue responsive et demandes de devis.'],
      ['Customer and quote management with document workflows.', 'Gestion des clients, devis et documents.'],
      ['Staging deployment and application testing.', 'Déploiement de préproduction et tests applicatifs.'],
    ],
    tech: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'REST APIs',
      'PostgreSQL',
      'Prisma',
      'Docker',
      'Docker Compose',
      'Nginx',
      'GitHub Actions',
      'Playwright',
    ],
    repo: 'https://github.com/adamzahraoui/zahraoui-cover',
    shots: [
      {
        src: '/images/projects/zahraoui-cover-home.webp',
        alt: ['Zahraoui Cover public homepage', 'Accueil public de Zahraoui Cover'],
      },
      {
        src: '/images/projects/zahraoui-cover-dashboard.webp',
        alt: ['Staff dashboard using fictional data', 'Tableau de bord interne avec données fictives'],
      },
      {
        src: '/images/projects/zahraoui-cover-catalogue.webp',
        alt: ['Insurance catalogue and category filters', 'Catalogue d’assurances et filtres par catégorie'],
      },
    ],
  },
  {
    id: 'akidoro',
    name: 'Akidoro',
    type: ['Local-first web app', 'Application web locale'],
    status: ['Live', 'En ligne'],
    role: ['Sole Developer', 'Développeur unique'],
    summary: [
      'A privacy-focused focus timer with project-linked sessions, notes, whiteboards and statistics.',
      'Un minuteur de concentration respectueux de la vie privée, avec sessions par projet, notes, tableaux blancs et statistiques.',
    ],
    problem: [
      'Make it easy to track focus time without requiring an account or sending personal notes to a server.',
      'Faciliter le suivi du temps de concentration sans compte ni envoi de notes personnelles à un serveur.',
    ],
    solution: [
      'I built a Pomodoro timer with configurable intervals, project tools and a distraction-free focus mode.',
      'J’ai créé un minuteur Pomodoro configurable, des outils par projet et un mode de concentration épuré.',
    ],
    architecture: [
      'React and TypeScript run in the browser. IndexedDB stores local data and Excalidraw provides whiteboards.',
      'React et TypeScript s’exécutent dans le navigateur. IndexedDB stocke les données locales et Excalidraw fournit les tableaux blancs.',
    ],
    decisions: [
      'I used browser persistence and versioned JSON backups so users can move or restore their data.',
      'J’ai utilisé le stockage du navigateur et des sauvegardes JSON versionnées pour transférer ou restaurer les données.',
    ],
    lesson: [
      'Local-first design makes recovery and export part of the core experience.',
      'Dans une application locale, la récupération et l’export font partie de l’expérience principale.',
    ],
    features: [
      ['Custom intervals and project-linked sessions.', 'Intervalles personnalisés et sessions par projet.'],
      [
        'History, focus statistics and backup import/export.',
        'Historique, statistiques et import/export des sauvegardes.',
      ],
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'IndexedDB', 'Excalidraw', 'Vitest'],
    repo: 'https://github.com/adamzahraoui/Akidoro',
    demo: 'https://adamzahraoui.me/Akidoro/',
    shots: [
      {
        src: '/images/projects/akidoro.webp',
        alt: ['Akidoro focus timer and session settings', 'Minuteur et paramètres de session d’Akidoro'],
      },
    ],
  },
  {
    id: 'akifit',
    name: 'AKIFIT',
    type: ['Personal fitness platform · Local preview', 'Plateforme fitness personnelle · Aperçu local'],
    status: ['In development', 'En développement'],
    role: ['Product direction · AI-assisted development', 'Direction produit · Développement assisté par IA'],
    summary: [
      'A web-first fitness tracker in development, with saved workouts, exercise guides, live rest timers and private training history.',
      'Un suivi fitness web en développement, avec séances enregistrées, guides d’exercices, minuteurs de repos et historique privé.',
    ],
    problem: [
      'Make it easier to record a workout from a phone, recover the session after a refresh and review previous training without losing data.',
      'Faciliter la saisie d’une séance sur téléphone, sa reprise après actualisation et la consultation de l’historique sans perte de données.',
    ],
    solution: [
      'The local preview combines account and training setup, a searchable exercise catalogue, a persistent workout editor and session history. The screenshots use fictional training data; the app is not publicly deployed.',
      'L’aperçu local réunit la gestion du compte, les préférences d’entraînement, un catalogue d’exercices, un éditeur de séance persistant et un historique. Les captures utilisent des données fictives ; l’application n’est pas déployée publiquement.',
    ],
    architecture: [
      'A React and TypeScript interface consumes an Express API backed by PostgreSQL, Prisma and Redis. Docker Compose isolates local development services, including a test email inbox.',
      'Une interface React et TypeScript consomme une API Express avec PostgreSQL, Prisma et Redis. Docker Compose isole les services locaux, dont une boîte de réception de test.',
    ],
    decisions: [
      'The project follows a phased, AI-assisted workflow with tests, versioned migrations, owner-scoped data and explicit review before moving to the next feature. Production authentication, email and external deployment are still pending.',
      'Le projet suit une démarche progressive assistée par IA, avec tests, migrations versionnées, données isolées par compte et revue avant chaque nouvelle fonctionnalité. L’authentification de production, les e-mails et le déploiement externe restent à faire.',
    ],
    lesson: [
      'A fitness interface needs fast, mobile-friendly interactions and reliable persistence; design quality and tested data integrity matter equally.',
      'Une interface fitness doit être rapide sur mobile et conserver les données de façon fiable : la qualité du design et l’intégrité des données testée comptent autant.',
    ],
    features: [
      [
        'Defined scope and visual direction, with phased implementation using AI coding tools.',
        'Définition du périmètre et de la direction visuelle, avec implémentation progressive assistée par IA.',
      ],
      [
        'Verified local account flows, training setup, exercise search and workout history.',
        'Parcours de compte locaux, préférences, recherche d’exercices et historique vérifiés.',
      ],
      [
        'Persistent sets, exercise ordering, elapsed and rest timers; responsive light and dark layouts.',
        'Séries persistantes, ordre des exercices, minuteurs de séance et de repos, interfaces responsives claires et sombres.',
      ],
      [
        '65 browser tests and green CI at the December 31, 2026 preview milestone.',
        '65 tests navigateur et CI réussie au jalon d’aperçu du 31 décembre 2026.',
      ],
    ],
    tech: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Express',
      'REST APIs',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Docker',
      'Docker Compose',
      'GitHub Actions',
      'Playwright',
    ],
    shots: [
      {
        src: '/images/projects/akifit-workout.webp',
        alt: [
          'AKIFIT active workout preview with fictional data',
          'Aperçu de séance AKIFIT avec données fictives',
        ],
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/akifit-dashboard.webp',
        alt: [
          'AKIFIT training dashboard with fictional preferences',
          'Tableau de bord AKIFIT avec préférences fictives',
        ],
        width: 1440,
        height: 920,
      },
      {
        src: '/images/projects/akifit-mobile.webp',
        alt: ['AKIFIT mobile workout preview in light theme', 'Aperçu mobile AKIFIT en thème clair'],
        width: 390,
        height: 1120,
      },
    ],
  },
  {
    id: 'ft-irc',
    name: 'ft_IRC',
    type: ['Networking · 42 coursework', 'Réseau · Projet 42'],
    status: ['Coursework', 'Projet scolaire'],
    role: ['C++ contributor · Team project', 'Contributeur C++ · Projet d’équipe'],
    summary: [
      'A multi-client IRC server in C++98 built on TCP sockets and non-blocking I/O.',
      'Un serveur IRC multiclient en C++98 basé sur des sockets TCP et des E/S non bloquantes.',
    ],
    problem: [
      'Serve multiple IRC clients concurrently and keep protocol state consistent as they connect, join or disconnect.',
      'Servir plusieurs clients IRC simultanément et conserver un état cohérent lors des connexions et déconnexions.',
    ],
    solution: [
      'The team implemented an event-driven server supporting authentication, channels and private messages.',
      'L’équipe a réalisé un serveur événementiel prenant en charge l’authentification, les canaux et les messages privés.',
    ],
    architecture: [
      'A TCP listener feeds a poll loop. Client buffers pass complete lines to command handlers and channel state.',
      'Un socket TCP alimente une boucle poll. Les tampons transmettent les lignes complètes aux gestionnaires de commandes et de canaux.',
    ],
    decisions: [
      'I worked on message parsing, registration state and handlers including PASS, NICK and JOIN.',
      'J’ai travaillé sur l’analyse des messages, l’état d’inscription et des commandes telles que PASS, NICK et JOIN.',
    ],
    lesson: [
      'Stream data must be buffered and parsed independently of the chunks received from the socket.',
      'Les données du flux doivent être mises en tampon et analysées indépendamment des blocs reçus par le socket.',
    ],
    features: [
      ['Concurrent clients via poll.', 'Clients simultanés avec poll.'],
      ['Registration, channels and private messaging.', 'Inscription, canaux et messagerie privée.'],
    ],
    tech: ['C++', 'Linux', 'TCP/IP', 'Sockets', 'poll', 'Git'],
    repo: 'https://github.com/adamzahraoui/ft_IRC_server',
    diagram: ['TCP socket', 'poll()', 'IRC commands'],
  },
  {
    id: 'inception',
    name: 'Inception',
    type: ['Infrastructure · 42 coursework', 'Infrastructure · Projet 42'],
    status: ['Coursework', 'Projet scolaire'],
    role: ['Infrastructure Developer', 'Développeur infrastructure'],
    summary: [
      'A containerized WordPress stack with Nginx, PHP-FPM and MariaDB on a private network.',
      'Une pile WordPress conteneurisée avec Nginx, PHP-FPM et MariaDB sur un réseau privé.',
    ],
    problem: [
      'Make a multi-service site reproducible while isolating internal services and preserving its data.',
      'Rendre un site multiservice reproductible, isoler les services internes et préserver les données.',
    ],
    solution: [
      'I built service images and configured Docker Compose, HTTPS, internal networking and persistent volumes.',
      'J’ai créé les images et configuré Docker Compose, HTTPS, le réseau interne et les volumes persistants.',
    ],
    architecture: [
      'Nginx terminates HTTPS and forwards to WordPress/PHP-FPM, which connects to MariaDB across a Docker bridge network.',
      'Nginx termine HTTPS et transmet à WordPress/PHP-FPM, qui accède à MariaDB sur un réseau bridge Docker.',
    ],
    decisions: [
      'Only the edge publishes a port. Named volumes persist data and secrets are mounted at runtime.',
      'Seul le proxy expose un port. Les volumes nommés conservent les données et les secrets sont montés à l’exécution.',
    ],
    lesson: [
      'The stack is easier to rebuild and diagnose when each service has an explicit network, storage and startup contract.',
      'La pile est plus simple à reconstruire lorsque réseau, stockage et démarrage sont explicites pour chaque service.',
    ],
    features: [
      ['Bash entrypoints and Compose orchestration.', 'Scripts Bash de démarrage et orchestration Compose.'],
      ['HTTPS, private networking and persistent storage.', 'HTTPS, réseau privé et stockage persistant.'],
    ],
    tech: ['Docker', 'Docker Compose', 'Nginx', 'MariaDB', 'Linux', 'Bash', 'WordPress', 'PHP-FPM'],
    repo: 'https://github.com/adamzahraoui/42-Inception',
    diagram: ['Nginx', 'WordPress', 'MariaDB'],
  },
  {
    id: 'minishell',
    name: 'Minishell',
    type: ['Systems · 42 coursework', 'Systèmes · Projet 42'],
    status: ['Coursework', 'Projet scolaire'],
    role: ['C Developer · Pair project', 'Développeur C · Projet en binôme'],
    summary: [
      'A Unix command-line shell with built-ins, process execution, pipes and redirections.',
      'Un shell Unix avec commandes intégrées, exécution de processus, pipes et redirections.',
    ],
    problem: [
      'Parse what a user types, then reproduce core shell behavior across process and file-descriptor boundaries.',
      'Analyser la saisie et reproduire les fonctions essentielles d’un shell entre processus et descripteurs.',
    ],
    solution: [
      'We built a shell in C with built-ins, external commands, pipelines, environment variables and signal handling.',
      'Nous avons créé un shell en C avec commandes internes et externes, pipelines, variables d’environnement et gestion des signaux.',
    ],
    architecture: [
      'Input is parsed into commands. Built-ins can run in-process while external commands use fork and execve. Pipes and redirections wire file descriptors.',
      'La saisie devient une suite de commandes. Les commandes internes peuvent s’exécuter dans le processus ; les externes passent par fork et execve. Les pipes et redirections relient les descripteurs.',
    ],
    decisions: [
      'The pair project separates parsing from execution and handles interactive signals around the prompt and child processes.',
      'Le projet en binôme sépare analyse et exécution et gère les signaux dans l’invite et les processus enfants.',
    ],
    lesson: [
      'Owning each file descriptor explicitly makes pipelines and cleanup easier to reason about.',
      'Identifier clairement le propriétaire de chaque descripteur facilite les pipelines et leur nettoyage.',
    ],
    features: [
      ['Pipelines, heredocs and I/O redirections.', 'Pipelines, heredocs et redirections.'],
      [
        'Environment handling and Ctrl+C / Ctrl+D behavior.',
        'Gestion de l’environnement, de Ctrl+C et de Ctrl+D.',
      ],
    ],
    tech: ['C', 'Unix', 'Linux', 'Pipes', 'Signals', 'Git'],
    repo: 'https://github.com/adamzahraoui/42-minishell',
    diagram: ['Parse', 'fork()', 'execve()'],
  },
]

export const journey = [
  {
    year: '2026',
    name: ['42 Common Core completed', 'Tronc commun 42 terminé'] as Copy,
    text: [
      '1337 School (UM6P) · 42 Network. TalentFit was the final team project, combining full-stack development, real-time features and collaborative delivery.',
      'École 1337 (UM6P) · Réseau 42. TalentFit a clôturé le cursus avec le développement full-stack, le temps réel et le travail en équipe.',
    ] as Copy,
    projects: ['talentfit'],
  },
  {
    year: '1337',
    name: ['Systems, networking & infrastructure', 'Systèmes, réseau et infrastructure'] as Copy,
    text: [
      'C and memory management led into Unix shells, C++ networking, graphics and containerized services.',
      'Le C et la gestion de la mémoire ont mené aux shells Unix, au réseau en C++, au graphisme et aux services conteneurisés.',
    ] as Copy,
    projects: ['minishell', 'ft-irc', 'inception'],
  },
  {
    year: '2024',
    name: ['Office Automation Diploma', 'Diplôme en bureautique'] as Copy,
    text: [
      'Practical training in office productivity and computing.',
      'Formation pratique en bureautique et informatique.',
    ] as Copy,
    projects: [],
  },
  {
    year: '2022',
    name: [
      'Baccalaureate · Life and Earth Sciences',
      'Baccalauréat · Sciences de la vie et de la Terre',
    ] as Copy,
    text: ['Secondary education in Morocco.', 'Études secondaires au Maroc.'] as Copy,
    projects: [],
  },
]

export const skills = [
  {
    id: 'frontend',
    name: ['Frontend', 'Frontend'] as Copy,
    text: [
      'Interfaces, state and reusable components.',
      'Interfaces, état et composants réutilisables.',
    ] as Copy,
    items: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Vite'],
  },
  {
    id: 'backend',
    name: ['Backend', 'Backend'] as Copy,
    text: [
      'Typed APIs and real-time application flows.',
      'API typées et parcours applicatifs temps réel.',
    ] as Copy,
    items: ['Node.js', 'Express', 'REST APIs', 'WebSockets'],
  },
  {
    id: 'data',
    name: ['Data', 'Données'] as Copy,
    text: [
      'Relational persistence and application storage.',
      'Persistance relationnelle et stockage applicatif.',
    ] as Copy,
    items: ['PostgreSQL', 'MariaDB', 'Redis', 'Prisma'],
  },
  {
    id: 'systems',
    name: ['Systems', 'Systèmes'] as Copy,
    text: [
      'Processes, memory, sockets and signal handling.',
      'Processus, mémoire, sockets et gestion des signaux.',
    ] as Copy,
    items: ['C', 'C++', 'Bash', 'Linux', 'Unix'],
  },
  {
    id: 'devops',
    name: ['DevOps', 'DevOps'] as Copy,
    text: [
      'Containerized services, routing and build automation.',
      'Services conteneurisés, routage et automatisation.',
    ] as Copy,
    items: ['Docker', 'Docker Compose', 'Nginx', 'GitHub Actions', 'Git'],
  },
  {
    id: 'tools',
    name: ['Tools', 'Outils'] as Copy,
    text: [
      'Collaboration and the day-to-day development workflow.',
      'Collaboration et outils du quotidien.',
    ] as Copy,
    items: ['GitHub', 'VS Code'],
  },
]

export const technologyNotes: Record<string, Copy> = {
  HTML5: [
    'Semantic markup for interactive and responsive web interfaces.',
    'Balisage sémantique pour des interfaces interactives et responsives.',
  ],
  CSS3: [
    'Responsive layouts, visual states and component styling.',
    'Mises en page responsives, états visuels et styles de composants.',
  ],
  JavaScript: [
    'Browser interaction and application logic, usually authored in TypeScript.',
    'Interactions et logique applicative côté navigateur, généralement écrites en TypeScript.',
  ],
  TypeScript: [
    'Typed props, client state and API integration across the React applications.',
    'Propriétés, état client et intégration d’API typés dans les applications React.',
  ],
  React: [
    'Reusable interfaces across TalentFit, Zahraoui Cover and Akidoro.',
    'Interfaces réutilisables dans TalentFit, Zahraoui Cover et Akidoro.',
  ],
  'Tailwind CSS': [
    'Responsive component and layout styling on the web projects.',
    'Styles responsives des composants et mises en page des projets web.',
  ],
  Vite: [
    'Development server and production frontend builds.',
    'Serveur de développement et builds frontend de production.',
  ],
  'Node.js': [
    'Runs the API and background worker in Zahraoui Cover.',
    'Exécute l’API et le worker de Zahraoui Cover.',
  ],
  Express: [
    'Organizes the Zahraoui Cover API and serves the endpoints I integrated on TalentFit.',
    'Structure l’API de Zahraoui Cover et fournit les routes que j’ai intégrées au frontend de TalentFit.',
  ],
  'REST APIs': [
    'Connect authentication, dashboard, profile and quote interfaces to the application data.',
    'Relient les interfaces d’authentification, de suivi, de profil et de devis aux données applicatives.',
  ],
  WebSockets: [
    'Frontend integration for live messages and presence in TalentFit.',
    'Intégration frontend des messages et de la présence en temps réel dans TalentFit.',
  ],
  PostgreSQL: [
    'Relational data for Zahraoui Cover and part of the shared TalentFit stack.',
    'Données relationnelles de Zahraoui Cover et composant de la pile d’équipe TalentFit.',
  ],
  MariaDB: [
    'Persists the WordPress database in a dedicated Inception container.',
    'Conserve la base WordPress dans un conteneur Inception dédié.',
  ],
  Redis: [
    'Part of the TalentFit backend stack for shared application counters.',
    'Composant du backend TalentFit pour les compteurs partagés de l’application.',
  ],
  Prisma: [
    'Typed database access and migrations in the Express applications.',
    'Accès typé à la base et migrations dans les applications Express.',
  ],
  C: [
    'Unix processes, file descriptors and memory management in 42 projects.',
    'Processus Unix, descripteurs et gestion mémoire dans les projets 42.',
  ],
  'C++': [
    'Protocol parsing and command handlers in the collaborative IRC server.',
    'Analyse du protocole et gestionnaires de commandes dans le serveur IRC collaboratif.',
  ],
  Bash: [
    'Service initialization and repeatable setup in Inception.',
    'Initialisation des services et configuration reproductible dans Inception.',
  ],
  Linux: [
    'The development and runtime environment for systems and container projects.',
    'Environnement de développement et d’exécution des projets système et conteneurisés.',
  ],
  Unix: [
    'Process execution, signals and pipelines in Minishell.',
    'Exécution de processus, signaux et pipelines dans Minishell.',
  ],
  Docker: [
    'Reproducible service isolation and deployment environments.',
    'Isolation reproductible des services et environnements de déploiement.',
  ],
  'Docker Compose': [
    'Orchestrates services, networks and volumes in Inception and the web stacks.',
    'Orchestre les services, réseaux et volumes d’Inception et des piles web.',
  ],
  Nginx: [
    'Terminates HTTPS and routes requests at the edge of Inception.',
    'Termine HTTPS et redirige les requêtes en bordure d’Inception.',
  ],
  'GitHub Actions': [
    'Automated checks in the web repositories, including the TalentFit team workflow.',
    'Vérifications automatisées des dépôts web, dont le workflow d’équipe TalentFit.',
  ],
  Git: [
    'Tracks changes and supports collaborative development.',
    'Assure le suivi des modifications et facilite le développement collaboratif.',
  ],
  GitHub: [
    'Public source, pull requests and collaborative reviews.',
    'Code public, pull requests et revues collaboratives.',
  ],
  'VS Code': [
    'Daily editor for web and systems development.',
    'Éditeur utilisé pour le développement web et système.',
  ],
}
