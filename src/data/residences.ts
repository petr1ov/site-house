export type LandscapeCategory = 'all' | 'cliff' | 'forest' | 'water';

export interface ResidenceGalleryItem {
  label: string;
  src: string;
  alt: string;
}

export interface ResidenceProject {
  id: string;
  index: string;
  name: string;
  category: Exclude<LandscapeCategory, 'all'>;
  categoryLabel: string;
  location: string;
  year: string;
  status: string;
  areaSqm: number;
  plotSotki: number;
  cantileverM?: string;
  elevationM: string;
  durationMonths: string;
  materials: string;
  glazing: string;
  summary: string;
  architecturalNote: string;
  heroImage: string;
  secondaryImage?: string;
  gallery: ResidenceGalleryItem[];
  layoutSpan: 'wide' | 'narrow';
  rooms: {
    bedrooms: number;
    ceilingHeight: string;
    terraceSqm: number;
  };
}

export const HERO_ASSETS = {
  day: '/src/assets/images/cliff_villa_day_1797775209219.jpg',
  dayFg: '/src/assets/images/cliff_villa_day_fg_v2.png',
  evening: '/src/assets/images/villa_exact_evening_1798281013085.jpg',
  eveningFg: '/src/assets/images/villa_exact_evening_fg.png',
  night: '/src/assets/images/villa_exact_night_1798281012585.jpg',
  nightFg: '/src/assets/images/villa_exact_night_fg.png',
  threshold: '/src/assets/images/cliff_villa_threshold_1798025483182.jpg',
  portalAperture: '/src/assets/images/villa_portal_aperture_fg.png',
  interior: '/src/assets/images/monolith_interior_salon_1797775208828.jpg',
  terrace: '/src/assets/images/cliff_terrace_pool_1797775209164.jpg',
} as const;

export const RESIDENCES: ResidenceProject[] = [
  {
    id: 'villa-skala-01',
    index: '01',
    name: 'Вилла Скала 01',
    category: 'cliff',
    categoryLabel: 'На скале',
    location: 'Сочи, скальный массив',
    year: '2025',
    status: 'Реализован',
    areaSqm: 480,
    plotSotki: 18,
    cantileverM: '9,4 м',
    elevationM: '+142 м над уровнем моря',
    durationMonths: '17 мес.',
    materials: 'Архитектурный бетон B45, лиственница, чёрный базальт',
    glazing: 'Швейцарский бесрамный триплекс 3,8 м',
    summary:
      'Двухуровневая консольная резиденция с переливным бассейном, вынесенным над морским обрывом без промежуточных опор.',
    architecturalNote:
      'Конструкция закреплена на 14 буронабивных сваях, уходящих на 11 метров в коренную породу. В дневное время бетон растворяется в фактуре скалы, а после заката тёплый контур 2700K превращает гостиную в парящий маяк.',
    heroImage: HERO_ASSETS.night,
    secondaryImage: HERO_ASSETS.day,
    gallery: [
      {
        label: 'Вечерний свет',
        src: HERO_ASSETS.night,
        alt: 'Вилла Скала 01 вечером с включённой архитектурной подсветкой над морем',
      },
      {
        label: 'Дневной вид',
        src: HERO_ASSETS.day,
        alt: 'Вилла Скала 01 при дневном свете с консольным бассейном над скалами',
      },
      {
        label: 'Гостиная со вторым светом',
        src: HERO_ASSETS.interior,
        alt: 'Двухсветная гостиная с камином из сланца и видом на океанские утёсы',
      },
      {
        label: 'Консольная терраса',
        src: HERO_ASSETS.terrace,
        alt: 'Базальтовый бассейн и бетонная терраса над обрывом на закате',
      },
    ],
    layoutSpan: 'wide',
    rooms: {
      bedrooms: 4,
      ceilingHeight: '6,2 м',
      terraceSqm: 165,
    },
  },
  {
    id: 'residence-kedr',
    index: '02',
    name: 'Резиденция Кедр',
    category: 'forest',
    categoryLabel: 'В лесу',
    location: 'Красная Поляна, хвойный склон',
    year: '2025',
    status: 'Реализован',
    areaSqm: 340,
    plotSotki: 24,
    cantileverM: '5,2 м',
    elevationM: '+860 м',
    durationMonths: '14 мес.',
    materials: 'Обожжённый кедр Shou Sugi Ban, сталь, карельский габбро',
    glazing: 'Тёплое угловое остекление с низкоэмиссионным напылением',
    summary:
      'Одноэтажный лесной павильон с глубоким выносом кровли и тёмным фасадом, сохраняющий все реликтовые пихты на участке.',
    architecturalNote:
      'Пятно застройки выверено по лазерному сканированию стволов: ни одно взрослое дерево не было спилено. Терраса из тёмного базальта парит над влажным мхом, не нарушая естественный сток горной воды.',
    heroImage: '/src/assets/images/forest_cedar_residence_1797775208155.jpg',
    gallery: [
      {
        label: 'Экстерьер в сумерках',
        src: '/src/assets/images/forest_cedar_residence_1797775208155.jpg',
        alt: 'Резиденция Кедр из обожжённого дерева и стекла в туманном хвойном лесу',
      },
      {
        label: 'Каминный зал',
        src: HERO_ASSETS.interior,
        alt: 'Интерьер каминной гостиной с панорамными окнами',
      },
    ],
    layoutSpan: 'narrow',
    rooms: {
      bedrooms: 3,
      ceilingHeight: '4,4 м',
      terraceSqm: 98,
    },
  },
  {
    id: 'dom-gorizont',
    index: '03',
    name: 'Дом Горизонт',
    category: 'water',
    categoryLabel: 'У воды',
    location: 'Карелия, берег лесного озера',
    year: '2024',
    status: 'Реализован',
    areaSqm: 410,
    plotSotki: 32,
    cantileverM: '4,8 м',
    elevationM: '+2 м от зеркала воды',
    durationMonths: '15 мес.',
    materials: 'Римский травертин, шлифованный бетон, анодированный алюминий',
    glazing: 'Раздвижные порталы 14 м с выходом к причалу',
    summary:
      'Вытянутая вдоль береговой линии вилла из травертина и бетона, чьи фасады полностью отражаются в неподвижной воде.',
    architecturalNote:
      'Линия кровли повторяет горизонталь горного озера. Все инженерные системы, включая геотермальный тепловой насос замкнутого контура, скрыты в техническом цоколе со стороны подъездной дороги.',
    heroImage: '/src/assets/images/lake_horizon_house_1797775208305.jpg',
    gallery: [
      {
        label: 'Фасад у воды',
        src: '/src/assets/images/lake_horizon_house_1797775208305.jpg',
        alt: 'Дом Горизонт из травертина и стекла на берегу тихого горного озера',
      },
      {
        label: 'Гостиная',
        src: HERO_ASSETS.interior,
        alt: 'Интерьер гостиной с панорамным остеклением',
      },
    ],
    layoutSpan: 'narrow',
    rooms: {
      bedrooms: 4,
      ceilingHeight: '3,9 м',
      terraceSqm: 140,
    },
  },
  {
    id: 'pavilion-bazalt',
    index: '04',
    name: 'Павильон Базальт',
    category: 'cliff',
    categoryLabel: 'На скале',
    location: 'Крым, мыс Фиолент',
    year: '2026',
    status: 'Строительство',
    areaSqm: 560,
    plotSotki: 21,
    cantileverM: '11,4 м',
    elevationM: '+118 м над уровнем моря',
    durationMonths: '19 мес.',
    materials: 'Монолитный бетон, колотый базальт, американский орех',
    glazing: 'Панорамные стеклопакеты ветрового класса С5',
    summary:
      'Резиденция с рекордным одиннадцатиметровым вылетом террасы и двухсветным каминным салоном, обращённым к закату.',
    architecturalNote:
      'Верхняя видовая площадка и консольный бассейн формируют естественный козырёк над приватными спальнями нижнего уровня, защищая интерьер от полуденного перегрева летом.',
    heroImage: HERO_ASSETS.terrace,
    secondaryImage: HERO_ASSETS.interior,
    gallery: [
      {
        label: 'Консольный бассейн',
        src: HERO_ASSETS.terrace,
        alt: 'Консольный базальтовый бассейн Павильона Базальт над морскими скалами',
      },
      {
        label: 'Двухсветный салон',
        src: HERO_ASSETS.interior,
        alt: 'Внутренний салон с каменным камином и видом на скалистый берег',
      },
      {
        label: 'Дневной силуэт',
        src: HERO_ASSETS.day,
        alt: 'Экстерьер скальной виллы при дневном освещении',
      },
    ],
    layoutSpan: 'wide',
    rooms: {
      bedrooms: 5,
      ceilingHeight: '6,4 м',
      terraceSqm: 210,
    },
  },
];

export interface StructuralHotspot {
  id: string;
  number: string;
  title: string;
  spec: string;
  description: string;
  cx: number;
  cy: number;
}

export const STRUCTURAL_HOTSPOTS: StructuralHotspot[] = [
  {
    id: 'anchors',
    number: '01',
    title: 'Анкерная посадка в скалу',
    spec: 'Глубина 11,5 м · Сейсмика 9 баллов',
    description:
      'Буронабивные сваи с преднапряжёнными стальными тяжами связывают фундаментную плиту напрямую с монолитной коренной породой без подрезки склона.',
    cx: 295,
    cy: 345,
  },
  {
    id: 'cantilever',
    number: '02',
    title: 'Преднапряжённая консоль',
    spec: 'Вылет до 11,4 м · Бетон B45 W12',
    description:
      'Постнапряжённое железобетонное перекрытие воспринимает нагрузку бассейна и террасы без единой вертикальной колонны, оставляя обзор полностью открытым.',
    cx: 185,
    cy: 235,
  },
  {
    id: 'glazing',
    number: '03',
    title: 'Бесрамное остекление',
    spec: 'Триплекс 64 мм · Rw 44 дБ',
    description:
      'Осветлённое стекло с низким содержанием железа утоплено в пол и потолок. Ветровая стойкость рассчитана на штормовые порывы до 45 м/с.',
    cx: 485,
    cy: 185,
  },
  {
    id: 'lighting',
    number: '04',
    title: 'Архитектурный сценарий света',
    spec: '2700K CRI 97 · DALI-автоматизация',
    description:
      'Скрытые линейные профили в софитах и ступенях автоматически переходят из дневного режима в вечерний по астрономическому таймеру заката.',
    cx: 605,
    cy: 118,
  },
];

export const STUDIO_METRICS = [
  {
    value: '14 лет',
    label: 'Практики в сложном рельефе',
    detail: 'Работаем со скальными и горными участками с 2012 года',
  },
  {
    value: '38',
    label: 'Реализованных резиденций',
    detail: 'От Черноморского побережья до предгорий Алматы',
  },
  {
    value: '11,4 м',
    label: 'Максимальный вылет консоли',
    detail: 'Свободный пролёт террасы и бассейна без нижних опор',
  },
  {
    value: '16 мес.',
    label: 'Средний цикл под ключ',
    detail: 'От инженерной геологии до настройки сценариев света',
  },
];

export const PROCESS_STAGES = [
  {
    number: '01',
    title: 'Геология, дрон-съёмка и посадка',
    duration: '4–6 недель',
    description:
      'Проводим бурение породы, лидарное сканирование рельефа и моделируем инсоляцию по часам года, чтобы найти идеальную точку вида для каждой комнаты.',
  },
  {
    number: '02',
    title: 'Архитектурная концепция и BIM',
    duration: '8–10 недель',
    description:
      'Создаём фотореалистичные дневные и ночные сценарии, рассчитываем консоли методом конечных элементов и собираем точную ведомость материалов.',
  },
  {
    number: '03',
    title: 'Монолит, остекление и инженерия',
    duration: '9–12 месяцев',
    description:
      'Авторский надзор каждую неделю: заливка архитектурного бетона в палубную опалубку, монтаж скрытых порталов, геотермии и бесшумной вентиляции.',
  },
  {
    number: '04',
    title: 'Интерьер, свет и сдача резиденции',
    duration: '3–4 месяца',
    description:
      'Отделка натуральным камнем и деревом, пусконаладка систем умного дома и ночная калибровка фасадной подсветки перед передачей ключей.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Участок на склоне в Сочи два бюро признали непригодным из-за перепада 14 метров. Команда SKALA превратила этот перепад в главный плюс: спальни ушли в тихую скалу, а гостиная с бассейном буквально повисла над морем. Смету и срок в 17 месяцев выдержали без сюрпризов.',
    author: 'Андрей Волков',
    role: 'Владелец Виллы Скала 01 · 480 м², Сочи',
  },
  {
    quote:
      'Нам был важен дом, который не разрушит старый пихтовый лес вокруг. За 14 месяцев построили павильон, не задев ни одного дерева, а вечерний сценарий света в сочетании с тёмным кедром выглядит точно так же, как на эскизах первого месяца.',
    author: 'Екатерина и Михаил Громовы',
    role: 'Владельцы Резиденции Кедр · 340 м², Красная Поляна',
  },
];
