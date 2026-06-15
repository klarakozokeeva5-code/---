import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Waves, HeartPulse, Utensils, ClipboardCheck, Sparkles, 
  HelpCircle, Calendar, Users, Calculator, MessageSquare, 
  Copy, Check, Share2, Phone, MapPin, ChevronDown, 
  ChevronUp, ShieldCheck, Clock, FileText, ArrowRight,
  Droplet, Bath, CheckCircle2, Send
} from 'lucide-react';
import { ROOMS, SEASONS, PROCEDURES, FAQS } from './data';
import { Language, CampaignParameters } from './types';

// Image assets generated previously
const IMAGES = {
  hero: '/src/assets/images/issyk_kul_hero_1781331675799.jpg',
  mud: '/src/assets/images/mud_therapy_1781331695596.jpg',
  beach: '/src/assets/images/beach_rest_1781331712050.jpg'
};

export default function App() {
  const [lang, setLang] = useState<Language>('ky');
  
  // Calculator States
  const [selectedRoomId, setSelectedRoomId] = useState<string>('standard');
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('mid');
  const [duration, setDuration] = useState<number>(7);
  const [guests, setGuests] = useState<number>(2);

  // AI Generator States
  const [targetAudience, setTargetAudience] = useState<string>(lang === 'ky' ? 'Үй-бүлөлөр жана жубайлар' : 'Семьи и супружеские пары');
  const [benefitFocus, setBenefitFocus] = useState<string>(lang === 'ky' ? 'Дарылык баткак жана минералдык ванналар' : 'Лечебные грязи и минеральные термальные воды');
  const [adTone, setAdTone] = useState<string>(lang === 'ky' ? 'Кызыктуу жана эмоциялуу' : 'Креативный и эмоциональный');
  const [customRequest, setCustomRequest] = useState<string>('');
  
  const [generatedAd, setGeneratedAd] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // FAQ expanded states (keys as therapeutic question titles)
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

  // Active room configurations
  const activeRoom = ROOMS.find(r => r.id === selectedRoomId) || ROOMS[0];
  const activeSeason = SEASONS.find(s => s.id === selectedSeasonId) || SEASONS[1];

  // Price Calculation Logic
  // Base rate depends on room selection and seasonal pricing
  const getRoomDailyPrice = () => {
    if (selectedSeasonId === 'low') return activeRoom.basePriceLow;
    if (selectedSeasonId === 'mid') return activeRoom.basePriceMid;
    return activeRoom.basePriceHigh;
  };

  const dailyPricePerPerson = getRoomDailyPrice();
  // Adjust based on client count: 
  // Standard capacity included is 2. Additional guests get 15% discount on daily rate. Single guest gets base rate.
  const calculateTotalPrice = () => {
    let total = 0;
    for (let day = 0; day < duration; day++) {
      if (guests === 1) {
        total += dailyPricePerPerson;
      } else {
        // First guest full price, second full price, third/onward gets a 15% discount
        total += dailyPricePerPerson; // Guest 1
        if (guests >= 2) total += dailyPricePerPerson; // Guest 2
        if (guests > 2) {
          total += (guests - 2) * (dailyPricePerPerson * 0.85); // Guest 3+
        }
      }
    }
    return Math.round(total);
  };

  const totalPrice = calculateTotalPrice();

  // Handle Gemini advertisement generation
  const handleGenerateAd = async () => {
    setIsGenerating(true);
    setGeneratedAd('');
    try {
      const response = await fetch('/api/generate-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audience: targetAudience,
          benefits: benefitFocus,
          tone: adTone,
          language: lang,
          packageName: lang === 'ky' ? activeRoom.nameKy : activeRoom.nameRu,
          packagePrice: totalPrice,
          durationDays: duration,
          customNote: customRequest
        })
      });

      const data = await response.json();
      if (response.ok) {
        setGeneratedAd(data.text);
      } else {
        setGeneratedAd(
          lang === 'ky' 
            ? `Кечиресиз, ката кетти: ${data.error || 'Аныктоого мүмкүн болбогон ката'}` 
            : `Извините, произошла ошибка: ${data.error || 'Неизвестная ошибка'}`
        );
      }
    } catch (err) {
      console.error(err);
      setGeneratedAd(
        lang === 'ky' 
          ? 'Тармак байланышында ката кетти. Сураныч, кайра аракет кылыңыз.' 
          : 'Произошла ошибка сетевого соединения. Пожалуйста, попробуйте еще раз.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = () => {
    if (!generatedAd) return;
    navigator.clipboard.writeText(generatedAd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!generatedAd) return;
    const encodedText = encodeURIComponent(generatedAd);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
  };

  // Quick pre-set for generating advertisements
  const setupAISuggestionPreset = (type: string) => {
    if (type === 'health') {
      setTargetAudience(lang === 'ky' ? 'Ден соолугун чыңдоону каалагандар' : 'Желающие поправить здоровье');
      setBenefitFocus(lang === 'ky' ? 'Дарылык баткак жана минералдык ванналар' : 'Лечебные грязи и минеральные термальные воды');
      setAdTone(lang === 'ky' ? 'Ишенимдүү жана расмий' : 'Убедительный и официальный');
    } else if (type === 'family') {
      setTargetAudience(lang === 'ky' ? 'Жаш балдары бар үй-бүлөлөр' : 'Семьи с маленькими детьми');
      setBenefitFocus(lang === 'ky' ? 'Таза кумдуу пляж жана балдар аянтчасы' : 'Чистый песчаный пляж и детская площадка');
      setAdTone(lang === 'ky' ? 'Кызыктуу жана эмоциялуу' : 'Креативный и эмоциональный');
    } else {
      setTargetAudience(lang === 'ky' ? 'Достор жана жаштар тобу' : 'Друзья и группа молодежи');
      setBenefitFocus(lang === 'ky' ? '3 маал тамак жана көңүл ачуу' : '3-х разовое питание и развлечения');
      setAdTone(lang === 'ky' ? 'Кыска жана маалыматтуу' : 'Краткий и информативный');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-sky-200">
      
      {/* Upper Navigation & Language bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200" id="header-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-sky-600 text-white p-2.5 rounded-2xl shadow-md flex items-center justify-center">
              <Waves className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-sky-700 to-teal-600 bg-clip-text text-transparent">
                Голубой Иссык-Куль
              </span>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                {lang === 'ky' ? 'Санаторий • Чолпон-Ата' : 'Санаторий • Чолпон-Ата'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Toggle Button */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
              <button
                id="lang-ky-btn"
                onClick={() => setLang('ky')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === 'ky' 
                    ? 'bg-white text-sky-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Кыргызча
              </button>
              <button
                id="lang-ru-btn"
                onClick={() => setLang('ru')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === 'ru' 
                    ? 'bg-white text-sky-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Русский
              </button>
            </div>

            <a 
              href="#calculator" 
              className="hidden md:inline-flex items-center gap-2 bg-sky-550 bg-sky-600 hover:bg-sky-700 text-white px-4.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
              id="cta-calc-nav"
            >
              <Calculator className="w-4 h-4" />
              {lang === 'ky' ? 'Бааны эсептөө' : 'Рассчитать путевку'}
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="pb-24">
        
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-slate-900 text-white py-20 lg:py-28" id="hero-banner">
          {/* Background Image blur fallback container */}
          <div className="absolute inset-0 z-0">
            <img 
              src={IMAGES.hero} 
              alt="Голубой Иссык-Куль санаторийи" 
              className="w-full h-full object-cover opacity-35 object-center scale-105 filter saturate-110"
              referrerPolicy="no-referrer"
              id="hero-bg-img"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/30" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-sky-500/20 backdrop-blur-md border border-sky-400/30 text-sky-300 px-4 py-1.5 rounded-full text-xs font-bold mb-6"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'ky' ? 'Ысык-Көлдүн Мончогу • Эң Ишенимдүү Санаторий' : 'Жемчужина Иссык-Куля • Профессиональная Здравница'}
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight"
              id="hero-title"
            >
              {lang === 'ky' ? (
                <>Ден соолук жана Беш Жылдыздуу эс алуу бир жерде — <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-450 from-sky-300 to-emerald-350 to-emerald-300">«Голубой Иссык-Куль»</span></>
              ) : (
                <>Здоровье, Сила и Гармония на берегу — санаторий <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-teal-300">«Голубой Иссык-Куль»</span></>
              )}
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed"
              id="hero-subtitle"
            >
              {lang === 'ky' ? (
                'Жылуу термалдык минералдык суулар, дарылык касиеттүү баткак, 3 убак диетикалык даамдуу тамак жана кереметтүү өзгөчө таза пляж. Бюджетиңизди эсептеп, AI аркылуу кардарлар үчүн дароо сонун жарнама түзүңүз!'
              ) : (
                'Вас ждут уникальные минеральные источники, лечебные грязи Иссык-Куля, трехразовое здоровое питание и чистейший песчаный пляж. Рассчитайте стоимость путевки и создайте готовую рекламу с помощью искусственного интеллекта!'
              )}
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <a 
                href="#calculator" 
                className="w-full sm:w-auto bg-sky-500 hover:bg-sky-600 text-white font-bold px-8 py-3.5 rounded-2xl transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2"
                id="hero-btn-calc"
              >
                <Calculator className="w-5 h-5" />
                {lang === 'ky' ? 'Бааны Эсептөө' : 'Рассчитать Путевку'}
              </a>
              <a 
                href="#ai-ad" 
                className="w-full sm:w-auto bg-slate-805 bg-slate-800/80 hover:bg-slate-850 hover:bg-slate-800 text-slate-100 font-bold px-8 py-3.5 rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-2"
                id="hero-btn-ai"
              >
                <Sparkles className="w-5 h-5 text-sky-400" />
                {lang === 'ky' ? 'AI Жарнама Жаратуучу' : 'Генератор Рекламы AI'}
              </a>
            </motion.div>
          </div>
        </section>

        {/* THREE CORE SELLING POINTS WITH VISUALS */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16" id="features">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-800">
              {lang === 'ky' ? 'Биздин Төрт Негизги Касиетибиз' : 'Наши Четыре Ключевых Преимущества'}
            </h2>
            <p className="text-slate-500 mt-2 text-sm max-w-xl mx-auto">
              {lang === 'ky' ? 'Сиздин толук кандуу эс алууңуз жана ден-соолугуңуз үчүн баары камтылган.' : 'Всё продумано до мелочей для вашего полноценного лечения, отдыха и досуга.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Treatment Spot */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col" id="feat-treatment">
              <div className="h-56 relative overflow-hidden">
                <img 
                  src={IMAGES.mud} 
                  alt="Баткак менен дарылоо процедуралары" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                  id="feat-treatment-img"
                />
                <div className="absolute top-4 left-4 bg-teal-500 text-white px-3.5 py-1 rounded-full text-xs font-bold shadow-sm">
                  {lang === 'ky' ? 'Курортология' : 'Курортология'}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-teal-600 mb-3">
                    <HeartPulse className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">{lang === 'ky' ? 'Профессионалдуу дарылоо' : 'Профессиональное лечение'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    {lang === 'ky' ? 'Медициналык Реабилитация' : 'Медицинская Реабилитация'}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {lang === 'ky' ? 'Ысык-Көлдүн минералдык сульфид баткактары жана термалдык ванналар аркылуу муун, нерв жана дем алуу органдарын жогорку деңгээлде дарылоо.' : 'Уникальные сульфидные целебные грязи со дна озера и минеральные термальные ванны восстанавливают суставы, спину, лечат дыхание и нервы.'}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 font-medium">
                  {lang === 'ky' ? '✓ Процедуралар жолдомонун баасына кирет' : '✓ Процедуры включены в общую стоимость'}
                </div>
              </div>
            </div>

            {/* Food Spot */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col" id="feat-food">
              <div className="h-56 bg-gradient-to-br from-amber-50 to-orange-100 p-8 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="text-center relative z-10">
                  <div className="bg-orange-500 text-white p-4.5 rounded-full inline-flex items-center justify-center shadow-lg shadow-orange-500/20 mb-4">
                    <Utensils className="w-8 h-8" />
                  </div>
                  <h4 className="text-amber-800 font-bold text-base">{lang === 'ky' ? '3 Маал Даамдуу Диеталык Тамак' : '3-х Разовое Диетическое Питание'}</h4>
                  <p className="text-amber-700/80 text-xs mt-1.5 max-w-xs">{lang === 'ky' ? 'Атайын дарыгерлер сунуштаган экологиялык таза жана балансташтырылган меню.' : 'Полезное и вкусное сбалансированное меню, рекомендованное нашими врачами-диетологами.'}</p>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-orange-600 mb-3">
                    <Utensils className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">{lang === 'ky' ? 'Ден соолуктун негизи' : 'Основа здоровья'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    {lang === 'ky' ? 'Экологиялык Диеталык Меню' : 'Экологическое Здоровое Меню'}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {lang === 'ky' ? 'Санаторийдеги бардык коноктор өз пакеттеринин алкагында күнүгө 3 маал балансташтырылган жана витаминдүү тамактар менен камсыз болушат.' : 'В стоимость путевки на каждого гостя входит ежедневное трехразовое питание из свежих местных продуктов с учетом индивидуальных медицинских столов.'}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 font-medium">
                  {lang === 'ky' ? '✓ Эртең мененки, түшкү жана кечки тамак камтылган' : '✓ Завтрак, обед и ужин полностью включены'}
                </div>
              </div>
            </div>

            {/* Beach Spot */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col" id="feat-beach">
              <div className="h-56 relative overflow-hidden">
                <img 
                  src={IMAGES.beach} 
                  alt="Кереметтүү Иссык-Көл кумдуу пляжы" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                  id="feat-beach-img"
                />
                <div className="absolute top-4 left-4 bg-sky-500 text-white px-3.5 py-1 rounded-full text-xs font-bold shadow-sm">
                  {lang === 'ky' ? 'Көл жээги' : 'Берег озера'}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sky-600 mb-3">
                    <Waves className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">{lang === 'ky' ? 'Жайлуу кумдар жана суу' : 'Песчаный комфорт и вода'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    {lang === 'ky' ? 'Жеке Кумдуу Пляж жана Пирс' : 'Собственный Песчаный Пляж'}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {lang === 'ky' ? 'Санаторийдин аймагында узун кооз пирси (көпүрөсү) бар жеке, тосмолонгон жашыл таза кумдуу жээк орун алган. Көлгө секирүү жана кайык тебүү жеткиликтүү.' : 'Огромный ухоженный закрытый пляж с живописными тенистыми аллеями, длинным прогулочным пирсом, зонтиками и захватывающими дух видами.'}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 font-medium">
                  {lang === 'ky' ? '✓ Санаторийден пляжга чейин болгону 150 метр' : '✓ Расстояние до пляжа всего 150 метров'}
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* INTERACTIVE PRICE CALCULATOR & PACKAGE CHOOSER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 scroll-mt-24" id="calculator">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 grid grid-cols-1 lg:grid-cols-12">
            
            {/* Calculator Inputs Left */}
            <div className="p-8 lg:p-12 lg:col-span-7 border-r border-slate-205 border-slate-100">
              <div className="flex items-center gap-2 text-sky-600 mb-4">
                <Calculator className="w-5 h-5" />
                <span className="text-sm font-extrabold uppercase tracking-widest">{lang === 'ky' ? 'Баа эсептегич' : 'Калькулятор стоимости'}</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
                {lang === 'ky' ? 'Эс алууңуздун баасын жекече эсептеңиз' : 'Индивидуальный расчет путевки'}
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                {lang === 'ky' ? 'Бөлмөнүн түрүн, убакытты тандап, бааларды секундада көрүңүз!' : 'Выберите комфортные параметры, чтобы рассчитать окончательную цену со скидками.'}
              </p>

              {/* Form Controls */}
              <div className="space-y-6 mt-8">
                
                {/* 1. ROOM SELECTION CARD GRID */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    {lang === 'ky' ? '1. Бөлмөнүн Түрүн Тандаңыз' : '1. Выберите Класс Номера'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {ROOMS.map(room => (
                      <button
                        key={room.id}
                        id={`room-select-${room.id}`}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                          selectedRoomId === room.id 
                            ? 'border-sky-550 border-sky-600 bg-sky-50/50' 
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-sm text-slate-800">
                              {lang === 'ky' ? room.nameKy.replace(' (Standard)', '').replace(' (Improved)', '').replace(' (Deluxe Suite)', '') : room.nameRu.replace(' (Standard)', '').replace(' (Improved)', '').replace(' (Deluxe Suite)', '')}
                            </span>
                            {selectedRoomId === room.id && (
                              <div className="w-4 h-4 rounded-full bg-sky-600 flex items-center justify-center">
                                <span className="block w-2 h-2 rounded-full bg-white" />
                              </div>
                            )}
                          </div>
                          <p className="text-slate-400 text-[11px] line-clamp-2">
                            {lang === 'ky' ? room.descriptionKy : room.descriptionRu}
                          </p>
                        </div>
                        <div className="mt-4">
                          <p className="text-[10px] text-slate-400 uppercase font-semibold">{lang === 'ky' ? 'күнүнө баштап' : 'от в сутки'}</p>
                          <span className="text-base font-extrabold text-slate-800">
                            {room.basePriceLow} KGS
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. SEASON SELECTION */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {lang === 'ky' ? '2. Сезонду Тандаңыз' : '2. Сезон Отдыха'}
                    </label>
                    <div className="relative">
                      <select
                        id="season-select"
                        value={selectedSeasonId}
                        onChange={(e) => setSelectedSeasonId(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-bold focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                      >
                        {SEASONS.map(s => (
                          <option key={s.id} value={s.id}>
                            {lang === 'ky' ? s.nameKy : s.nameRu}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* 3. GUEST REGISTER */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {lang === 'ky' ? '3. Адамдардын Саны' : '3. Количество Человек'}
                    </label>
                    <div className="flex bg-slate-50 border-2 border-slate-200 rounded-xl overflow-hidden p-1.5 justify-between items-center h-11.5">
                      <button
                        id="guest-dec"
                        onClick={() => setGuests(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center font-bold text-slate-600 transition-colors shadow-sm"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-slate-800">
                        {guests} {lang === 'ky' ? 'киши' : 'чел.'}
                        {guests > 2 && <span className="text-teal-605 text-teal-600 text-[10px] ml-1">(-15% скидка)</span>}
                      </span>
                      <button
                        id="guest-inc"
                        onClick={() => setGuests(prev => Math.min(5, prev + 1))}
                        className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 flex items-center justify-center font-bold text-slate-600 transition-colors shadow-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4. DURATION CARDS AND SLIDER */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {lang === 'ky' ? '4. Эс алуу мөөнөтү (Күн)' : '4. Дней Отдыха'}
                    </label>
                    <span className="text-sm font-extrabold text-sky-600">
                      {duration} {lang === 'ky' ? 'күн' : 'дней'}
                    </span>
                  </div>
                  
                  <input
                    id="duration-slider"
                    type="range"
                    min="3"
                    max="21"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-550 accent-sky-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                    <span>3 {lang === 'ky' ? 'күн' : 'дн.'}</span>
                    <span>5 {lang === 'ky' ? 'күн' : 'дн.'}</span>
                    <span>7 {lang === 'ky' ? 'күн' : 'дн.'} (сунушталат)</span>
                    <span>10 {lang === 'ky' ? 'күн' : 'дн.'}</span>
                    <span>14 {lang === 'ky' ? 'күн' : 'дн.'}</span>
                    <span>21 {lang === 'ky' ? 'күн' : 'дн.'}</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Calculations Result Right Panel */}
            <div className="bg-slate-900 text-white p-8 lg:p-12 lg:col-span-5 flex flex-col justify-between" id="calculator-result">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-sky-450 text-sky-400 bg-sky-950/50 border border-sky-900/50 px-3.5 py-1.5 rounded-full inline-block mb-6">
                  {lang === 'ky' ? 'Сиздин Эсептөөңүз' : 'Ваш Расчёт Путевки'}
                </span>

                <div className="border-b border-white/10 pb-6 mb-6">
                  <span className="text-slate-400 text-xs font-semibold">{lang === 'ky' ? 'Тандалган бөлмө:' : 'Выбран номер:'}</span>
                  <h3 className="text-lg font-bold mt-1 text-white">
                    {lang === 'ky' ? activeRoom.nameKy : activeRoom.nameRu}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="bg-sky-450/10 text-sky-305 text-xs font-bold px-2.5 py-1 rounded-lg border border-sky-500/10 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-sky-400" />
                      {duration} {lang === 'ky' ? 'кун эс алуу' : 'дней отдыха'}
                    </span>
                    <span className="bg-teal-450/10 text-teal-305 text-xs font-bold px-2.5 py-1 rounded-lg border border-teal-500/10 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-teal-400" />
                      {guests} {lang === 'ky' ? 'киши турат' : 'человек(а)'}
                    </span>
                  </div>
                </div>

                {/* Key inclusions checklist in the cost */}
                <div className="space-y-3 mb-8">
                  <span className="text-xs uppercase font-extrabold text-slate-400 tracking-wider block mb-2">{lang === 'ky' ? 'БУЛ БААГА ЭМНЕЛЕР КИРЕТ:' : 'ОПЛАЧЕННЫЕ УСЛУГИ:'}</span>
                  {(lang === 'ky' ? activeRoom.featuresKy : activeRoom.featuresRu).map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-slate-300 text-xs">
                      <CheckCircle2 className="w-4.5 h-4.5 text-teal-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary */}
              <div className="pt-6 border-t border-white/10 mt-6">
                <div className="flex justify-between items-baseline mb-4">
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{lang === 'ky' ? 'Жалпы баасы:' : 'Общая стоимость:'}</span>
                  <div className="text-right">
                    <span className="text-3xl font-black text-white tracking-tight">
                      {totalPrice} KGS
                    </span>
                    <p className="text-[10px] text-slate-500 font-semibold">{lang === 'ky' ? 'Бардык салыктар жана процедуралар камтылган' : 'Все процедуры и 3-маал питание включены'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <a
                    href="https://wa.me/996555234567" 
                    target="_blank"
                    rel="noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold text-center py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    WhatsApp Брондоо
                  </a>
                  <a
                    href="#ai-ad"
                    onClick={() => {
                      // Apply generated price configs to generator
                      setCustomRequest(
                        lang === 'ky' 
                          ? `Мага ушул бааларды кошуп реклама жаз: ${totalPrice} сом, бөлмө: ${activeRoom.nameKy}, узактыгы: ${duration} күн` 
                          : `Напиши рекламу с учетом этих расчетов: ${totalPrice} сом, номер: ${activeRoom.nameRu}, длительность: ${duration} дней`
                      );
                    }}
                    className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold text-center py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                    id="calc-apply-ai"
                  >
                    <Sparkles className="w-4 h-4" />
                    {lang === 'ky' ? 'Жарнама Түзүү' : 'Сделать Рекламу'}
                  </a>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* MEDICAL PROCEDURES INTERACTIVE LIST */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24" id="medical-treatment-guide">
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-extrabold tracking-widest text-teal-605 text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full inline-block">
              {lang === 'ky' ? 'Дарылануу жана Ден соолук' : 'Лечение и Оздоровление'}
            </span>
            <h2 className="text-3xl font-extrabold text-slate-800 mt-3">
              {lang === 'ky' ? 'Курортологиялык Процедуралар Каталогу' : 'Каталог Курортных Процедур'}
            </h2>
            <p className="text-slate-500 mt-2 text-sm max-w-xl mx-auto">
              {lang === 'ky' ? 'Эмнелер кирет жана кандай пайда алып келет? Ар бир конокко дарыгер тарабынан тиркелет.' : 'Каждая процедура назначается терапевтом индивидуально по результатам консультации.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCEDURES.map(proc => (
              <div 
                key={proc.id} 
                className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-slate-200 shadow-sm flex flex-col justify-between"
                id={`proc-card-${proc.id}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2.5 py-1 rounded-md">
                      {lang === 'ky' ? proc.categoryKy : proc.categoryRu}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      proc.isIncluded 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {proc.isIncluded 
                        ? (lang === 'ky' ? 'Пакетте акысыз' : 'Входит в пакет') 
                        : (lang === 'ky' ? 'Акылуу кошумча' : 'Дополнительно')
                      }
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    {proc.id.includes('mud') ? (
                      <div className="p-2 bg-amber-50 text-amber-700 rounded-lg"><Bath className="w-5 h-5" /></div>
                    ) : proc.id.includes('mineral') ? (
                      <div className="p-2 bg-sky-50 text-sky-700 rounded-lg"><Droplet className="w-5 h-5" /></div>
                    ) : (
                      <div className="p-2 bg-teal-50 text-teal-700 rounded-lg"><HeartPulse className="w-5 h-5" /></div>
                    )}
                    <h3 className="font-extrabold text-sm text-slate-800 leading-tight">
                      {lang === 'ky' ? proc.nameKy : proc.nameRu}
                    </h3>
                  </div>

                  <p className="text-slate-500 text-xs leading-relaxed mb-4">
                    {lang === 'ky' ? proc.descriptionKy : proc.descriptionRu}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">{lang === 'ky' ? 'ДАРЫЛЫК ПАЙДАСЫ:' : 'ЛЕЧЕБНЫЙ ЭФФЕКТ:'}</span>
                  <p className="text-slate-700 text-xs font-semibold leading-relaxed">
                    {lang === 'ky' ? proc.benefitsKy : proc.benefitsRu}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI ADVERTISEMENT COPYWRITER GENERATOR */}
        <section className="bg-slate-900 text-slate-100 mt-24 py-16 scroll-mt-24" id="ai-ad">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="inline-flex items-center gap-1.5 bg-sky-450/25 bg-sky-500/10 text-sky-450 text-sky-300 border border-sky-450/40 px-3.5 py-1 rounded-full text-xs font-bold mb-4">
                <Sparkles className="w-3.5 h-3.5 text-sky-450" />
                AI-Powered Copywriter
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-3">
                {lang === 'ky' ? 'Кардарлар Үчүн Сатуучу Жарнама Даярдоочу' : 'Генератор Эффективных Объявлений AI'}
              </h2>
              <p className="text-slate-450 text-slate-400 text-sm leading-relaxed">
                {lang === 'ky' ? 'Клиенттердин сегментине жараша Иссык-Көлгө чакырган, WhatsApp же Instagram баракчасына ылайык сонун жарнама түзүңүз. Төмөндө өзүңүзгө ылайык параметрлерди гана белгилесеңиз жетиштүү!' : 'Создайте идеальный зазывающий текст с ценами, фишками и эмодзи под нужную вам аудиторию в один клик. Скопируйте и делитесь в соцсетях!'}
              </p>
            </div>

            {/* Main AI Dashboard layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Form Config panel - col span 5 */}
              <div className="lg:col-span-5 bg-slate-950/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl" id="ad-config-panel">
                <h3 className="text-base font-extrabold text-white mb-6 border-b border-slate-850 border-slate-805/50 pb-3 flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-sky-500" />
                  {lang === 'ky' ? 'Жарнаманын түзүлүшү' : 'Настройки объявления'}
                </h3>

                <div className="space-y-6">
                  {/* Presets shortcut */}
                  <div className="flex flex-wrap gap-2 mb-2 p-3 bg-slate-900 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 w-full mb-1">{lang === 'ky' ? 'Тез даяр топтомдор (Прессеттер):' : 'Быстрые шаблоны:'}</span>
                    <button 
                      onClick={() => setupAISuggestionPreset('health')}
                      className="bg-teal-900/30 text-teal-300 border border-teal-800/50 hover:bg-teal-900/55 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                    >
                      🏥 {lang === 'ky' ? 'Дарылануу' : 'Оздоровление'}
                    </button>
                    <button 
                      onClick={() => setupAISuggestionPreset('family')}
                      className="bg-sky-900/30 text-sky-300 border border-sky-800/50 hover:bg-sky-900/55 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                    >
                      👪 {lang === 'ky' ? 'Үй-бүлө' : 'Семья'}
                    </button>
                    <button 
                      onClick={() => setupAISuggestionPreset('youth')}
                      className="bg-amber-900/30 text-amber-300 border border-amber-800/50 hover:bg-amber-900/55 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
                    >
                      🏄 {lang === 'ky' ? 'Активдүү жаштар' : 'Активный отдых'}
                    </button>
                  </div>

                  {/* Audience Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {lang === 'ky' ? 'Максаттуу Аудитория' : 'Целевая Аудитория'}
                    </label>
                    <input 
                      id="audience-input"
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      placeholder={lang === 'ky' ? 'Мисалы: Пенсионерлер же жаңы үйлөнгөндөр' : 'Например: Пенсионеры или молодожены'}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>

                  {/* Highlights Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {lang === 'ky' ? 'Жарнамада Эмне Баса Белгиленет?' : 'Что сделать главным козырем в тексте?'}
                    </label>
                    <input 
                      id="benefit-input"
                      type="text"
                      value={benefitFocus}
                      onChange={(e) => setBenefitFocus(e.target.value)}
                      placeholder={lang === 'ky' ? 'Мисалы: Чопо баткак, таза пляж, даамдуу тамак' : 'Например: Целебная грязь, теплое озеро, спецскидка'}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 font-medium"
                    />
                  </div>

                  {/* Language & Tone in row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        {lang === 'ky' ? 'Тон (Мунозү)' : 'Тон Текста'}
                      </label>
                      <select 
                        id="tone-select"
                        value={adTone}
                        onChange={(e) => setAdTone(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-bold"
                      >
                        <option value={lang === 'ky' ? 'Кызыктуу жана эмоциялуу' : 'Креативный и эмоциональный'}>{lang === 'ky' ? 'Шайыр / Креативдүү' : 'Креативный'}</option>
                        <option value={lang === 'ky' ? 'Ишенимдүү жана расмий' : 'Убедительный и официальный'}>{lang === 'ky' ? 'Ишенимдүү / Расмий' : 'Официальный'}</option>
                        <option value={lang === 'ky' ? 'Кыска жана маалыматтуу' : 'Краткий и информативный'}>{lang === 'ky' ? 'Кыска жана так' : 'Краткий'}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                        {lang === 'ky' ? 'Калькулятор Баасы Кошулсунбу?' : 'Ориентир цены'}
                      </label>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs font-bold transition-all">
                        🪙 {totalPrice} KGS ({duration} {lang === 'ky' ? 'күн' : 'дн.'})
                      </div>
                    </div>
                  </div>

                  {/* Custom specific note request */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {lang === 'ky' ? 'Кошумча Маалымат (Каалоолор)' : 'Пожелания терапевта или детали'}
                    </label>
                    <textarea 
                      id="custom-request-input"
                      rows={2}
                      value={customRequest}
                      onChange={(e) => setCustomRequest(e.target.value)}
                      placeholder={lang === 'ky' ? 'Мисалы: "30-июнга чейин 10% арзандатуу бар деп жаз" же "Байланыш телефонду кошкону унутпа"' : 'Например: "Напиши, что при бронировании до 30 июня скидка 10%" или укажите личные контакты'}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 font-medium resize-none"
                    />
                  </div>

                  <button
                    id="generate-ad-btn"
                    onClick={handleGenerateAd}
                    disabled={isGenerating}
                    className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-800 disabled:cursor-not-allowed text-white font-extrabold text-sm py-4 rounded-xl transition-all shadow-lg shadow-sky-500/10 flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {lang === 'ky' ? 'AI Текст Даярдап Жатат...' : 'ИИ подбирает фразы...'}
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4.5 h-4.5 text-yellow-300" />
                        {lang === 'ky' ? 'Кереметтүү Жарнама Түзүү' : 'Сгенерировать Текст'}
                      </>
                    )}
                  </button>

                </div>
              </div>

              {/* Response output preview panel - col span 7 */}
              <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between" id="ad-output-panel">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {lang === 'ky' ? 'Даяр рекламанын тексти' : 'Готовый рекламный креатив'}
                      </span>
                    </div>

                    {generatedAd && (
                      <div className="flex items-center gap-2">
                        <button
                          id="copy-ad-btn"
                          onClick={handleCopyText}
                          className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all transition-colors flex items-center gap-1 text-[11px] font-bold"
                          title="Текстти көчүрүү"
                        >
                          {copied ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" />
                              <span className="text-emerald-400">{lang === 'ky' ? 'Көчүрүлдү!' : 'Скопировано!'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>{lang === 'ky' ? 'Көчүрүү' : 'Копировать'}</span>
                            </>
                          )}
                        </button>

                        <button
                          id="share-whatsapp-btn"
                          onClick={handleShareWhatsApp}
                          className="p-2 hover:bg-emerald-950 rounded-lg text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 text-[11px] font-bold"
                          title="WhatsApp аркылуу бөлүшүү"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actual Text Block output */}
                  <div className="min-h-[290px] flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      {generatedAd ? (
                        <motion.div
                          key="output-ad"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="whitespace-pre-line text-xs sm:text-sm text-slate-200 leading-relaxed font-sans bg-slate-900/50 p-4 rounded-2xl border border-slate-850 max-h-[380px] overflow-y-auto"
                          id="generated-ad-text"
                        >
                          {generatedAd}
                        </motion.div>
                      ) : isGenerating ? (
                        <motion.div
                          key="loader-ad"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center py-12 flex flex-col items-center justify-center gap-4"
                        >
                          <div className="relative w-14 h-14">
                            <div className="absolute inset-0 rounded-full border-4 border-sky-500/10 border-t-sky-500 animate-spin" />
                            <Sparkles className="w-6 h-6 text-yellow-300 absolute inset-0 m-auto animate-pulse" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-200">{lang === 'ky' ? 'Искусственный Интеллект идеяларды бириктирүүдө...' : 'Искусственный интеллект творит волшебство...'}</p>
                            <p className="text-xs text-slate-500">{lang === 'ky' ? 'Жарнаманын түзүлүшү заманбап маркетингдик формулаларга дал келет' : 'Оптимизируем по формулам внимания (AIDA) и вовлеченности'}</p>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="placeholder-ad"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center py-16 text-slate-500 px-4"
                        >
                          <Sparkles className="w-12 h-12 text-slate-700 mx-auto mb-4 animate-bounce" />
                          <p className="text-sm font-bold text-slate-300">{lang === 'ky' ? 'Текст даяр эмес' : 'Текст объявления не сгенерирован'}</p>
                          <p className="text-xs text-slate-600 mt-2 max-w-sm mx-auto">
                            {lang === 'ky' ? 'Аудиторияны, сезонду жана каалоолорду сол жакка белгилеп, "Кереметтүү Жарнама Түзүү" баскычын басыңыз!' : 'Заполните параметры аудитории слева и нажмите на кнопку генерации для получения готового яркого объявления!'}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Foot indicators */}
                <div className="pt-4 border-t border-slate-900 mt-6 text-[11px] text-slate-500 flex justify-between">
                  <span>© Gemini copywriter engine v3.5-flash</span>
                  <span>{lang === 'ky' ? 'Ысык-Көлдүн мыкты жарнамасы' : 'Лучшая реклама Вашего отдыха'}</span>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS (FAQ) */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-24" id="faq">
          <div className="text-center mb-12">
            <div className="bg-sky-50 text-sky-700 p-3 rounded-full inline-flex items-center justify-center mb-4 border border-sky-100">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-800">
              {lang === 'ky' ? 'Көп Берилүүчү Суроолор' : 'Часто Задаваемые Вопросы'}
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              {lang === 'ky' ? 'Санаторий жөнүндө кардарларды кызыктырган негизги суроолор жана туура, так жооптор.' : 'Справочная информация о прибытии, заселении, лечении и пребывании с детьми.'}
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isExpanded = expandedFaqIndex === index;
              return (
                <div 
                  key={index}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden transition-all"
                  id={`faq-item-${index}`}
                >
                  <button
                    onClick={() => setExpandedFaqIndex(isExpanded ? null : index)}
                    className="w-full text-left px-6 py-5 flex justify-between items-center bg-white hover:bg-slate-50/50 transition-colors"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-slate-800 pr-4">
                      {lang === 'ky' ? faq.questionKy : faq.questionRu}
                    </span>
                    <span className="p-1 px-1.5 rounded-lg bg-slate-100 text-slate-500 shrink-0">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden bg-slate-50 border-t border-slate-100"
                      >
                        <div className="px-6 py-5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                          {lang === 'ky' ? faq.answerKy : faq.answerRu}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* REAL-TIME CONTACT INFORMATION CARD & MAP ACCENT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24" id="contacts">
          <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 grid grid-cols-1 lg:grid-cols-2">
            
            {/* Information panel */}
            <div className="p-8 sm:p-12 flex flex-col justify-between text-white">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-sky-400 bg-sky-950/60 border border-sky-900/60 px-3.5 py-1.5 rounded-full inline-block mb-6">
                  {lang === 'ky' ? 'Суроолоруңуз Барбы? Байланышыңыз!' : 'Остались Вопросы? Свяжитесь с нами!'}
                </span>
                
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {lang === 'ky' ? 'Түз кайрылып, жеңилдик алыңыз' : 'Забронируйте отдых со скидкой'}
                </h2>
                <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                  {lang === 'ky' ? 'Биздин квалификациялуу менеджерлер сизге туура процедураларды тандоого, бөлмө резервдөөгө жана ыңгайлуу убакытты табууга кубаныч менен жардам беришет.' : 'Менеджеры подберут оптимальные лечебные процедуры по вашему диагнозу и забронируют лучшие комфортные номера.'}
                </p>

                <div className="space-y-6 mt-10">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-sky-950 text-sky-400 border border-sky-900/50 mt-1"><MapPin className="w-5 h-5" /></div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">{lang === 'ky' ? 'Дарегибиз' : 'Наш Адрес'}</span>
                      <p className="font-bold text-sm text-white mt-1">Кыргызстан, Ысык-Көл облусу, Чолпон-Ата шаары, Голубой Ислам кочөсү</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-teal-950 text-teal-400 border border-teal-900/50 mt-1"><Phone className="w-5 h-5" /></div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">{lang === 'ky' ? 'Байланыш телефондору' : 'Телефоны Отдела Бронирования'}</span>
                      <p className="font-bold text-sm text-white mt-1">+996 (555) 23-45-67, +996 (707) 89-10-11</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-amber-950 text-amber-400 border border-amber-900/50 mt-1"><Clock className="w-5 h-5" /></div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">{lang === 'ky' ? 'Иштөө тартиби' : 'Режим работы администрации'}</span>
                      <p className="font-bold text-sm text-white mt-1">Иш күндөрү: Күнү-түнү 24/7 (кабыл алуу бөлмөсү) / Дарылоо: 08:30 - 17:00</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-6 border-t border-slate-800 flex flex-wrap gap-4">
                <a
                  href="https://wa.me/996555234567" 
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl text-xs transition-colors shadow-lg shadow-emerald-600/10 flex items-center gap-2"
                >
                  <MessageSquare className="w-4.5 h-4.5" />
                  WhatsApp Чатка жазуу
                </a>
                <a
                  href="tel:+996555234567" 
                  className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-6 py-3 rounded-xl text-xs border border-slate-700 transition-colors flex items-center gap-2"
                >
                  <Phone className="w-4.5 h-4.5" />
                  {lang === 'ky' ? 'Түз чалуу' : 'Позвонить'}
                </a>
              </div>

            </div>

            {/* Simulated interactive check in conditions & map background area */}
            <div className="relative bg-slate-950 flex flex-col justify-center p-8 sm:p-12">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
              
              <div className="relative z-10 bg-slate-900/80 border border-slate-850 p-6 sm:p-8 rounded-3xl backdrop-blur-md">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-400" />
                  {lang === 'ky' ? 'Уюштуруу Эрежелери' : 'Правила размещения и заезда'}
                </h3>
                
                <div className="space-y-4">
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400">{lang === 'ky' ? 'КИРҮҮ ЖАНА ЧЫГУУ' : 'ЧЕК-ИН И ЧЕК-АУТ'}</span>
                    <p className="text-slate-300 text-xs font-semibold mt-1">
                      {lang === 'ky' ? 'Кирүү убактысы: саат 12:00 баштап. Чыгуу: саат 10:00 чейин каралган.' : 'Заселение начинается с 12:00. Выезд необходимо осуществить до 10:00.'}
                    </p>
                  </div>

                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-400">{lang === 'ky' ? 'ЗЫЯНСЫЗ КАРТАЛАР' : 'САНАТОРНАЯ КАРТА'}</span>
                    <p className="text-slate-300 text-xs font-semibold mt-1">
                      {lang === 'ky' ? 'Эгерде сиз дарылануу алсаңыз, курорттук багыттама карта тиркелиши кажет. Санаторийден да 600 сомго ачса болот.' : 'Для лечебных процедур желательно иметь санаторную карту. Либо оформить врачом на месте.'}
                    </p>
                  </div>

                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">{lang === 'ky' ? 'ЖЕТКИРҮҮ КЫЗМАТЫ' : 'УСЛУГИ ТРАНСФЕРА'}</span>
                    <p className="text-slate-300 text-xs font-semibold mt-1">
                      {lang === 'ky' ? 'Чолпон-Ата автобекетинен же Бишкек Манас аэропортунан тосуп алуу кызматы заказ кылынат.' : 'По запросу организуем комфортный трансфер с вокзала Чолпон-Аты или из аэропорта Манас (Бишкек).'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-955 bg-slate-950 text-slate-500 py-12 border-t border-slate-900" id="global-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-6">
          <div>
            <span className="font-extrabold text-sm text-slate-400 block">Санаторий «Голубой Иссык-Куль»</span>
            <p className="text-xs text-slate-600 mt-1">
              {lang === 'ky' 
                ? 'Кыргыз Республикасынын атактуу климатологиялык жана дарылоочу борбору' 
                : 'Популярный курортный комплекс на озере Иссык-Куль, Чолпон-Ата'
              }
            </p>
          </div>
          <div className="text-xs text-slate-600 text-center sm:text-right">
            <span>© {new Date().getFullYear()} Санаторий «Голубой Иссык-Куль». Бардык укуктар корголгон.</span>
            <p className="text-[10px] text-slate-700 mt-1">Powered by AI Studio & Gemini Copywriter engine</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
