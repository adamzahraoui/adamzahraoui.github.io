import { journey, local, profile, projects, skills } from './portfolio.ts'
import type { Copy, Locale } from './portfolio.ts'

export type ChatLanguage = Locale | 'ary'
export type ChatAction = 'projects' | 'contact' | 'resume' | 'journey' | string
export type Answer = { text: string; actions: ChatAction[]; matched?: boolean }

const records: { terms: string[]; copy: Copy; darija: string; actions: ChatAction[] }[] = [
  {
    terms: ['who is', 'who are', 'about', 'adam', 'akira', 'qui est', 'présente', 'شكون', 'chkoun'],
    copy: profile.story[0],
    darija: 'آدم الزهراوي، مطور فالمغرب. كمل التكوين الأساسي ديال 42 فمدرسة 1337 فدجنبر 2026.',
    actions: ['journey', 'contact'],
  },
  {
    terms: [
      '1337',
      'school',
      'education',
      'study',
      'journey',
      'diploma',
      'école',
      'études',
      'diplôme',
      '9ra',
      '9riti',
      '9raya',
      'قرا',
    ],
    copy: [
      'I completed the 42 Common Core at 1337 School (UM6P) in December 2026. I also hold a 2024 Office Automation Diploma and a 2022 Baccalaureate in Life and Earth Sciences.',
      'J’ai terminé le tronc commun de 42 à l’école 1337 (UM6P) en décembre 2026. J’ai aussi un diplôme en bureautique (2024) et un baccalauréat en sciences de la vie et de la Terre (2022).',
    ],
    darija:
      'كملت التكوين الأساسي ديال 42 فمدرسة 1337 فدجنبر 2026، وعندي دبلوم فالبيروتيك من 2024 وباك علوم الحياة والأرض من 2022.',
    actions: ['journey', 'talentfit'],
  },
  {
    terms: [
      'technolog',
      'skills',
      'stack',
      'framework',
      'languages',
      'compétence',
      'langages',
      'تقنيات',
      'katkhdem',
      'katst3ml',
      'katst3mel',
    ],
    copy: [
      skills
        .slice(0, 5)
        .map((group) => group.name[0] + ': ' + group.items.join(', '))
        .join('\n'),
      skills
        .slice(0, 5)
        .map((group) => group.name[1] + ' : ' + group.items.join(', '))
        .join('\n'),
    ],
    darija:
      'كنخدم بـ React و TypeScript فالواجهة، و Node.js و Express فالخلفية. خدام حتى بـ C و C++ و Linux و Docker فالمشاريع.',
    actions: ['talentfit', 'inception', 'minishell'],
  },
  {
    terms: [
      'projects',
      'best',
      'built',
      'work',
      'projets',
      'réalisations',
      'مشاريع',
      'machari',
      'mchari3',
      'projetat',
    ],
    copy: [
      'TalentFit is my final 1337 team project. I also built Zahraoui Cover, an insurance brokerage application, and Akidoro, a local-first focus timer.',
      'TalentFit est mon projet final en équipe à 1337. J’ai aussi créé Zahraoui Cover, une application de courtage, et Akidoro, un minuteur de concentration local.',
    ],
    darija:
      'TalentFit هو المشروع النهائي ديالي مع الفريق فـ 1337. درت حتى Zahraoui Cover للتأمين و Akidoro للتركيز.',
    actions: ['talentfit', 'zahraoui-cover', 'akidoro'],
  },
  {
    terms: [
      'internship',
      'availab',
      'hiring',
      'opportunit',
      'stage',
      'disponib',
      'emploi',
      'خدمة',
      'ستاج',
      'khdma',
      'kat9leb',
      'kat9lb',
      'stag',
      'mkhlles',
    ],
    copy: profile.available,
    darija: 'آه، كنقلب على ستاج مخلص ولا فرصة مهنية. تقدر تواصل معايا بالإيميل.',
    actions: ['contact', 'resume'],
  },
  {
    terms: [
      'contact',
      'mail',
      'linkedin',
      'reach',
      'contacter',
      'joindre',
      'تواصل',
      'ntwasel',
      'nwasel',
      'ntwassel',
      'nhedr m3ak',
    ],
    copy: [
      `You can email me at ${profile.email} or find me on LinkedIn.`,
      `Vous pouvez m’écrire à ${profile.email} ou me retrouver sur LinkedIn.`,
    ],
    darija: `راسلني فـ ${profile.email} ولا فـ LinkedIn.`,
    actions: ['contact'],
  },
  {
    terms: [' cv', 'résumé', 'resume', 'download', 'télécharg', 'سيرة', 'télécharger'],
    copy: [
      'You can download my CV in English or French.',
      'Vous pouvez télécharger mon CV en français ou en anglais.',
    ],
    darija: 'تقدر تحمل السيرة الذاتية بالفرنسية ولا بالإنجليزية.',
    actions: ['resume'],
  },
  {
    terms: ['interest', 'passion', 'intérêt', 'كتعجب', 'اهتمام'],
    copy: profile.interests,
    darija: 'كنهتم بتطوير الويب، DevOps، هندسة البرمجيات، الذكاء الاصطناعي وتجارب الويب التفاعلية.',
    actions: ['projects'],
  },
]
const dialectProjects: Record<string, string> = {
  talentfit:
    'TalentFit منصة للتحضير للمقابلات مع مرشد بالذكاء الاصطناعي. أنا خدمت فالواجهة: التسجيل، الحسابات الشخصية، لوحة التقدم، البحث والمراسلة. الفريق تكلف بالخلفية والذكاء الاصطناعي والبنية التحتية.',
  'zahraoui-cover':
    'Zahraoui Cover تطبيق للوساطة فالتأمين، فيه كاتالوغ وطلبات عروض الأثمنة ولوحة لخدمة الزبناء.',
  akifit:
    'AKIFIT مشروع لياقة بدنية قيد التطوير، فيه تسجيل التمارين ومؤقت الراحة وتاريخ الحصص. النسخة الحالية محلية، ماشي منشورة للعموم.',
  akidoro: 'Akidoro مؤقت Pomodoro للتركيز، كيخزن الجلسات والملاحظات محليا فالمتصفح.',
  'ft-irc':
    'ft_IRC سيرفر IRC متعدد المستخدمين بـ C++، خدمت فيه على تحليل الرسائل وتسجيل العملاء وبعض الأوامر.',
  inception: 'Inception كيشغل WordPress و Nginx و MariaDB فكونتينرات Docker منفصلة.',
  minishell: 'Minishell مشروع ثنائي بـ C فيه أوامر Unix والـ pipes وإعادة توجيه المدخلات والمخرجات.',
}
const normalize = (input: string) =>
  input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const normalizeTechnology = (input: string) =>
  normalize(input)
    .replace(/[\s_.,!?;:…()[\]"“”/-]+/g, ' ')
    .trim()
export function detectChatLanguage(text: string, locale: ChatLanguage): ChatLanguage {
  if (
    /[\u0600-\u06ff]|\b(chkoun|shkoun|wach|wash|kifach|fin|bghit|bghina|khdma|ntwass?el|salam|3tini|chno|shno|achno|ch7al|dyal|dial|m3ak|mchari3|darti|drti)\b/i.test(
      text,
    )
  )
    return 'ary'
  if (/\b(who|what|where|when|how|can|are|tell|show|your|which)\b/i.test(text)) return 'en'
  if (/\b(qui|quel\w*|vous|comment|projets|suis|parle|stage|qu.est|bonjour|disponible)\b/i.test(text))
    return 'fr'
  return locale
}
function mentionsProject(text: string) {
  const q = normalize(text).replace(/[_-]/g, ' ')
  return projects.find(
    (item) =>
      q.includes(normalize(item.name).replace(/[_-]/g, ' ')) || q.includes(item.id.replace(/-/g, ' ')),
  )
}
export function answerLocally(query: string, locale: ChatLanguage, history: readonly string[] = []): Answer {
  const lang = detectChatLanguage(query, locale)
  const q = ' ' + normalize(query).replace(/[_-]/g, ' ') + ' '
  const previous = history.toReversed().map(mentionsProject).find(Boolean)
  const followUp =
    /\b(role|stack|backend|frontend|technologies|darti|drti|contribution|architecture|team|equipe|m3ah)\b/.test(
      q,
    )
  const project = mentionsProject(query) ?? (followUp ? previous : undefined)
  if (
    !project &&
    /\b(devops|infrastructure)\b/.test(q) &&
    /\b(skills|competences|show|montre|chno)\b/.test(q)
  ) {
    return {
      matched: true,
      text:
        lang === 'ary'
          ? 'خدام بـ Docker و Nginx و CI فمشاريع البنية التحتية.'
          : local(
              [
                'Explore the DevOps graph for my work with Docker, Compose, Nginx and build automation. Inception is the best place to start.',
                'Explore le graphe DevOps pour découvrir mon travail avec Docker, Compose, Nginx et les builds automatisés. Inception est un bon point de départ.',
              ],
              lang,
            ),
      actions: ['skills-devops', 'inception'],
    }
  }
  if (!project && /\b(projects?|projets?|mchari3)\b/.test(q)) {
    const words = ' ' + normalizeTechnology(query) + ' '
    const stack = [...new Set(projects.flatMap((item) => item.tech))]
      .sort((a, b) => b.length - a.length)
      .find((item) => words.includes(' ' + normalizeTechnology(item) + ' '))
    if (stack) {
      const matches = projects.filter((item) => item.tech.includes(stack))
      const names = matches.map((item) => item.name).join(', ')
      return {
        matched: true,
        text:
          lang === 'ary'
            ? `المشاريع اللي فيها ${stack}: ${names}.`
            : local([`Projects using ${stack}: ${names}.`, `Projets utilisant ${stack} : ${names}.`], lang),
        actions: matches.map((item) => item.id),
      }
    }
  }
  if (!project && /\b(docker|infra(?:structure)?|container|conteneur)\w*\b/.test(q)) {
    const inception = projects.find((item) => item.id === 'inception')!
    return {
      matched: true,
      text: lang === 'ary' ? dialectProjects.inception : local(inception.summary, lang),
      actions: ['inception', 'zahraoui-cover'],
    }
  }
  if (project)
    return {
      text:
        lang === 'ary'
          ? dialectProjects[project.id]
          : [
              local(project.summary, lang),
              local(project.role, lang),
              ...project.features.slice(0, 2).map((line) => local(line, lang)),
            ].join('\n\n'),
      actions: [project.id],
      matched: true,
    }
  if (/\bfront[ -]?end\b/.test(q)) {
    return {
      text:
        lang === 'ary'
          ? 'خدام بـ React و TypeScript فالواجهة. فـ TalentFit خدمت على التسجيل، الحسابات الشخصية، لوحة التقدم، البحث والمراسلة.'
          : local(
              [
                'I build interfaces with React and TypeScript. On TalentFit, I worked on sign-in, profiles, the progress dashboard, search and messaging.',
                'Je développe des interfaces avec React et TypeScript. Sur TalentFit, j’ai travaillé sur la connexion, les profils, le tableau de progression, la recherche et la messagerie.',
              ],
              lang,
            ),
      actions: ['skills-frontend', 'talentfit'],
      matched: true,
    }
  }
  if (/\b(technical universe|univers technique|skills graph|graphe technique)\b/.test(q)) {
    return {
      text:
        lang === 'ary'
          ? 'تقدر تستكشف التقنيات اللي خدمت بها والمشاريع المرتابطة بها.'
          : local(
              [
                'The technical universe connects each skill category to the projects that use it.',
                'L’univers technique relie chaque catégorie de compétences aux projets qui les utilisent.',
              ],
              lang,
            ),
      actions: ['skills'],
      matched: true,
    }
  }
  const ranked = records
    .map((record, index) => ({
      record,
      score: record.terms.reduce(
        (score, term) =>
          score + (q.includes(normalize(term)) ? (index === 0 ? 1 : normalize(term).length + 1) : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)
  if (ranked[0].score) {
    const record = ranked[0].record
    return {
      text: lang === 'ary' ? record.darija : local(record.copy, lang),
      actions: record.actions,
      matched: true,
    }
  }
  return {
    text:
      lang === 'ary'
        ? 'ما لقيتش هاد المعلومة فالبورتفوليو. تقدر تسولني على المشاريع، القراية ولا الستاج.'
        : local(
            [
              'I don’t have that information in the portfolio. Try asking about a project, education or availability, or contact Adam directly.',
              'Cette information ne figure pas dans le portfolio. Posez une question sur les projets, les études ou la disponibilité, ou contactez Adam.',
            ],
            lang,
          ),
    actions: ['contact'],
  }
}
export const knowledge = JSON.stringify({ profile, journey, projects, skills })
