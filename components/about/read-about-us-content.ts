export type MagazineLanguage = "ru" | "en"

export type LocalizedCopy = {
  ru: string
  en: string
}

export type MagazinePage = {
  id: string
  chapterId: string
  chapter: LocalizedCopy
  title: LocalizedCopy
  kicker?: LocalizedCopy
  paragraphs?: LocalizedCopy[]
  quote?: LocalizedCopy
  items?: Array<{ title: LocalizedCopy; body: LocalizedCopy }>
  image?: string
  imageAlt?: LocalizedCopy
  layout:
    | "cover"
    | "toc"
    | "editorial"
    | "photo-left"
    | "photo-right"
    | "principles"
    | "founder"
    | "quote"
    | "back-cover"
  folio?: number
}

const L = (ru: string, en: string): LocalizedCopy => ({ ru, en })

export const magazineUi = {
  ru: {
    title: "О нас",
    edition: "Редакционное издание",
    contents: "Содержание",
    previous: "Предыдущая страница",
    next: "Следующая страница",
    thumbnails: "Миниатюры страниц",
    closeThumbnails: "Закрыть миниатюры",
    fullscreen: "Полноэкранный режим",
    exitFullscreen: "Выйти из полноэкранного режима",
    zoomIn: "Увеличить",
    zoomOut: "Уменьшить",
    continuous: "Непрерывное чтение",
    book: "Режим журнала",
    skipIntro: "Пропустить",
    openMagazine: "Открыть журнал",
    page: "Страница",
    progress: "Прогресс чтения",
    language: "Язык журнала",
    join: "Узнать о членстве",
    website: "Официальный сайт",
    tocHint: "Выберите главу, чтобы перейти к ней",
    dragHint: "Перетащите край страницы или используйте стрелки клавиатуры",
  },
  en: {
    title: "Read About Us",
    edition: "Editorial Edition",
    contents: "Contents",
    previous: "Previous page",
    next: "Next page",
    thumbnails: "Page thumbnails",
    closeThumbnails: "Close thumbnails",
    fullscreen: "Fullscreen reading",
    exitFullscreen: "Exit fullscreen",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    continuous: "Continuous reading",
    book: "Magazine view",
    skipIntro: "Skip",
    openMagazine: "Open magazine",
    page: "Page",
    progress: "Reading progress",
    language: "Magazine language",
    join: "Explore membership",
    website: "Official website",
    tocHint: "Select a chapter to jump directly to it",
    dragHint: "Drag a page edge or use the keyboard arrow keys",
  },
}

export const magazinePages: MagazinePage[] = [
  {
    id: "front-cover",
    chapterId: "cover",
    chapter: L("Обложка", "Front Cover"),
    title: L("За пределами кухни", "Beyond the Kitchen"),
    kicker: L(
      "Объединённые страстью к своему делу. Связанные стремлением к совершенству. Вдохновлённые гастрономией.",
      "United by passion. Connected by excellence. Inspired by gastronomy."
    ),
    image: "/images/culinary_1.png",
    imageAlt: L("Авторская гастрономическая подача", "Contemporary fine-dining presentation"),
    layout: "cover",
  },
  {
    id: "contents",
    chapterId: "contents",
    chapter: L("Содержание", "Contents"),
    title: L("О Gastronomist International", "Inside Gastronomist International"),
    kicker: L("Редакционный путеводитель", "Editorial guide"),
    layout: "toc",
    folio: 1,
  },
  {
    id: "who-we-are",
    chapterId: "who-we-are",
    chapter: L("Кто мы", "Who We Are"),
    title: L("Международное сообщество кулинарного мастерства", "A Global Community of Culinary Excellence"),
    kicker: L("Основана в феврале 2023 года · Таиланд", "Founded February 2023 · Thailand"),
    paragraphs: [
      L(
        "Gastronomist International, основанная в феврале 2023 года в Таиланде, — международная кулинарная организация, деятельность которой направлена на объединение шеф-поваров, профессионалов кулинарной индустрии и лидеров гастрономического сообщества со всего мира вокруг единой цели: содействовать развитию кулинарной профессии, популяризировать высокие стандарты профессионального мастерства и создавать значимые возможности для профессионального роста, международного признания и глобального сотрудничества.",
        "Founded in February 2023 in Thailand, Gastronomist International is an international culinary organization dedicated to bringing together chefs, culinary professionals and industry leaders from around the world."
      ),
      L(
        "Мы убеждены, что гастрономия — это нечто большее, чем искусство приготовления пищи. Это универсальный язык, объединяющий людей, культуры, традиции, творчество и инновации.",
        "Our purpose is to advance the culinary profession, champion professional excellence and create meaningful opportunities for career development, international recognition and global collaboration."
      ),
      L(
        "Gastronomist International представляет собой международную платформу, где ценится кулинарный талант, признаются профессиональные достижения, а шеф-повара получают возможности для развития за пределами географических и профессиональных границ.",
        "We believe gastronomy is more than the art of preparing food. It is a universal language that connects people, cultures, traditions, creativity and innovation."
      ),
      L(
        "В основе нашей организации лежит убеждение, что каждый преданный своему делу профессионал кулинарной отрасли заслуживает возможности получить признание, уважение и стать частью широкого международного гастрономического сообщества.",
        "At the heart of our organization lies a fundamental belief: every dedicated culinary professional deserves recognition, respect and the opportunity to belong to a meaningful international community."
      ),
    ],
    image: "/images/collab.png",
    imageAlt: L("Международное профессиональное кулинарное сообщество", "International professional culinary community"),
    layout: "photo-right",
    folio: 2,
  },
  {
    id: "our-story-1",
    chapterId: "our-story",
    chapter: L("Наша история", "Our Story"),
    title: L("Видение, с которого всё началось", "The Vision That Started It All"),
    kicker: L("Таиланд · Февраль 2023", "Thailand · February 2023"),
    paragraphs: [
      L(
        "Gastronomist International возникла благодаря многолетнему профессиональному опыту, преданности кулинарному искусству, международной деятельности и глубокому личному пониманию вызовов и возможностей, существующих в мировой гастрономической индустрии.",
        "Gastronomist International emerged from years of professional experience, dedication to the culinary arts, international engagement and a deep understanding of the challenges and opportunities within the global hospitality industry."
      ),
      L(
        "После десятилетий работы на профессиональных кухнях, встреч и сотрудничества с известными представителями кулинарного мира, шеф-поварами ресторанов, удостоенных звёзд Мишлен, знаменитыми шеф-поварами и признанными лидерами индустрии у основателя и президента организации, Бренд шеф-повара Александра Хардинана, сформировалось видение, которое впоследствии стало основой Gastronomist International.",
        "Throughout his professional journey, founder and president Brand Chef Alexander Hardinan had opportunities to meet, work alongside and collaborate with distinguished culinary professionals, chefs from Michelin-starred restaurants and respected industry leaders."
      ),
      L(
        "На протяжении этого профессионального пути всё более очевидным становилось одно важное обстоятельство: в кухнях по всему миру работают исключительно талантливые повара, однако далеко не каждый из них обладает необходимыми профессиональными связями, известностью или возможностями, чтобы его талант был замечен и признан.",
        "Across the world, countless exceptionally talented chefs dedicate their lives to mastering their craft. They lead kitchen teams, develop extraordinary dishes, preserve culinary traditions and contribute significantly to the hospitality industry."
      ),
    ],
    image: "/images/culinary_4.png",
    imageAlt: L("Современная авторская гастрономия", "Contemporary author-driven gastronomy"),
    layout: "photo-left",
    folio: 3,
  },
  {
    id: "our-story-2",
    chapterId: "our-story",
    chapter: L("Наша история", "Our Story"),
    title: L("Талант заслуживает возможности быть замеченным", "Talent Deserves the Chance to Be Seen"),
    paragraphs: [
      L(
        "Многие выдающиеся шеф-повара посвящают всю свою жизнь совершенствованию профессионального мастерства. Они неустанно трудятся за кулисами ресторанной индустрии, развивают исключительные навыки, руководят кухонными командами, создают уникальные блюда и вносят значительный вклад в развитие сферы гостеприимства.",
        "Yet many remain unknown beyond the kitchens in which they work. Their talent is often recognized only by their immediate colleagues, employers and guests."
      ),
      L(
        "Возможность продемонстрировать свои способности на международной площадке, установить связи с влиятельными представителями кулинарного сообщества или получить более широкое профессиональное признание может так и не представиться.",
        "Opportunities to showcase their abilities internationally, establish influential professional relationships or receive wider recognition may never arise."
      ),
      L(
        "Именно эта реальность вдохновила на создание Gastronomist International. Идея была простой, но значимой: открыть двери для шеф-поваров, которые заслуживают того, чтобы их заметили, признали их достижения и предоставили возможность продемонстрировать свой талант за пределами кухни.",
        "This reality became the inspiration behind Gastronomist International. The idea was simple but meaningful: to open doors for chefs who deserve to be seen, recognized and given opportunities to demonstrate their capabilities beyond their kitchens."
      ),
      L(
        "Gastronomist International была создана с целью сделать такие возможности более доступными для шеф-поваров из разных стран, культур и профессиональных направлений.",
        "Established in Thailand in February 2023, Gastronomist International was founded on the belief that professional excellence should never remain unnoticed simply because someone lacks access to the right connections or opportunities."
      ),
    ],
    quote: L(
      "Талант заслуживает признания. Преданность делу — новых возможностей. Каждый шеф-повар заслуживает шанса быть замеченным.",
      "Talent deserves recognition. Dedication deserves opportunity. Every chef deserves a chance to be seen."
    ),
    layout: "quote",
    folio: 4,
  },
  {
    id: "philosophy",
    chapterId: "philosophy",
    chapter: L("Философия нашего сообщества", "The Philosophy Behind Our Community"),
    title: L("Мастерство важно. Возможности меняют траекторию.", "Excellence Matters. Opportunity Changes Trajectories."),
    paragraphs: [
      L(
        "Мы признаём, что упорный труд, дисциплина, преданность профессии и высокое кулинарное мастерство являются важнейшими составляющими профессионального успеха. Вместе с тем мы понимаем, что одних этих качеств не всегда достаточно для получения признания и карьерного продвижения.",
        "Hard work, discipline, commitment and exceptional culinary skills are essential foundations of professional success. However, these qualities alone do not always guarantee recognition or career advancement."
      ),
      L(
        "Правильные профессиональные связи, значимые возможности, профессиональная известность и шанс продемонстрировать собственный талант являются не менее важными путями к успеху.",
        "Meaningful professional relationships, access to opportunities, industry visibility and the chance to showcase one's talent are equally important pathways to success."
      ),
      L(
        "Наша организация стремится объединять талантливых шеф-поваров с широким международным кулинарным сообществом, создавая возможности для профессионального продвижения, сотрудничества, признания и установления значимых деловых связей.",
        "Gastronomist International seeks to bridge this gap by connecting talented culinary professionals with a wider international community."
      ),
      L(
        "Мы убеждены, что за успехом каждого выдающегося шеф-повара стоят не только исключительное мастерство и целеустремлённость, но и возможности учиться, устанавливать профессиональные контакты, быть замеченным и продолжать развиваться.",
        "We believe the journey of an exceptional chef should be supported not only by professional skill and determination but also by opportunities to learn, connect, gain recognition and grow."
      ),
    ],
    image: "/images/filetto.png",
    imageAlt: L("Точная профессиональная подача блюда", "Precision professional plating"),
    layout: "photo-right",
    folio: 5,
  },
  {
    id: "principles-1",
    chapterId: "principles",
    chapter: L("Наши принципы и ценности", "Our Principles and Values"),
    title: L("Принципы, определяющие нашу работу", "The Principles That Guide Our Work"),
    items: [
      {
        title: L("Профессиональное признание и уважение", "Professional Recognition and Respect"),
        body: L(
          "Мы выступаем за признание заслуг шеф-поваров и специалистов кулинарной отрасли, демонстрирующих ответственность, профессионализм, творческий подход и преданность своему ремеслу.",
          "We celebrate culinary professionals who demonstrate commitment, responsibility, creativity and dedication to their craft."
        ),
      },
      {
        title: L("Международное единство и сотрудничество", "International Unity and Collaboration"),
        body: L(
          "Мы стремимся объединять кулинарных профессионалов независимо от национальности, культурных особенностей или профессиональной специализации.",
          "We bring culinary professionals together regardless of nationality, cultural background or professional specialization."
        ),
      },
      {
        title: L("Кулинарное образование и развитие", "Culinary Education and Development"),
        body: L(
          "Мы поддерживаем непрерывный обмен знаниями, профессиональным опытом, кулинарными технологиями и инновационными идеями.",
          "We encourage lifelong learning, mentorship, knowledge exchange and the advancement of culinary techniques."
        ),
      },
      {
        title: L("Культурное многообразие и гастрономическое наследие", "Cultural Diversity and Gastronomic Heritage"),
        body: L(
          "Мы уважаем уникальные кулинарные традиции, национальную самобытность и гастрономическое наследие разных стран, одновременно поощряя современные интерпретации и инновации.",
          "We respect the culinary identity of every nation while embracing innovation and contemporary interpretations."
        ),
      },
    ],
    layout: "principles",
    folio: 6,
  },
  {
    id: "principles-2",
    chapterId: "principles",
    chapter: L("Наши принципы и ценности", "Our Principles and Values"),
    title: L("Лидерство, возможности и справедливость", "Leadership, Opportunity and Fair Access"),
    items: [
      {
        title: L("Лидерство, честность и профессиональные стандарты", "Leadership, Integrity and Professional Standards"),
        body: L(
          "Мы продвигаем ответственное лидерство, профессиональную этику, взаимное уважение, дисциплину и стремление к совершенству.",
          "We promote ethical leadership, discipline, mutual respect and excellence as essential qualities of the culinary profession."
        ),
      },
      {
        title: L("Возможности без границ", "Opportunities Without Borders"),
        body: L(
          "Мы создаём условия для расширения профессиональных связей, участия в международных инициативах и развития отношений, способствующих долгосрочному карьерному росту.",
          "We encourage international connections and collaboration that support long-term professional growth."
        ),
      },
      {
        title: L("Равные возможности для кулинарных талантов", "Equal Opportunities for Culinary Talent"),
        body: L(
          "Мы убеждены, что талантливые шеф-повара должны иметь возможность демонстрировать свои способности независимо от существующих связей, публичной известности или профессионального положения.",
          "We believe talented chefs deserve opportunities to showcase their abilities regardless of their existing connections, public visibility or professional position."
        ),
      },
    ],
    image: "/images/culinary_2.png",
    imageAlt: L("Современное блюдо с акцентом на ремесло", "Contemporary dish highlighting culinary craftsmanship"),
    layout: "photo-left",
    folio: 7,
  },
  {
    id: "vision",
    chapterId: "vision",
    chapter: L("Наше видение", "Our Vision"),
    title: L("Кулинарный мир без границ", "A Culinary World Without Borders"),
    paragraphs: [
      L(
        "Стать авторитетным и влиятельным международным кулинарным сообществом, объединяющим шеф-поваров со всего мира, в котором профессиональное мастерство получает заслуженное признание, а возможности выходят за пределы государственных границ.",
        "To become a respected and influential international culinary community where professional excellence receives deserved recognition and opportunities extend beyond national boundaries."
      ),
      L(
        "Мы стремимся к будущему, в котором талантливые представители кулинарной профессии, независимо от страны происхождения, имеют возможность делиться своими знаниями, демонстрировать творческие способности, развивать карьеру и вносить вклад в совершенствование мировой гастрономии.",
        "We envision a future in which culinary professionals, regardless of their country of origin, can share knowledge, express creativity, advance their careers and contribute to the evolution of global gastronomy."
      ),
      L(
        "Наше долгосрочное видение заключается в развитии Gastronomist International как связующего звена между шеф-поварами, образовательными учреждениями, профессиональными ассоциациями, организациями индустрии гостеприимства и международными гастрономическими сообществами.",
        "Our long-term vision is to develop Gastronomist International as a bridge between chefs, educational institutions, professional associations, hospitality organizations and international gastronomic communities."
      ),
    ],
    image: "/images/collab.png",
    imageAlt: L("Международное объединение профессиональных шеф-поваров", "International gathering of professional chefs"),
    layout: "photo-right",
    folio: 8,
  },
  {
    id: "mission",
    chapterId: "mission",
    chapter: L("Наша миссия", "Our Mission"),
    title: L("Объединять. Признавать. Вдохновлять. Расширять возможности.", "Connect. Recognize. Inspire. Empower."),
    paragraphs: [
      L(
        "Наша миссия — объединять, признавать достижения, вдохновлять и расширять возможности профессионалов кулинарной отрасли во всём мире, содействуя совершенствованию профессионального мастерства, развитию международного сотрудничества и непрерывному распространению кулинарных знаний и опыта.",
        "Our mission is to unite, recognize, inspire and empower culinary professionals worldwide by promoting professional excellence, international cooperation and the continuous exchange of culinary knowledge."
      ),
      L(
        "Мы стремимся создавать возможности для талантливых шеф-поваров, позволяющие расширять их профессиональное влияние за пределами кухни, устанавливать значимые международные связи, повышать свою узнаваемость и участвовать в инициативах, способствующих профессиональному продвижению.",
        "We strive to create opportunities that allow chefs to expand their professional influence beyond the kitchen, develop meaningful international relationships, increase their visibility and participate in initiatives that support professional advancement."
      ),
      L(
        "Наша цель — формирование профессионального сообщества, которое поощряет активное участие, отмечает достижения, поддерживает инновации и укрепляет коллективный голос шеф-поваров на международном уровне.",
        "Our purpose is to build an active professional community that celebrates achievement, encourages innovation and strengthens the collective voice of chefs internationally."
      ),
    ],
    image: "/images/partnership.png",
    imageAlt: L("Символ профессионального партнёрства Gastronomist International", "Gastronomist International professional partnership recognition"),
    layout: "photo-left",
    folio: 9,
  },
  {
    id: "why-join-1",
    chapterId: "why-join",
    chapter: L("Почему стоит присоединиться?", "Why Join Gastronomist International?"),
    title: L("Признание, связи и профессиональная видимость", "Recognition, Connections and Professional Visibility"),
    kicker: L(
      "Членство — это больше, чем принадлежность к организации.",
      "Membership is more than belonging to an organization."
    ),
    items: [
      {
        title: L("Признание за пределами кухни", "Recognition Beyond the Kitchen"),
        body: L("Расскажите о своём профессиональном пути, достижениях, опыте и вкладе международной аудитории.", "Share your professional journey, culinary achievements, expertise and contributions with a broader international audience."),
      },
      {
        title: L("Международные профессиональные связи", "International Professional Connections"),
        body: L("Устанавливайте связи с шеф-поварами и профессионалами из разных стран, культур и специализаций.", "Establish relationships with chefs and culinary professionals from different countries, backgrounds and areas of specialization."),
      },
      {
        title: L("Профессиональная репутация", "Professional Credibility"),
        body: L("Подчеркните свою приверженность профессионализму, этичному лидерству, развитию и международному взаимодействию.", "Demonstrate your commitment to professional excellence, ethical leadership, continual development and international culinary engagement."),
      },
      {
        title: L("Большая профессиональная видимость", "Greater Professional Visibility"),
        body: L("Организация стремится освещать участников через официальные публикации, редакционные материалы, интервью и профессиональные коммуникации.", "Gastronomist International seeks to highlight members through official publications, editorial features, professional interviews and organizational communications."),
      },
    ],
    layout: "principles",
    folio: 10,
  },
  {
    id: "why-join-2",
    chapterId: "why-join",
    chapter: L("Почему стоит присоединиться?", "Why Join Gastronomist International?"),
    title: L("Учиться, сотрудничать и открывать новые двери", "Learn, Collaborate and Open New Doors"),
    items: [
      {
        title: L("Глобальное сотрудничество", "Global Collaboration"),
        body: L("Исследуйте возможности совместных инициатив, международных партнёрств, профессиональных обменов и гастрономических проектов.", "Explore potential opportunities for joint culinary initiatives, international partnerships, professional exchanges, gastronomic events and collaborative programs."),
      },
      {
        title: L("Непрерывное обучение", "Continuous Learning"),
        body: L("Развивайтесь в сообществе, где ценятся образование, наставничество, обмен знаниями и инновации на каждом этапе карьеры.", "Participate in a community that values education, mentorship, knowledge sharing and innovation throughout every stage of a culinary career."),
      },
      {
        title: L("Кулинарная идентичность и наследие", "Culinary Identity and Heritage"),
        body: L("Сохраняйте культурные традиции, представляйте свой профессиональный голос и делитесь гастрономическим видением с международной аудиторией.", "Celebrate your cultural background, preserve your culinary traditions and share your personal gastronomic philosophy with an international audience."),
      },
      {
        title: L("Связи, которые открывают двери", "Connections That Open Doors"),
        body: L("Развивайте профессиональные отношения, способные привести к новым перспективам, сотрудничеству и карьерным возможностям.", "Develop professional relationships that may lead to new collaborations, perspectives and career opportunities."),
      },
      {
        title: L("Цель, выходящая за рамки личных достижений", "A Greater Purpose"),
        body: L("Вносите вклад в коллективное развитие кулинарной профессии через взаимную поддержку, знания и международное сотрудничество.", "Contribute to the collective advancement of the culinary profession through mutual support, shared knowledge and international cooperation."),
      },
    ],
    image: "/images/recognition.png",
    imageAlt: L("Профессиональное признание Gastronomist International", "Gastronomist International professional recognition"),
    layout: "photo-right",
    folio: 11,
  },
  {
    id: "commitment",
    chapterId: "commitment",
    chapter: L("Наши обязательства перед участниками", "Our Commitment to Our Members"),
    title: L("Сообщество, основанное на подлинной профессиональной ценности", "A Community Built on Genuine Professional Value"),
    paragraphs: [
      L(
        "Gastronomist International стремится формировать профессиональную среду, в которой каждый участник пользуется уважением, его вклад получает достойную оценку, а стремление к развитию находит поддержку.",
        "Gastronomist International strives to create a professional environment where every member is respected, individual contributions are valued and the pursuit of excellence is encouraged."
      ),
      L(
        "Наша цель — создать организацию, в которой подлинная профессиональная ценность ставится выше формального признания, а содержательные международные отношения имеют большее значение, чем простое накопление членских статусов или званий.",
        "We believe genuine professional value is more important than formal recognition, and meaningful international relationships are more valuable than simply accumulating titles."
      ),
      L(
        "Наше предназначение заключается не только в том, чтобы объединять шеф-поваров по именам, но и в формировании сообщества, основанного на активном участии, профессиональной репутации, обмене знаниями и коллективном прогрессе.",
        "Our intention is not merely to bring together a directory of chefs, but to build an engaged community founded on professional credibility, knowledge exchange and collective progress."
      ),
      L(
        "Мы понимаем, что профессиональное признание не может быть гарантировано, а успех зависит от множества факторов. Тем не менее мы намерены поддерживать инициативы, которые способствуют повышению узнаваемости специалистов, развитию значимых профессиональных связей и предоставлению участникам возможностей для профессионального роста и активной деятельности.",
        "While recognition, career advancement and professional success cannot be guaranteed, we remain committed to supporting initiatives that create greater visibility, meaningful relationships and opportunities for professional growth."
      ),
    ],
    layout: "editorial",
    folio: 12,
  },
  {
    id: "founder-1",
    chapterId: "founder",
    chapter: L("Обращение нашего основателя", "A Message From Our Founder"),
    title: L("Бренд шеф-повар Александр Хардинан", "Brand Chef Alexander Hardinan"),
    kicker: L("Основатель и президент — Gastronomist International", "Founder & President — Gastronomist International"),
    paragraphs: [
      L(
        "На протяжении моей профессиональной карьеры в кулинарной индустрии мне посчастливилось работать, встречаться и сотрудничать с выдающимися шеф-поварами, известными представителями гастрономического мира, профессионалами, удостоенными признания гида «Мишлен», и авторитетными лидерами международной кулинарной индустрии.",
        "Throughout my professional career, I have been fortunate to meet, work with and collaborate with exceptional chefs, distinguished culinary personalities, Michelin-recognized professionals and respected international industry leaders."
      ),
      L(
        "Этот опыт научил меня тому, что профессиональный успех строится не только на упорном труде, дисциплине и кулинарном мастерстве, но и на отношениях, известности и возможностях.",
        "These experiences taught me that professional success is built not only through hard work, discipline and culinary excellence, but also through relationships, visibility and opportunities."
      ),
      L(
        "Я неоднократно встречал талантливых шеф-поваров, обладающих исключительными профессиональными навыками, которые, однако, остаются неизвестными только потому, что им никогда не предоставлялась возможность продемонстрировать свои способности за пределами собственных кухонь.",
        "I have encountered exceptionally talented chefs who remain unknown simply because they have never been given the opportunity to showcase their abilities beyond their kitchens."
      ),
      L(
        "Именно это осознание вдохновило меня основать Gastronomist International в Таиланде в феврале 2023 года.",
        "This realization inspired me to establish Gastronomist International in Thailand in February 2023."
      ),
    ],
    image: "/images/president.png",
    imageAlt: L("Бренд шеф-повар Александр Хардинан, основатель и президент Gastronomist International", "Brand Chef Alexander Hardinan, Founder and President of Gastronomist International"),
    layout: "founder",
    folio: 13,
  },
  {
    id: "founder-2",
    chapterId: "founder",
    chapter: L("Обращение нашего основателя", "A Message From Our Founder"),
    title: L("Открывать двери для других", "Opening Doors for Others"),
    paragraphs: [
      L(
        "Моё видение заключалось в создании чего-то большего, чем традиционная профессиональная кулинарная сеть: международного сообщества, в котором шеф-повара могли бы устанавливать связи, делиться своими историями, развивать профессиональные отношения и открывать возможности, способные изменить ход их карьеры.",
        "My vision was to create something greater than a traditional professional culinary network: an international community where chefs could connect, share their stories, establish meaningful relationships and discover opportunities capable of transforming their professional journeys."
      ),
      L(
        "Я твёрдо убеждён, что каждый преданный своему делу шеф-повар заслуживает шанса получить признание. Не каждый шеф-повар станет знаменитым, и не каждый получит звёзды Мишлен или международные награды. Однако каждый профессионал, посвятивший свою жизнь кулинарному искусству, заслуживает уважения, поддержки и возможности развиваться.",
        "I firmly believe that every dedicated chef deserves a chance to be recognized. Not every chef will become famous. Not every chef will receive Michelin stars or international awards. Yet every professional who dedicates their life to the culinary arts deserves respect, support and an opportunity to grow."
      ),
      L(
        "Упорный труд необходим, но одного упорного труда не всегда достаточно. Профессиональные связи создают перспективы, возможности ведут к развитию, а шанс быть замеченным способен изменить направление карьеры шеф-повара.",
        "Hard work is essential, but hard work alone is not always enough. Connections create possibilities, opportunities encourage progress, and the chance to be seen can change the direction of a chef's career."
      ),
      L(
        "Наша цель — построить значимое международное кулинарное сообщество, в котором люди устанавливают связи, делятся возможностями, отмечают достижения и поддерживают друг друга.",
        "Our goal is to build a meaningful international culinary community where people connect, share opportunities, celebrate achievements and support one another."
      ),
    ],
    quote: L(
      "Потому что выдающиеся шеф-повара не должны оставаться незамеченными за дверями своих кухонь.",
      "Because exceptional chefs should never remain unnoticed behind the doors of their kitchens."
    ),
    layout: "quote",
    folio: 14,
  },
  {
    id: "invitation-1",
    chapterId: "invitation",
    chapter: L("Обращение к шеф-поварам всего мира", "An Invitation to Chefs Across the World"),
    title: L("Ваш путь заслуживает внимания", "Your Journey Deserves Attention"),
    paragraphs: [
      L(
        "Ваш профессиональный путь заслуживает внимания. Ваша преданность профессии заслуживает уважения. Ваша страсть к кулинарному искусству заслуживает сообщества, которое её понимает.",
        "Your journey deserves attention. Your dedication deserves respect. Your passion for culinary excellence deserves a community that understands it."
      ),
      L(
        "Независимо от того, являетесь ли вы начинающим кулинарным талантом, опытным шеф-поваром, исполнительным шеф-поваром, преподавателем кулинарного искусства или признанным лидером гастрономической индустрии, ваши знания, опыт и профессиональное видение могут внести вклад в будущее нашей профессии.",
        "Whether you are an emerging culinary talent, an experienced chef, an executive chef, a culinary educator or an established industry leader, your knowledge, experience and professional vision can contribute to the future of our profession."
      ),
      L(
        "В Gastronomist International мы убеждены, что кулинарное мастерство не знает границ, талант не имеет национальности, а профессиональный успех приобретает ещё большую ценность, когда знаниями и возможностями делятся с другими.",
        "At Gastronomist International, we believe culinary excellence knows no borders, talent has no nationality, and professional success becomes more meaningful when knowledge and opportunities are shared."
      ),
    ],
    image: "/images/culinary_3.png",
    imageAlt: L("Кулинарное ремесло и современная подача", "Culinary craftsmanship and contemporary presentation"),
    layout: "photo-right",
    folio: 15,
  },
  {
    id: "invitation-2",
    chapterId: "invitation",
    chapter: L("Обращение к шеф-поварам всего мира", "An Invitation to Chefs Across the World"),
    title: L("Создадим более сильное международное сообщество", "Build a Stronger International Culinary Community"),
    paragraphs: [
      L(
        "Мы стремимся не просто объединять шеф-поваров. Мы стремимся выстраивать отношения, развивать лидерские качества, вдохновлять на инновации и создавать более сильное международное кулинарное сообщество.",
        "Together, we can build stronger relationships, develop leadership, inspire innovation and shape a stronger international culinary community."
      ),
      L(
        "Станьте частью сообщества, которое уважает ваш профессиональный путь, признаёт значимость вашей профессии и разделяет ваше стремление содействовать развитию мировой гастрономии.",
        "Join a community that respects your professional journey, recognizes the value of your profession and shares your ambition to contribute to the future of global gastronomy."
      ),
    ],
    quote: L(
      "Ваш талант. Ваш путь. Ваше глобальное сообщество.",
      "Your Talent. Your Journey. Your Global Community."
    ),
    layout: "quote",
    folio: 16,
  },
  {
    id: "back-cover",
    chapterId: "back-cover",
    chapter: L("Задняя обложка", "Back Cover"),
    title: L(
      "Объединяем шеф-поваров. Признаём мастерство. Создаём возможности.",
      "Connecting Chefs. Recognizing Excellence. Creating Opportunities."
    ),
    kicker: L("Основана в феврале 2023 года · Таиланд", "Founded in February 2023 · Thailand"),
    image: "/images/Golden Gastronomist International Seal.png",
    imageAlt: L("Официальная золотая печать Gastronomist International", "Official Gastronomist International gold seal"),
    layout: "back-cover",
  },
]

export const chapterOrder = [
  "cover",
  "who-we-are",
  "our-story",
  "philosophy",
  "principles",
  "vision",
  "mission",
  "why-join",
  "commitment",
  "founder",
  "invitation",
  "back-cover",
]

export const chapterLabels: Record<string, LocalizedCopy> = {
  cover: L("За пределами кухни", "Beyond the Kitchen"),
  "who-we-are": L("Кто мы", "Who We Are"),
  "our-story": L("Наша история", "Our Story"),
  philosophy: L("Философия нашего сообщества", "The Philosophy Behind Our Community"),
  principles: L("Наши принципы и ценности", "Our Principles and Values"),
  vision: L("Наше видение", "Our Vision"),
  mission: L("Наша миссия", "Our Mission"),
  "why-join": L("Почему стоит присоединиться?", "Why Join Gastronomist International?"),
  commitment: L("Наши обязательства перед участниками", "Our Commitment to Our Members"),
  founder: L("Обращение нашего основателя", "A Message From Our Founder"),
  invitation: L("Обращение к шеф-поварам всего мира", "An Invitation to Chefs Across the World"),
  "back-cover": L("Задняя обложка", "Back Cover"),
}
