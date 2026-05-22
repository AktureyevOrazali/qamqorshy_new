import {
  ArrowRight,
  Baby,
  CalendarClock,
  Check,
  HeartPulse,
  Mail,
  MapPin,
  PawPrint,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react'

import LandingReveal from '@/components/home/landing-reveal'
import ServicesShowcase from '@/components/home/services-showcase'
import { getCurrentUser } from '@/lib/auth'
import { getDictionary, getLangFromCookies, type Lang } from '@/lib/i18n'
import PrimaryButton from '@/shared/ui/buttons/primary-button'

type CareType = 'CHILD' | 'PET' | 'ELDER'

type ServiceCard = {
  type: CareType
  title: string
  summary: string
  rate: string
  includesLabel: string
  includes: string[]
  bestForLabel: string
  bestFor: string
}

type FlowStep = {
  step: string
  title: string
  line: string
}

type LandingCopy = {
  heroEyebrow: string
  heroTitle: string
  heroLine: string
  primaryCta: string
  secondaryCta: string
  heroStats: { label: string; value: string }[]
  servicesEyebrow: string
  servicesTitle: string
  servicesLine: string
  serviceDetailsCta: string
  serviceCloseLabel: string
  serviceCards: ServiceCard[]
  pricingEyebrow: string
  pricingTitle: string
  pricingLine: string
  pricingNote: string
  bookingEyebrow: string
  bookingTitle: string
  bookingLine: string
  bookingSteps: FlowStep[]
  trustEyebrow: string
  trustTitle: string
  trustLine: string
  trustPoints: string[]
  footerDescription: string
  footerContactTitle: string
  footerLinksTitle: string
  footerEmail: string
  footerPhone: string
  footerLocation: string
  footerLinks: { label: string; href: string }[]
}

const englishCopy: LandingCopy = {
  heroEyebrow: 'Qamqorshy caregiving platform',
  heroTitle: 'Book trusted care for children, pets, and elderly family members.',
  heroLine:
    'Choose the care type, review what support includes, and send a booking request from one simple place.',
  primaryCta: 'Start booking',
  secondaryCta: 'View care types',
  heroStats: [
    { value: '3', label: 'care types' },
    { value: 'Verified', label: 'caregiver profiles' },
    { value: '1 flow', label: 'from choice to request' },
  ],
  servicesEyebrow: 'Care types',
  servicesTitle: 'The support your home needs, organized by category.',
  servicesLine:
    'Each service shows what is included and who it is best for before you send a request.',
  serviceDetailsCta: 'Explore details',
  serviceCloseLabel: 'Close details',
  serviceCards: [
    {
      type: 'CHILD',
      title: 'Child care',
      summary: 'Reliable help for school days, evenings, meals, and daily child routines.',
      rate: 'from 7,000 KZT / hour',
      includesLabel: 'What is included',
      includes: ['School pickup and handoff', 'Homework and meals', 'Evening routine support'],
      bestForLabel: 'Best for',
      bestFor: 'Families who need a steady second pair of hands during busy weekdays or evenings.',
    },
    {
      type: 'PET',
      title: 'Pet care',
      summary: 'Care for walks, feeding, visits, and home check-ins when your schedule is full.',
      rate: 'from 5,000 KZT / hour',
      includesLabel: 'What is included',
      includes: ['Walks and feeding', 'Home visits', 'Simple comfort check-ins'],
      bestForLabel: 'Best for',
      bestFor: 'Pet owners who need predictable support for daily care or short absences.',
    },
    {
      type: 'ELDER',
      title: 'Elderly care',
      summary: 'Respectful home support for companionship, reminders, and daily stability.',
      rate: 'from 8,000 KZT / hour',
      includesLabel: 'What is included',
      includes: ['Companionship', 'Medication reminders', 'Daily wellbeing visits'],
      bestForLabel: 'Best for',
      bestFor: 'Families arranging attentive support for elderly relatives at home.',
    },
  ],
  pricingEyebrow: 'Pricing',
  pricingTitle: 'Starting rates are visible before booking.',
  pricingLine:
    'Compare the base price for each care type, then add visit details in the booking system.',
  pricingNote:
    'Final price depends on visit duration, time, task complexity, and caregiver availability.',
  bookingEyebrow: 'Booking system',
  bookingTitle: 'Send a care request in four clear steps.',
  bookingLine:
    'The booking flow keeps the care type, caregiver choice, visit details, and final review in one path.',
  bookingSteps: [
    { step: '01', title: 'Choose care type', line: 'Start with child care, pet care, or elderly care.' },
    { step: '02', title: 'Select support', line: 'Pick a caregiver or send an open request to available specialists.' },
    { step: '03', title: 'Add visit details', line: 'Set date, duration, address, and the tasks you need help with.' },
    { step: '04', title: 'Review and send', line: 'Check the request and submit it when everything looks right.' },
  ],
  trustEyebrow: 'Trust and contact',
  trustTitle: 'Care should feel clear before anyone arrives.',
  trustLine:
    'Qamqorshy helps families understand the service, price, caregiver status, and next step before sending a request.',
  trustPoints: ['Verified caregiver profiles', 'Clear task and visit review', 'Support contact for questions'],
  footerDescription:
    'Qamqorshy connects families with caregiving support for children, pets, and elderly relatives in Kazakhstan.',
  footerContactTitle: 'Contact',
  footerLinksTitle: 'Quick links',
  footerEmail: 'support@qamqorshy.kz',
  footerPhone: '+7 700 000 00 00',
  footerLocation: 'Almaty, Kazakhstan',
  footerLinks: [
    { label: 'Care types', href: '/#services' },
    { label: 'Prices', href: '/#pricing' },
    { label: 'Specialists', href: '/caregivers' },
    { label: 'Booking', href: '/book' },
  ],
}

const russianCopy: LandingCopy = {
  heroEyebrow: 'Платформа ухода Qamqorshy',
  heroTitle: 'Закажите надежную помощь для детей, питомцев и пожилых близких.',
  heroLine:
    'Выберите тип ухода, посмотрите, что входит в поддержку, и отправьте заявку на бронирование в одном понятном месте.',
  primaryCta: 'Начать бронирование',
  secondaryCta: 'Типы ухода',
  heroStats: [
    { value: '3', label: 'типа ухода' },
    { value: 'Проверка', label: 'профилей специалистов' },
    { value: '1 путь', label: 'от выбора до заявки' },
  ],
  servicesEyebrow: 'Типы ухода',
  servicesTitle: 'Поддержка для дома, разделенная по понятным категориям.',
  servicesLine:
    'В каждой услуге видно, что входит и кому она подходит перед отправкой заявки.',
  serviceDetailsCta: 'Подробнее',
  serviceCloseLabel: 'Закрыть детали',
  serviceCards: [
    {
      type: 'CHILD',
      title: 'Уход за детьми',
      summary: 'Надежная помощь в школьные дни, вечером, с питанием и ежедневным режимом ребенка.',
      rate: 'от 7 000 KZT / час',
      includesLabel: 'Что входит',
      includes: ['Встреча и сопровождение после школы', 'Домашние задания и питание', 'Поддержка вечернего режима'],
      bestForLabel: 'Кому подходит',
      bestFor: 'Семьям, которым нужна спокойная помощь в будние дни или по вечерам.',
    },
    {
      type: 'PET',
      title: 'Уход за питомцами',
      summary: 'Прогулки, кормление, визиты домой и простая проверка состояния питомца.',
      rate: 'от 5 000 KZT / час',
      includesLabel: 'Что входит',
      includes: ['Прогулки и кормление', 'Домашние визиты', 'Проверка комфорта питомца'],
      bestForLabel: 'Кому подходит',
      bestFor: 'Владельцам питомцев, которым нужна предсказуемая помощь каждый день или на время отъезда.',
    },
    {
      type: 'ELDER',
      title: 'Уход за пожилыми',
      summary: 'Деликатная поддержка дома: общение, напоминания и стабильность в ежедневных делах.',
      rate: 'от 8 000 KZT / час',
      includesLabel: 'Что входит',
      includes: ['Общение и присутствие', 'Напоминания о лекарствах', 'Ежедневные визиты и контроль самочувствия'],
      bestForLabel: 'Кому подходит',
      bestFor: 'Семьям, которые организуют внимательную помощь для пожилых родственников дома.',
    },
  ],
  pricingEyebrow: 'Цены',
  pricingTitle: 'Стартовые цены видны до бронирования.',
  pricingLine:
    'Сравните базовую стоимость по каждому типу ухода, затем добавьте детали визита в системе бронирования.',
  pricingNote:
    'Итоговая стоимость зависит от длительности визита, времени, сложности задач и доступности специалистов.',
  bookingEyebrow: 'Система бронирования',
  bookingTitle: 'Отправьте заявку на уход за четыре понятных шага.',
  bookingLine:
    'Бронирование объединяет тип ухода, выбор специалиста, детали визита и финальную проверку заявки.',
  bookingSteps: [
    { step: '01', title: 'Выберите тип ухода', line: 'Начните с ухода за детьми, питомцами или пожилыми.' },
    { step: '02', title: 'Выберите поддержку', line: 'Выберите специалиста или отправьте открытую заявку доступным исполнителям.' },
    { step: '03', title: 'Добавьте детали', line: 'Укажите дату, длительность, адрес и задачи для визита.' },
    { step: '04', title: 'Проверьте и отправьте', line: 'Посмотрите заявку и отправьте ее, когда все готово.' },
  ],
  trustEyebrow: 'Доверие и контакты',
  trustTitle: 'Уход должен быть понятным еще до визита.',
  trustLine:
    'Qamqorshy помогает заранее увидеть услугу, цену, статус специалиста и следующий шаг перед отправкой заявки.',
  trustPoints: ['Проверенные профили специалистов', 'Понятная проверка задач и визита', 'Контакт поддержки для вопросов'],
  footerDescription:
    'Qamqorshy помогает семьям в Казахстане находить уход для детей, питомцев и пожилых родственников.',
  footerContactTitle: 'Контакты',
  footerLinksTitle: 'Быстрые ссылки',
  footerEmail: 'support@qamqorshy.kz',
  footerPhone: '+7 700 000 00 00',
  footerLocation: 'Алматы, Казахстан',
  footerLinks: [
    { label: 'Типы ухода', href: '/#services' },
    { label: 'Цены', href: '/#pricing' },
    { label: 'Специалисты', href: '/caregivers' },
    { label: 'Бронирование', href: '/book' },
  ],
}

const kazakhCopy: LandingCopy = {
  heroEyebrow: 'Qamqorshy күтім платформасы',
  heroTitle: 'Балаларға, үй жануарларына және қарт жақындарға сенімді күтімге тапсырыс беріңіз.',
  heroLine:
    'Күтім түрін таңдаңыз, қолдауға не кіретінін көріңіз және брондау өтінімін бір түсінікті жерден жіберіңіз.',
  primaryCta: 'Брондауды бастау',
  secondaryCta: 'Күтім түрлері',
  heroStats: [
    { value: '3', label: 'күтім түрі' },
    { value: 'Тексеру', label: 'маман профильдері' },
    { value: '1 жол', label: 'таңдаудан өтінімге дейін' },
  ],
  servicesEyebrow: 'Күтім түрлері',
  servicesTitle: 'Үйге қажет қолдау түсінікті санаттарға бөлінген.',
  servicesLine:
    'Әр қызметте өтінім жібермей тұрып не кіретіні және кімге қолайлы екені көрсетіледі.',
  serviceDetailsCta: 'Толығырақ',
  serviceCloseLabel: 'Мәліметтерді жабу',
  serviceCards: [
    {
      type: 'CHILD',
      title: 'Балаларға күтім',
      summary: 'Мектеп күндері, кешкі уақыт, тамақтану және баланың күн тәртібі бойынша сенімді көмек.',
      rate: '7 000 KZT / сағаттан',
      includesLabel: 'Не кіреді',
      includes: ['Мектептен қарсы алу және жеткізу', 'Үй тапсырмасы және тамақ', 'Кешкі тәртіпке көмектесу'],
      bestForLabel: 'Кімге қолайлы',
      bestFor: 'Жұмыс күндері немесе кешкі уақытта тұрақты көмек қажет отбасыларға.',
    },
    {
      type: 'PET',
      title: 'Үй жануарларына күтім',
      summary: 'Серуендету, тамақтандыру, үйге келу және жануардың жай-күйін тексеру.',
      rate: '5 000 KZT / сағаттан',
      includesLabel: 'Не кіреді',
      includes: ['Серуендету және тамақтандыру', 'Үйге келіп қарау', 'Жануардың жайлылығын тексеру'],
      bestForLabel: 'Кімге қолайлы',
      bestFor: 'Күнделікті немесе қысқа уақытқа кетерде сенімді көмек керек жануар иелеріне.',
    },
    {
      type: 'ELDER',
      title: 'Қарттарға күтім',
      summary: 'Үйдегі сыпайы қолдау: әңгімелесу, еске салу және күнделікті тұрақтылық.',
      rate: '8 000 KZT / сағаттан',
      includesLabel: 'Не кіреді',
      includes: ['Әңгімелесу және жанында болу', 'Дәрі туралы еске салу', 'Күнделікті жағдайын бақылау'],
      bestForLabel: 'Кімге қолайлы',
      bestFor: 'Қарт туыстарына үйде мұқият қолдау ұйымдастырғысы келетін отбасыларға.',
    },
  ],
  pricingEyebrow: 'Бағалар',
  pricingTitle: 'Бастапқы бағалар брондауға дейін көрінеді.',
  pricingLine:
    'Әр күтім түрінің базалық бағасын салыстырып, кейін брондау жүйесінде визит мәліметтерін қосыңыз.',
  pricingNote:
    'Соңғы баға визит ұзақтығына, уақытына, тапсырма күрделілігіне және мамандардың қолжетімділігіне байланысты.',
  bookingEyebrow: 'Брондау жүйесі',
  bookingTitle: 'Күтім өтінімін төрт түсінікті қадаммен жіберіңіз.',
  bookingLine:
    'Брондау күтім түрін, маман таңдауды, визит мәліметтерін және соңғы тексеруді бір жолға біріктіреді.',
  bookingSteps: [
    { step: '01', title: 'Күтім түрін таңдаңыз', line: 'Балаларға, үй жануарларына немесе қарттарға күтімнен бастаңыз.' },
    { step: '02', title: 'Қолдау түрін таңдаңыз', line: 'Маманды таңдаңыз немесе бос мамандарға ашық өтінім жіберіңіз.' },
    { step: '03', title: 'Мәліметтерді қосыңыз', line: 'Күнін, ұзақтығын, мекенжайын және қажет тапсырмаларды көрсетіңіз.' },
    { step: '04', title: 'Тексеріп жіберіңіз', line: 'Өтінімді қарап шығып, бәрі дұрыс болса жіберіңіз.' },
  ],
  trustEyebrow: 'Сенім және байланыс',
  trustTitle: 'Күтім визитке дейін-ақ түсінікті болуы керек.',
  trustLine:
    'Qamqorshy өтінім жібермей тұрып қызметті, бағаны, маман мәртебесін және келесі қадамды көруге көмектеседі.',
  trustPoints: ['Тексерілген маман профильдері', 'Тапсырма мен визитті анық тексеру', 'Сұрақтарға арналған қолдау байланысы'],
  footerDescription:
    'Qamqorshy Қазақстандағы отбасыларға балаларға, үй жануарларына және қарт жақындарға күтім табуға көмектеседі.',
  footerContactTitle: 'Байланыс',
  footerLinksTitle: 'Жылдам сілтемелер',
  footerEmail: 'support@qamqorshy.kz',
  footerPhone: '+7 700 000 00 00',
  footerLocation: 'Алматы, Қазақстан',
  footerLinks: [
    { label: 'Күтім түрлері', href: '/#services' },
    { label: 'Бағалар', href: '/#pricing' },
    { label: 'Мамандар', href: '/caregivers' },
    { label: 'Брондау', href: '/book' },
  ],
}

const copyByLang: Record<Lang, LandingCopy> = {
  ru: russianCopy,
  en: englishCopy,
  kz: kazakhCopy,
}

const serviceIcons = {
  CHILD: Baby,
  PET: PawPrint,
  ELDER: HeartPulse,
} as const

const bookingIcons = [Sparkles, ShieldCheck, CalendarClock, Check] as const

const sectionClass = 'flex min-h-[calc(100svh-4rem)] scroll-mt-24 items-center py-4 md:min-h-[calc(100svh-5rem)] md:py-8'
const shellClass =
  'relative w-full overflow-hidden rounded-[1.5rem] border border-[#ead9ca] bg-[linear-gradient(180deg,rgba(255,252,248,0.98),rgba(245,237,230,0.96))] p-4 shadow-[0_22px_60px_rgba(105,79,55,0.08)] sm:rounded-[2rem] sm:p-6 md:p-8'
const innerCardClass =
  'flex h-full flex-col rounded-[1.15rem] border border-white/85 bg-white/76 p-5 shadow-[0_14px_32px_rgba(96,72,50,0.05)] backdrop-blur-sm'

export default async function Page() {
  const session = await getCurrentUser()
  const lang = await getLangFromCookies()
  const dict = getDictionary(lang)
  const home = dict.home
  const isCaregiver = session?.role === 'CAREGIVER'
  const copy = copyByLang[lang]

  const primaryCtaHref = session ? (isCaregiver ? '/jobs' : '/book') : '/login'
  const primaryCtaText = session ? (isCaregiver ? home.ctaSearch : home.ctaOrder) : copy.primaryCta

  return (
    <div className="pb-8 text-[#2d3147] md:pb-12">
      <LandingReveal />
      <div className="mx-auto flex max-w-[1240px] flex-col px-4 sm:px-6 md:px-8">
        <section data-reveal className={sectionClass}>
          <div className={shellClass}>
            <div className="relative mx-auto flex max-w-5xl flex-col items-center text-center">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#dccab8] bg-white/88 px-3 py-1.5 text-[11px] font-semibold uppercase text-[#8d6241]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{copy.heroEyebrow}</span>
              </div>

              <h1 className="mt-6 max-w-4xl font-serif text-[2.45rem] font-semibold leading-[1.02] text-[#2d3147] sm:text-[3.8rem] xl:text-[4.8rem]">
                {isCaregiver ? home.heroCaregiverTitle : copy.heroTitle}
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg">
                {isCaregiver ? home.heroCaregiverSubtitle : copy.heroLine}
              </p>

              <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">
                <PrimaryButton
                  href={primaryCtaHref}
                  text={primaryCtaText}
                  className="w-full justify-center px-6 py-3.5 text-sm font-semibold shadow-lg shadow-[#8d6241]/15"
                />
                <PrimaryButton
                  href="/#services"
                  text={copy.secondaryCta}
                  variant="outlined"
                  className="w-full justify-center px-6 py-3.5 text-sm font-semibold"
                />
              </div>

              <div className="mt-8 grid w-full gap-3 md:grid-cols-3">
                {copy.serviceCards.map((item) => {
                  const Icon = serviceIcons[item.type]
                  return (
                    <a
                      key={item.type}
                      href="#services"
                      className="group flex h-full flex-col items-center rounded-[1.15rem] border border-white/85 bg-white/74 p-4 text-center shadow-[0_14px_32px_rgba(96,72,50,0.05)] transition hover:-translate-y-0.5 hover:bg-white/90"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f4ebe1] text-[#8d6241] transition-transform group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="mt-3 font-serif text-xl font-semibold text-[#2d3147]">{item.title}</span>
                    </a>
                  )
                })}
              </div>

              <div className="mt-6 grid w-full gap-3 sm:grid-cols-3">
                {copy.heroStats.map((stat) => (
                  <div key={stat.label} className="rounded-full border border-[#eadbcf] bg-white/70 px-4 py-3 text-center">
                    <p className="text-sm font-semibold text-[#2d3147]">{stat.value}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="services" data-reveal className={sectionClass}>
          <div className={shellClass}>
            <ServicesShowcase
              eyebrow={copy.servicesEyebrow}
              title={copy.servicesTitle}
              line={copy.servicesLine}
              detailsCta={copy.serviceDetailsCta}
              closeLabel={copy.serviceCloseLabel}
              serviceCards={copy.serviceCards}
              ctaText={primaryCtaText}
              ctaHref={primaryCtaHref}
            />
          </div>
        </section>

        {!isCaregiver && (
          <section id="pricing" data-reveal className={sectionClass}>
            <div className={shellClass}>
              <div className="flex h-full flex-col">
                <div className="grid gap-4 border-b border-[#ecdfd2] pb-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(280px,0.5fr)] lg:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#8d6241]">{copy.pricingEyebrow}</p>
                    <h2 className="mt-3 max-w-3xl font-serif text-[2rem] font-semibold leading-tight text-[#2d3147] sm:text-[2.8rem]">
                      {copy.pricingTitle}
                    </h2>
                  </div>
                  <p className="text-sm leading-6 text-slate-600">{copy.pricingLine}</p>
                </div>

                <div className="mt-6 grid auto-rows-fr gap-3 lg:grid-cols-3">
                  {copy.serviceCards.map((item) => {
                    const Icon = serviceIcons[item.type]
                    return (
                      <article key={item.type} className={innerCardClass}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-serif text-[1.45rem] font-semibold leading-tight text-[#2d3147]">{item.title}</h3>
                            <p className="mt-3 text-2xl font-semibold text-[#8d6241]">{item.rate}</p>
                          </div>
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f4ebe1] text-[#8d6241]">
                            <Icon className="h-5 w-5" />
                          </span>
                        </div>
                        <p className="mt-4 text-sm leading-6 text-slate-600">{item.summary}</p>
                      </article>
                    )
                  })}
                </div>

                <div className="mt-6 grid gap-4 rounded-[1.35rem] border border-white/85 bg-white/76 p-5 shadow-[0_18px_42px_rgba(96,72,50,0.05)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                  <div className="flex items-start gap-3 text-sm leading-6 text-slate-600">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f4ebe1] text-[#8d6241]">
                      <Stethoscope className="h-4.5 w-4.5" />
                    </span>
                    <p>{copy.pricingNote}</p>
                  </div>
                  <PrimaryButton
                    href={primaryCtaHref}
                    text={primaryCtaText}
                    className="w-full justify-center px-6 py-3.5 text-sm font-semibold sm:min-w-[14rem]"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        <section id="how-it-works" data-reveal className={sectionClass}>
          <div className={shellClass}>
            <div className="flex h-full flex-col">
              <div className="max-w-3xl border-b border-[#ecdfd2] pb-6">
                <p className="text-xs font-semibold uppercase text-[#8d6241]">{copy.bookingEyebrow}</p>
                <h2 className="mt-3 font-serif text-[2rem] font-semibold leading-tight text-[#2d3147] sm:text-[2.8rem]">
                  {copy.bookingTitle}
                </h2>
                <p className="mt-4 text-sm leading-6 text-slate-600">{copy.bookingLine}</p>
              </div>

              <div className="mt-6 grid auto-rows-fr gap-3 md:grid-cols-2 xl:grid-cols-4">
                {copy.bookingSteps.map((step, index) => {
                  const Icon = bookingIcons[index] ?? Check
                  return (
                    <article key={step.step} className={innerCardClass}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4ebe1] text-xs font-semibold text-[#8d6241]">
                          {step.step}
                        </div>
                        <Icon className="h-5 w-5 text-[#8d6241]" />
                      </div>
                      <h3 className="mt-5 font-serif text-[1.35rem] font-semibold leading-tight text-[#2d3147]">{step.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{step.line}</p>
                    </article>
                  )
                })}
              </div>

              <div className="mt-6">
                <PrimaryButton
                  href={primaryCtaHref}
                  text={primaryCtaText}
                  className="w-full justify-center px-6 py-3.5 text-sm font-semibold sm:w-fit"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="contacts" data-reveal className={sectionClass}>
          <div className={shellClass}>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.55fr)]">
              <div className="flex flex-col">
                <p className="text-xs font-semibold uppercase text-[#8d6241]">{copy.trustEyebrow}</p>
                <h2 className="mt-3 max-w-3xl font-serif text-[2rem] font-semibold leading-tight text-[#2d3147] sm:text-[2.8rem]">
                  {copy.trustTitle}
                </h2>
                <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">{copy.trustLine}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {copy.trustPoints.map((item) => (
                    <div key={item} className="flex h-full flex-col rounded-[1.15rem] border border-[#efe4d8] bg-[#fffdfa] p-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f4ebe1] text-[#8d6241]">
                        <ShieldCheck className="h-4.5 w-4.5" />
                      </span>
                      <p className="mt-4 text-sm leading-6 text-slate-600">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <aside className={innerCardClass}>
                <p className="font-serif text-2xl font-semibold text-[#2d3147]">Qamqorshy</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{copy.footerDescription}</p>

                <div className="mt-6 space-y-3 text-sm text-slate-600">
                  <p className="text-xs font-semibold uppercase text-[#8d6241]">{copy.footerContactTitle}</p>
                  <a href={`mailto:${copy.footerEmail}`} className="flex items-center gap-3 transition-colors hover:text-[#8d6241]">
                    <Mail className="h-4.5 w-4.5 text-[#8d6241]" />
                    {copy.footerEmail}
                  </a>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4.5 w-4.5 text-[#8d6241]" />
                    {copy.footerPhone}
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4.5 w-4.5 text-[#8d6241]" />
                    {copy.footerLocation}
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase text-[#8d6241]">{copy.footerLinksTitle}</p>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600">
                    {copy.footerLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href === '/book' ? primaryCtaHref : link.href}
                        className="inline-flex items-center gap-2 transition-colors hover:text-[#8d6241]"
                      >
                        <ArrowRight className="h-4 w-4" />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
