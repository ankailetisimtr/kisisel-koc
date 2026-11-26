import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, Droplets, Dumbbell, Utensils, Bot, Settings, 
  CheckCircle2, Circle, RefreshCw, Coffee, AlertTriangle, 
  ShieldCheck, TrendingDown, Bell, Database, Key, Copy, 
  Check, Send, Video, Flame, BarChart3, ClipboardCheck,
  Calendar, ChevronLeft, ChevronRight, RotateCcw, Scale,
  Layers, Share2, ShieldAlert, Plus, Bike, Footprints,
  ChevronDown, ChevronUp, FileText, TrendingUp, History,
  Smartphone, Download, Upload, Sparkles
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const PHASES = {
  1: {
    id: 1,
    name: 'Faz 1: Adaptasyon & Doku Onarımı',
    weeks: 'Hafta 1–4',
    kcalNum: 2250,
    proteinNum: 165,
    kcal: '2.250 kcal',
    protein: '165g',
    desc: 'Eklem koruma, izometrik güçlenme ve temel metabolik hızlanma.'
  },
  2: {
    id: 2,
    name: 'Faz 2: Kas İnşası & Kondisyon Artışı',
    weeks: 'Hafta 5–8',
    kcalNum: 2150,
    proteinNum: 170,
    kcal: '2.150 kcal',
    protein: '170g',
    desc: 'Set hacmi artışı, kontrollü ağırlık progresyonu ve yağ yakımı.'
  },
  3: {
    id: 3,
    name: 'Faz 3: Atletik Form & Definisyon',
    weeks: 'Hafta 9–12',
    kcalNum: 2050,
    proteinNum: 175,
    kcal: '2.050 kcal',
    protein: '175g',
    desc: 'Maksimum yağ yakımı, yüksek kas dayanıklılığı ve tam eklem stabilitesi.'
  }
};

const PHYSIO_EXERCISES = [
  {
    id: 'physio_1',
    name: 'Kuadriseps İzometrik Sıkıştırma (Havlulu)',
    target: 'Sol Diz (Menisküs)',
    riskArea: null,
    setCountByPhase: { 1: 3, 2: 3, 3: 4 },
    setsByPhase: { 1: '3 Set x 12 Tekrar (6 sn tut)', 2: '3 Set x 15 Tekrar (8 sn tut)', 3: '4 Set x 15 Tekrar (8 sn tut)' },
    timerSec: 6,
    restSec: 30,
    note: 'Diz altındaki rulo havluyu aşağı bastır, üst bacak kasını sık ve sabit tut.',
    videoId: '85Aj0TruKcE'
  },
  {
    id: 'physio_2',
    name: 'Düz Bacak Kaldırma (Straight Leg Raise)',
    target: 'Sol Diz & Kalça Fleksör',
    riskArea: 'knee',
    safeAlt: 'Kasık veya diz ağrısı yüksekse bu hareketi pas geçip sadece havlulu sıkıştırma yap.',
    setCountByPhase: { 1: 3, 2: 3, 3: 4 },
    setsByPhase: { 1: '3 Set x 15 Tekrar', 2: '3 Set x 18 Tekrar', 3: '4 Set x 15 Tekrar (Hafif bilek ağırlığı)' },
    timerSec: 5,
    restSec: 30,
    note: 'Sol dizini hiç bükmeden, parmak ucunu kendine çekerek 30-40 cm kaldır.',
    videoId: 'z681N2cb5KU'
  },
  {
    id: 'physio_3',
    name: 'Düz Zeminde İzometrik Calf Raise',
    target: 'Sağ & Sol Aşil (Haglund)',
    riskArea: 'achilles',
    safeAlt: 'Aşil ağrısı 5+ ise tek ayak yerine iki ayakla çok hafif yükselerek 15 sn tut.',
    setCountByPhase: { 1: 3, 2: 4, 3: 4 },
    setsByPhase: { 1: '3 Set x 25 Saniye Sabit', 2: '4 Set x 30 Saniye Sabit', 3: '4 Set x 40 Saniye Sabit' },
    timerSec: 25,
    restSec: 45,
    note: 'MUTLAKA düz zeminde yap. Çok aşırı yükselmeden orta seviyede bekle.',
    videoId: 'isVPZTr5iXk'
  },
  {
    id: 'physio_4',
    name: 'El Bileği Fleksiyon & Ekstansiyon',
    target: 'Sağ El Bileği',
    riskArea: 'wrist',
    safeAlt: 'Bilek ağrısı 5+ ise ağırlıksız sadece açık-kapa parmak ve bilek mobilizasyonu yap.',
    setCountByPhase: { 1: 2, 2: 3, 3: 3 },
    setsByPhase: { 1: '2 Set x 15 Tekrar (1-2 kg)', 2: '3 Set x 15 Tekrar (2 kg)', 3: '3 Set x 18 Tekrar (2-3 kg)' },
    timerSec: 30,
    restSec: 30,
    note: 'Çok hafif ağırlıkla ön kolu destekleyerek yavaşça bük.',
    videoId: 'M8TpHw5aYgA'
  }
];

const WORKOUT_DAYS = {
  Pazartesi: {
    title: 'Üst Vücut A (İtiş & Çekiş)',
    focus: 'Göğüs, Sırt & Metabolizma',
    exercises: [
      { id: 'mon_1', name: 'Push-up Bar ile Şınav', riskArea: 'wrist', safeAlt: 'Bilek ağrısı varsa şınav yerine Dumbbell Floor Press set sayısını +1 artır.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x Maks', 2: '4 Set x Maks', 3: '4 Set x 15-20' }, timerSec: 45, restSec: 60, note: 'Bilekler tamamen düz. Zorlanırsan dizler yerde.', videoId: 'ik8q1YBkzCw' },
      { id: 'mon_2', name: 'Dumbbell Floor Press', riskArea: 'wrist', safeAlt: 'Bilek bandajını sıkı sar ve avuç içleri birbirine bakacak (neutral) şekilde tut.', setCountByPhase: { 1: 4, 2: 4, 3: 5 }, setsByPhase: { 1: '4 Set x 10-12', 2: '4 Set x 12-15', 3: '5 Set x 12' }, timerSec: 60, restSec: 60, note: 'Dirsekler yere değdiği an dur ve yukarı it.', videoId: 'Fk1lGJse0ho' },
      { id: 'mon_3', name: 'One-Arm Dumbbell Row', riskArea: null, setCountByPhase: { 1: 4, 2: 4, 3: 4 }, setsByPhase: { 1: '4 Set x 10-12', 2: '4 Set x 12-15', 3: '4 Set x 15' }, timerSec: 60, restSec: 60, note: 'Dirseği geriye, kalçaya doğru çek.', videoId: 'K1SPOiwe6FU' },
      { id: 'mon_4', name: 'Dumbbell Pullover', riskArea: null, setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 12', 2: '4 Set x 12', 3: '4 Set x 15' }, timerSec: 45, restSec: 60, note: 'Ağırlığı yüz hizasına kadar çekip gerilimi koru.', videoId: 'Datv2L6t3-4' }
    ]
  },
  Salı: {
    title: 'Alt Vücut (45° Diz Dostu) & Core',
    focus: 'Bacak, Kalça & Karın',
    exercises: [
      { id: 'tue_1', name: 'Wall Sit (Maksimum 45° Açı)', riskArea: 'knee', safeAlt: 'Diz veya kasık ağrısı 5+ ise Wall Sit iptal; sadece yatarak Glute Bridge yap.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 35 Sn', 2: '4 Set x 45 Sn', 3: '4 Set x 60 Sn' }, timerSec: 35, restSec: 60, note: 'UYARI: Videodaki gibi 90° inme! En fazla 45° yarı yolda bekle.', videoId: 'gn1GW7dBoog' },
      { id: 'tue_2', name: 'Glute Bridge (Geniş Açılı)', riskArea: null, setCountByPhase: { 1: 4, 2: 4, 3: 4 }, setsByPhase: { 1: '4 Set x 15', 2: '4 Set x 18 (Ağırlıklı)', 3: '4 Set x 20 (Ağırlıklı)' }, timerSec: 45, restSec: 60, note: 'Ayakları biraz önde konumlandır, diz açısı 45° civarı kalsın.', videoId: '2mX8PZZORVw' },
      { id: 'tue_3', name: 'Romanian Deadlift (RDL)', riskArea: 'knee', safeAlt: 'Diz/arka bacak hassasiyeti varsa ağırlıksız kalça menteşesi (Hip Hinge) yap.', setCountByPhase: { 1: 4, 2: 4, 3: 5 }, setsByPhase: { 1: '4 Set x 12', 2: '4 Set x 15', 3: '5 Set x 12-15' }, timerSec: 60, restSec: 60, note: 'Dizler hafif kırık sabit, hareket kalçayı geriye iterek yapılır.', videoId: 'TYzHvpqEs6s' },
      { id: 'tue_4', name: 'Dead Bug (Bel & Kasık Koruyucu)', riskArea: 'knee', safeAlt: 'Kasık veya ön bacak zorlanması varsa bacakları indirmeden sadece Forearm Plank yap.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 16', 2: '4 Set x 20', 3: '4 Set x 24' }, timerSec: 45, restSec: 45, note: 'Bel boşluğunu yere tam bastır.', videoId: 'Z4MiU1phK68' },
      { id: 'tue_5', name: 'Forearm Plank', riskArea: null, setCountByPhase: { 1: 3, 2: 3, 3: 4 }, setsByPhase: { 1: '3 Set x 35 Sn', 2: '3 Set x 50 Sn', 3: '4 Set x 60 Sn' }, timerSec: 35, restSec: 45, note: 'Dirsekler üzerinde, bileklere sıfır yük.', videoId: 'UQ78pw0WNZI' }
    ]
  },
  Çarşamba: {
    title: 'Doğada Bisiklet Sürüşü + Fizik Tedavi',
    focus: 'Düşük Darbeli Kardiyo & Yağ Yakımı',
    exercises: [
      { id: 'wed_1', name: 'Düz/Hafif Eğimli Rota Bisiklet', riskArea: 'achilles', safeAlt: 'Aşil veya diz ağrısı 5+ ise bisikleti iptal edip sadece üst vücut esneme ve fizik tedavi yap.', setCountByPhase: { 1: 1, 2: 1, 3: 1 }, setsByPhase: { 1: '35-45 Dk (Hafif Vites)', 2: '45-55 Dk (Orta Tempo)', 3: '60 Dk (Dayanıklılık)' }, timerSec: 60, restSec: 60, note: 'Sele yüksek olmalı (üstte diz max 45° bükülmeli). Pedala ayağın orta kısmıyla bas.', videoId: '' }
    ]
  },
  Perşembe: {
    title: 'Üst Vücut B (Omuz & Kol)',
    focus: 'Atletik V Formu & Kol',
    exercises: [
      { id: 'thu_1', name: 'Seated Shoulder Press (Neutral Grip)', riskArea: 'wrist', safeAlt: 'Bilek ağrısı varsa oturarak ağırlıksız veya çok hafif Lateral Raise ile değiştir.', setCountByPhase: { 1: 4, 2: 4, 3: 5 }, setsByPhase: { 1: '4 Set x 10-12', 2: '4 Set x 12-15', 3: '5 Set x 12' }, timerSec: 60, restSec: 60, note: 'Bilek bandajını tak. Avuç içleri birbirine baksın.', videoId: '1WOecdL8nrI' },
      { id: 'thu_2', name: 'Dumbbell Lateral Raise', riskArea: null, setCountByPhase: { 1: 4, 2: 4, 3: 5 }, setsByPhase: { 1: '4 Set x 12-15', 2: '4 Set x 15-18', 3: '5 Set x 15' }, timerSec: 45, restSec: 60, note: 'Gövde çok hafif öne eğik, dirsekler bilekten hafif yukarıda.', videoId: 'dybxZJaWxCY' },
      { id: 'thu_3', name: 'Dumbbell Hammer Curl', riskArea: 'wrist', safeAlt: 'Bilekte sızlama olursa ağırlığı düşür ve yavaş tempoda yap.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 12', 2: '4 Set x 12', 3: '4 Set x 15' }, timerSec: 45, restSec: 45, note: 'Avuç içleri karşılıklı, sağ bileği zorlamaz.', videoId: 'OPhgvwKBOwI' },
      { id: 'thu_4', name: 'Lying Dumbbell Triceps Extension', riskArea: 'wrist', safeAlt: 'Bileği nötr (çekiç tutuşu) konumda sabit tut.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 12', 2: '4 Set x 12', 3: '4 Set x 15' }, timerSec: 45, restSec: 45, note: 'Üst kolu hafif geriye açılı tut.', videoId: 'Mq9eoGIiCSU' }
    ]
  },
  Cuma: {
    title: 'Alt Vücut & Core + Bant Yürüyüşü',
    focus: 'Bacak Dayanıklılığı & Yağ Yakımı',
    exercises: [
      { id: 'fri_1', name: 'Wall Sit (Maksimum 45° Açı)', riskArea: 'knee', safeAlt: 'Diz/kasık ağrısı 5+ ise iptal et.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 35 Sn', 2: '4 Set x 45 Sn', 3: '4 Set x 60 Sn' }, timerSec: 35, restSec: 60, note: 'En fazla 45 derece açıda sabit bekle.', videoId: 'gn1GW7dBoog' },
      { id: 'fri_2', name: 'Glute Bridge + RDL Süper Set', riskArea: 'knee', safeAlt: 'Ağrı varsa sadece Glute Bridge yap.', setCountByPhase: { 1: 3, 2: 4, 3: 4 }, setsByPhase: { 1: '3 Set x 12+12', 2: '4 Set x 15+12', 3: '4 Set x 15+15' }, timerSec: 60, restSec: 60, note: 'Diz eklemine yük bindirmeden arka zinciri çalıştır.', videoId: '2mX8PZZORVw' },
      { id: 'fri_3', name: 'Yürüyüş Bandı (%0-1 Eğim)', riskArea: 'achilles', safeAlt: 'Aşil veya kasık ağrısı 5+ ise yürüyüşü bugün pas geç.', setCountByPhase: { 1: 1, 2: 1, 3: 1 }, setsByPhase: { 1: '25 Dk (5.2 km/s)', 2: '35 Dk (5.5 km/s)', 3: '40 Dk (5.8 km/s)' }, timerSec: 60, restSec: 60, note: 'Koşmak ve yüksek eğim Aşil için yasak. Tempolu düz yürüyüş.', videoId: '' }
    ]
  },
  Cumartesi: {
    title: 'Doğada Tempolu Yürüyüş veya Bisiklet',
    focus: 'Açık Hava Yağ Yakımı',
    exercises: [
      { id: 'sat_1', name: 'Toprak Zemin Yürüyüş / Bisiklet', riskArea: 'achilles', safeAlt: 'Aşil veya diz hassasiyeti varsa süreyi 20 dk düz yürüyüşle sınırla.', setCountByPhase: { 1: 1, 2: 1, 3: 1 }, setsByPhase: { 1: '45-60 Dakika', 2: '60-70 Dakika', 3: '75 Dakika' }, timerSec: 60, restSec: 60, note: 'Dik yokuşlardan kaçın. Ayakkabı içinde topuk yükseltici ped kullan.', videoId: '' }
    ]
  },
  Pazar: {
    title: 'Tam Dinlenme & Doku Onarımı',
    focus: 'Sadece 15 Dk Günlük Fizik Tedavi',
    exercises: []
  }
};

const MEAL_PLAN = [
  {
    id: 'meal_1',
    time: '09:00',
    kcal: 650,
    protein: 42,
    title: 'Kahvaltı (~650 kcal | 42g Protein)',
    desc: '4 tam yumurta, 60g beyaz/lor peynir, 2 ince dilim tam buğday ekmek, 8 zeytin, bol yeşillik.',
    alternatives: [
      'Alternatif 1 (Pratik): 5 yk yulaf ezmesi + 200 ml yarım yağlı süt + 1 ölçek (30g) whey protein + 3 tam haşlanmış yumurta.',
      'Alternatif 2 (Dışarıda): 3 yumurtalı sade/peynirli omlet + 1 dilim tam buğday ekmeği + yarım avokado + bol söğüş.'
    ]
  },
  {
    id: 'meal_2',
    time: '13:30',
    kcal: 700,
    protein: 55,
    title: 'Öğle Yemeği (~700 kcal | 55g Protein)',
    desc: '200g pişmiş tavuk/hindi/et, 8-10 yk bulgur/basmati, 1 kase yoğurt, zeytinyağlı salata.',
    alternatives: [
      'Alternatif 1 (Evde Hızlı): 2 kutu (160g süzme) light ton balığı + 1 kase haşlanmış yeşil mercimek/nohutlu salata + 1 kase ayran.',
      'Alternatif 2 (Dışarıda): 1.5 porsiyon ızgara tavuk şiş veya köfte + 4 yk bulgur pilavı + 1 kase cacık (Lavaş/ekmek yok).'
    ]
  },
  {
    id: 'meal_3',
    time: '17:30',
    kcal: 200,
    protein: 10,
    title: 'Antrenman Öncesi (~200 kcal | 10g Protein)',
    desc: '1 orta boy muz + 10 çiğ badem + 1 fincan sade filtre/Türk kahvesi.',
    alternatives: [
      'Alternatif 1: 1 küçük elma + 150g süzme yoğurt veya kefir + tarçın.',
      'Alternatif 2: 2 adet hurma + 3 tam ceviz içi + sade Türk kahvesi.'
    ]
  },
  {
    id: 'meal_4',
    time: '20:00',
    kcal: 650,
    protein: 58,
    title: 'Akşam Yemeği (~650 kcal | 58g Protein)',
    desc: '220-250g balık/tavuk/köfte, 1 tabak zeytinyağlı sebze, bol salata. (Ekmek ve pilav YOK).',
    alternatives: [
      'Alternatif 1 (Deniz Ürünü): 250g ızgara/fırın somon veya levrek + buharda brokoli/kabak + roka salatası.',
      'Alternatif 2 (Hafif Akşam): 200g ızgara hindi göğüs + mantar sote + 1 kase yoğurtlu semizotu (Karbonhidrat sıfır).'
    ]
  },
  {
    id: 'meal_5',
    time: '22:00',
    kcal: 50,
    protein: 0,
    title: 'Gece Onarım Desteği',
    desc: 'Magnezyum (Sitrat/Glisinat) + 1 fincan papatya/yeşil çay.',
    alternatives: [
      'Alternatif: Çok açlık hissedilirse 100g yağsız lor peyniri veya 1 fincan melisa çayı.'
    ]
  }
];

const DAYS_LIST = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const DEFAULT_SURVEY = {
  workoutStatus: '',
  setsCompleted: '',
  nutritionCompliance: '',
  energyScore: 3,
  dailyNote: '',
  savedAt: null
};

const buildDailySnapshot = (st, dateStr) => {
  const completedKeys = Object.keys(st.completedItems || {}).filter((k) => st.completedItems[k]);
  const physioCount = completedKeys.filter((k) => k.startsWith('physio_')).length;
  const workoutCount = completedKeys.filter((k) => !k.startsWith('physio_') && !k.startsWith('meal_')).length;
  const mealCount = completedKeys.filter((k) => k.startsWith('meal_')).length;
  const dayCardio = (st.cardioLogs || []).filter((c) => c.date === dateStr);
  const cardioMinutes = dayCardio.reduce((acc, c) => acc + (Number(c.duration) || 0), 0);

  return {
    date: dateStr,
    dayName: DAYS_LIST[new Date(dateStr + 'T12:00:00').getDay()],
    waterMl: st.waterMl || 0,
    waterTargetMl: st.waterTargetMl || 3000,
    coffeeCount: st.coffeeCount || 0,
    pain: st.pain || { knee: 2, achilles: 3, wrist: 1 },
    completedIds: completedKeys,
    physioCount,
    workoutCount,
    mealCount,
    cardioMinutes,
    survey: st.dailySurvey || DEFAULT_SURVEY
  };
};

export default function App() {
  const todayName = DAYS_LIST[new Date().getDay()];
  const todayDateStr = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDay, setSelectedDay] = useState(todayName);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedSyncCode, setCopiedSyncCode] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [importCodeInput, setImportCodeInput] = useState('');
  const [cloudStatus, setCloudStatus] = useState('offline');
  const [cloudErrorMsg, setCloudErrorMsg] = useState('');
  const [surveySavedToast, setSurveySavedToast] = useState(false);
  const [openMealAlts, setOpenMealAlts] = useState({});
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [savedNoteToast, setSavedNoteToast] = useState(null);

  // Ekstra Öğün / Makro Dengeleyici State'leri
  const [extraFoodName, setExtraFoodName] = useState('');
  const [extraKcal, setExtraKcal] = useState('');
  const [extraProtein, setExtraProtein] = useState('');

  // Kardiyo Seans Kaydedici State'leri
  const [cardioType, setCardioType] = useState('Yürüyüş (Dış Mekan)');
  const [cardioDuration, setCardioDuration] = useState('');
  const [cardioDistance, setCardioDistance] = useState('');
  const [cardioNote, setCardioNote] = useState('');

  // Raporlar ve Kilo/Bel Ölçüm State'leri
  const [reportMonth, setReportMonth] = useState(() => todayDateStr.slice(0, 7));
  const [selectedReportDate, setSelectedReportDate] = useState(todayDateStr);
  const [weightInput, setWeightInput] = useState('');
  const [waistInput, setWaistInput] = useState('');

  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('rehab_coach_config');
    return saved ? JSON.parse(saved) : { supabaseUrl: '', supabaseKey: '', geminiKey: '', remindersEnabled: false };
  });

  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('rehab_coach_state');
    const defaultState = {
      currentPhase: 1,
      lastDate: todayDateStr,
      updatedAt: 0,
      pain: { knee: 2, achilles: 3, wrist: 1 },
      waterMl: 0,
      waterTargetMl: 3000,
      coffeeCount: 0,
      completedItems: {},
      completedSets: {},
      exerciseNotes: {},
      prevExerciseNotes: {}, // Önceki seans ağırlık hafızası
      extraMeals: [], // { date, name, kcal, protein }
      cardioLogs: [],
      dailySurvey: DEFAULT_SURVEY,
      bodyMetrics: [{ date: '2026-11-17', weight: 97.0, waist: 106 }],
      history: {}
    };
    if (!saved) return defaultState;
    const parsed = JSON.parse(saved);
    if (parsed.lastDate && parsed.lastDate !== todayDateStr) {
      const prevArchive = buildDailySnapshot(parsed, parsed.lastDate);
      return {
        ...defaultState,
        ...parsed,
        lastDate: todayDateStr,
        waterMl: 0,
        waterTargetMl: 3000,
        coffeeCount: 0,
        completedItems: {},
        completedSets: {},
        prevExerciseNotes: { ...(parsed.prevExerciseNotes || {}), ...(parsed.exerciseNotes || {}) },
        dailySurvey: DEFAULT_SURVEY,
        history: {
          ...(parsed.history || {}),
          [parsed.lastDate]: prevArchive
        }
      };
    }
    return {
      ...defaultState,
      ...parsed,
      currentPhase: parsed.currentPhase || 1,
      completedSets: parsed.completedSets || {},
      prevExerciseNotes: parsed.prevExerciseNotes || {},
      extraMeals: parsed.extraMeals || [],
      cardioLogs: parsed.cardioLogs || [],
      dailySurvey: parsed.dailySurvey || DEFAULT_SURVEY,
      bodyMetrics: parsed.bodyMetrics || defaultState.bodyMetrics,
      history: parsed.history || {}
    };
  });

  const [timer, setTimer] = useState({ active: false, seconds: 0, label: '', isRest: false });
  const timerRef = useRef(null);
  const lastNotifiedHourRef = useRef(null);
  const fileInputRef = useRef(null);

  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Merhaba! Sol diz (45° sınırı), iki Aşil (Haglund) ve sağ el bileği hassasiyetine göre programın hazır. Bugünkü ağrı skorlarına, ölçümlerine ve aktif fazına göre programını nasıl optimize edelim?'
    }
  ]);

  // Antrenman Sekmesinde Ekran Açık Tutma (Screen Wake Lock API)
  useEffect(() => {
    let wakeLock = null;
    const requestWakeLock = async () => {
      if (activeTab === 'workout' && 'wakeLock' in navigator) {
        try {
          wakeLock = await navigator.wakeLock.request('screen');
          setWakeLockActive(true);
        } catch {
          setWakeLockActive(false);
        }
      } else {
        setWakeLockActive(false);
      }
    };
    requestWakeLock();
    return () => {
      if (wakeLock) {
        wakeLock.release().catch(() => {});
        setWakeLockActive(false);
      }
    };
  }, [activeTab]);

  const getSupabase = () => {
    const url = config.supabaseUrl?.trim();
    const key = config.supabaseKey?.trim();
    if (!url || !key) return null;
    try {
      return createClient(url, key);
    } catch {
      return null;
    }
  };

  const pullFromCloud = async (silent = false) => {
    const supabase = getSupabase();
    if (!supabase) {
      setCloudStatus('offline');
      return;
    }
    if (!silent) setCloudStatus('syncing');
    try {
      const { data, error } = await supabase
        .from('user_rehab_state')
        .select('data')
        .eq('id', 'primary_user')
        .maybeSingle();

      if (error) {
        setCloudStatus('error');
        setCloudErrorMsg(error.message);
        return;
      }

      setCloudStatus('connected');
      setCloudErrorMsg('');

      if (data?.data) {
        const remote = data.data;
        setState((local) => {
          if ((remote.updatedAt || 0) > (local.updatedAt || 0)) {
            let merged = remote;
            if (remote.lastDate && remote.lastDate !== todayDateStr) {
              const prevArchive = buildDailySnapshot(remote, remote.lastDate);
              merged = {
                ...remote,
                lastDate: todayDateStr,
                waterMl: 0,
                waterTargetMl: 3000,
                coffeeCount: 0,
                completedItems: {},
                completedSets: {},
                prevExerciseNotes: { ...(remote.prevExerciseNotes || {}), ...(remote.exerciseNotes || {}) },
                dailySurvey: DEFAULT_SURVEY,
                history: {
                  ...(remote.history || {}),
                  [remote.lastDate]: prevArchive
                }
              };
            }
            localStorage.setItem('rehab_coach_state', JSON.stringify(merged));
            return merged;
          }
          return local;
        });
      }
    } catch (err) {
      setCloudStatus('error');
      setCloudErrorMsg(err.message);
    }
  };

  const pushToCloud = async (newState) => {
    localStorage.setItem('rehab_coach_state', JSON.stringify(newState));
    const supabase = getSupabase();
    if (!supabase) return;
    setCloudStatus('syncing');
    try {
      const { error } = await supabase
        .from('user_rehab_state')
        .upsert({
          id: 'primary_user',
          data: newState,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });

      if (error) {
        setCloudStatus('error');
        setCloudErrorMsg(error.message);
      } else {
        setCloudStatus('connected');
        setCloudErrorMsg('');
      }
    } catch (err) {
      setCloudStatus('error');
      setCloudErrorMsg(err.message);
    }
  };

  useEffect(() => {
    pullFromCloud();
    const interval = setInterval(() => pullFromCloud(true), 10000);
    return () => clearInterval(interval);
  }, [config.supabaseUrl, config.supabaseKey]);

  useEffect(() => {
    if (!config.remindersEnabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const checkReminder = () => {
      const now = new Date();
      const hr = now.getHours();
      const min = now.getMinutes();
      if (min === 0 && lastNotifiedHourRef.current !== hr) {
        if (hr >= 10 && hr <= 20 && hr % 2 === 0) {
          lastNotifiedHourRef.current = hr;
          new Notification('Su & Hidrasyon Hatırlatıcısı 💧', {
            body: `Günlük su hedefine ulaşmak için 1 bardak (+250 ml) su içme zamanı!`
          });
        } else if (hr === 21) {
          lastNotifiedHourRef.current = hr;
          new Notification('Günlük Fizik Tedavi & Anket Zamanı 🛡️', {
            body: '15 dakikalık fizik tedavi rutinini ve günlük değerlendirme anketini tamamlamayı unutma.'
          });
        }
      }
    };
    const remInterval = setInterval(checkReminder, 30000);
    return () => clearInterval(remInterval);
  }, [config.remindersEnabled]);

  const updateStateAndSync = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const todaySnap = buildDailySnapshot(next, todayDateStr);
      const stamped = {
        ...next,
        lastDate: todayDateStr,
        updatedAt: Date.now(),
        history: {
          ...(next.history || {}),
          [todayDateStr]: todaySnap
        }
      };
      pushToCloud(stamped);
      return stamped;
    });
  };

  // Sayaç ve Titreşim + Ses Uyarısı
  useEffect(() => {
    if (timer.active && timer.seconds > 0) {
      timerRef.current = setTimeout(() => {
        setTimer((t) => ({ ...t, seconds: t.seconds - 1 }));
      }, 1000);
    } else if (timer.active && timer.seconds === 0) {
      setTimer((t) => ({ ...t, active: false }));
      try {
        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } catch {}
    }
    return () => clearTimeout(timerRef.current);
  }, [timer]);

  const startTimer = (seconds, label, isRest = false) => setTimer({ active: true, seconds, label, isRest });

  const toggleComplete = (id) => {
    updateStateAndSync((prev) => ({
      ...prev,
      completedItems: { ...prev.completedItems, [id]: !prev.completedItems[id] }
    }));
  };

  const toggleSet = (exId, setIndex, totalSets, exName, restSec = 60) => {
    updateStateAndSync((prev) => {
      const currentArr = Array.from({ length: totalSets }, (_, idx) => !!(prev.completedSets?.[exId]?.[idx]));
      const nextVal = !currentArr[setIndex];
      currentArr[setIndex] = nextVal;
      const allDone = currentArr.every(Boolean);

      if (nextVal && !allDone) {
        startTimer(restSec, `Set Arası Dinlenme: ${exName}`, true);
      }

      return {
        ...prev,
        completedSets: { ...(prev.completedSets || {}), [exId]: currentArr },
        completedItems: { ...prev.completedItems, [exId]: allDone }
      };
    });
  };

  // Ağırlık Notunu "Önceki Seans Referansı" olarak kilitleme
  const lockExerciseWeightNote = (exId) => {
    const val = (state.exerciseNotes?.[exId] || '').trim();
    if (!val) return;
    updateStateAndSync((prev) => ({
      ...prev,
      prevExerciseNotes: {
        ...(prev.prevExerciseNotes || {}),
        [exId]: `${val} (${todayDateStr.slice(5)})`
      }
    }));
    setSavedNoteToast(exId);
    setTimeout(() => setSavedNoteToast(null), 2000);
  };

  const addWater = (ml) => {
    updateStateAndSync((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + ml)
    }));
  };

  const resetTodayWater = () => {
    updateStateAndSync((prev) => ({
      ...prev,
      waterMl: 0,
      waterTargetMl: 3000,
      coffeeCount: 0
    }));
  };

  const addCoffeeTax = (label) => {
    updateStateAndSync((prev) => ({
      ...prev,
      coffeeCount: prev.coffeeCount + 1,
      waterTargetMl: prev.waterTargetMl + 250
    }));
    alert(`${label} kaydedildi! Kafein dengesi için günlük su hedefine +250 ml eklendi.`);
  };

  const handleAddExtraMeal = () => {
    const k = parseInt(extraKcal, 10) || 0;
    const p = parseInt(extraProtein, 10) || 0;
    if (!extraFoodName.trim() && k === 0) return;
    updateStateAndSync((prev) => ({
      ...prev,
      extraMeals: [
        ...(prev.extraMeals || []),
        { id: Date.now().toString(), date: todayDateStr, name: extraFoodName.trim() || 'Ekstra Öğün', kcal: k, protein: p }
      ]
    }));
    setExtraFoodName('');
    setExtraKcal('');
    setExtraProtein('');
  };

  const removeExtraMeal = (id) => {
    updateStateAndSync((prev) => ({
      ...prev,
      extraMeals: (prev.extraMeals || []).filter((m) => m.id !== id)
    }));
  };

  const addCardioSession = () => {
    const dur = parseInt(cardioDuration, 10);
    if (isNaN(dur) || dur <= 0) return;
    const dist = parseFloat(cardioDistance.replace(',', '.'));

    updateStateAndSync((prev) => {
      const newLog = {
        id: Date.now().toString(),
        date: todayDateStr,
        type: cardioType,
        duration: dur,
        distance: !isNaN(dist) ? dist : 0,
        note: cardioNote.trim()
      };
      return {
        ...prev,
        cardioLogs: [newLog, ...(prev.cardioLogs || [])]
      };
    });
    setCardioDuration('');
    setCardioDistance('');
    setCardioNote('');
  };

  const updateSurveyField = (field, value) => {
    updateStateAndSync((prev) => ({
      ...prev,
      dailySurvey: {
        ...(prev.dailySurvey || DEFAULT_SURVEY),
        [field]: value
      }
    }));
  };

  const saveDailySurvey = () => {
    updateStateAndSync((prev) => ({
      ...prev,
      dailySurvey: {
        ...(prev.dailySurvey || DEFAULT_SURVEY),
        savedAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      }
    }));
    setSurveySavedToast(true);
    setTimeout(() => setSurveySavedToast(false), 3000);
  };

  const addBodyMetric = () => {
    const w = parseFloat(weightInput.replace(',', '.'));
    const wst = parseFloat(waistInput.replace(',', '.'));
    if (isNaN(w) && isNaN(wst)) return;

    updateStateAndSync((prev) => {
      const list = prev.bodyMetrics || [];
      const last = list[list.length - 1] || { weight: 97, waist: 106 };
      const newEntry = {
        date: todayDateStr,
        weight: !isNaN(w) ? w : last.weight,
        waist: !isNaN(wst) ? wst : last.waist
      };
      const filtered = list.filter((m) => m.date !== todayDateStr);
      return {
        ...prev,
        bodyMetrics: [...filtered, newEntry].sort((a, b) => a.date.localeCompare(b.date))
      };
    });
    setWeightInput('');
    setWaistInput('');
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('Tarayıcınız bildirimleri desteklemiyor.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      const updatedCfg = { ...config, remindersEnabled: true };
      setConfig(updatedCfg);
      localStorage.setItem('rehab_coach_config', JSON.stringify(updatedCfg));
      new Notification('Akıllı Hatırlatıcılar Aktif! 🔔', {
        body: '10:00–21:00 arası 2 saatte bir su ve akşam 21:00 fizik tedavi hatırlatması açık.'
      });
    }
  };

  const handleCopySyncCode = () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
    navigator.clipboard.writeText(code);
    setCopiedSyncCode(true);
    setTimeout(() => setCopiedSyncCode(false), 2500);
  };

  const handleImportSyncCode = () => {
    try {
      const decoded = JSON.parse(decodeURIComponent(escape(atob(importCodeInput.trim()))));
      if (decoded.supabaseUrl || decoded.geminiKey) {
        setConfig((prev) => ({ ...prev, ...decoded }));
        localStorage.setItem('rehab_coach_config', JSON.stringify({ ...config, ...decoded }));
        setImportCodeInput('');
        alert('Tüm ayarlar başarıyla aktarıldı! Kaydet butonuna basarak eşitlemeyi başlatabilirsin.');
      }
    } catch {
      alert('Geçersiz ayar kodu! Lütfen kodun tamamını kopyaladığından emin ol.');
    }
  };

  // JSON Tam Yedek İndirme & Yükleme
  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rehab-koc-yedek-${todayDateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (imported && typeof imported === 'object' && imported.pain) {
          updateStateAndSync(() => imported);
          alert('Yedek dosyası başarıyla geri yüklendi ve buluta eşitlendi!');
        } else {
          alert('Geçersiz yedek dosyası formatı.');
        }
      } catch {
        alert('Dosya okunamadı.');
      }
    };
    reader.readAsText(file);
  };

  const callGeminiWithPrompt = async (promptText, userBubbleText) => {
    setMessages((prev) => [...prev, { role: 'user', text: userBubbleText }]);
    setChatLoading(true);

    const apiKey = config.geminiKey?.trim();
    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Sağ üstteki Ayarlar (⚙️) menüsünden Gemini API anahtarını girip kaydetmelisin.' }
      ]);
      setChatLoading(false);
      return;
    }

    const s = state.dailySurvey || DEFAULT_SURVEY;
    const phaseInfo = PHASES[state.currentPhase || 1];
    const metrics = state.bodyMetrics || [];
    const latestMetric = metrics[metrics.length - 1] || { weight: 97, waist: 106 };

    const systemContext = `Sen profesyonel bir fizik tedavi ve fitness koçusun. Danışan: 1.73 boy, güncel kilo ${latestMetric.weight} kg, bel çevresi ${latestMetric.waist} cm (başlangıç 97 kg, hedef: göbek yağlarını eritip kaslanmak). Aktif Program Aşaması: ${phaseInfo.name} (${phaseInfo.weeks}, hedef ${phaseInfo.kcal}, ${phaseInfo.protein} protein). Sakatlıklar: 1) Sol diz menisküs (max 45 derece bükülme sınırı, koşu/tam squat yasak), 2) İki ayakta Haglund/Aşil tendiniti (merdiven heel drop ve koşu yasak, düz zemin izometrik calf raise ve yüksek sele bisiklet uygun), 3) Sağ el bileği eski çatlak (push-up bar ve neutral grip kullanıyor). Bugünkü ağrı skorları (1-10): Sol diz ${state.pain.knee}, Aşil ${state.pain.achilles}, Sağ bilek ${state.pain.wrist}. Bugünkü su tüketimi: ${state.waterMl}/${state.waterTargetMl} ml. Bugünkü anket: Antrenman=${s.workoutStatus || 'belirtilmedi'}, Setler=${s.setsCompleted || 'belirtilmedi'}, Beslenme=${s.nutritionCompliance || 'belirtilmedi'}, Enerji=${s.energyScore}/5, Not="${s.dailyNote || ''}". Kısa, net ve uygulanabilir yanıt ver.`;

    const tryGeminiModel = async (modelName) => {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemContext}\n\n${promptText}` }] }]
          })
        }
      );
      return await res.json();
    };

    try {
      let data = await tryGeminiModel('gemini-2.5-flash');
      if (data?.error) {
        data = await tryGeminiModel('gemini-2.0-flash');
      }
      if (data?.error) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `Google API Hatası: ${data.error.message}` }
        ]);
      } else {
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Boş yanıt döndü, tekrar dene.';
        setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Ağ bağlantı hatası: ' + err.message }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput('');
    await callGeminiWithPrompt(`Danışan Sorusu: ${msg}`, msg);
  };

  const isExerciseRestricted = (riskArea) => {
    if (!riskArea) return false;
    return (state.pain?.[riskArea] || 0) >= 5;
  };

  const activePhase = PHASES[state.currentPhase || 1];
  const isHighPain = state.pain.knee >= 5 || state.pain.achilles >= 5 || state.pain.wrist >= 5;
  const waterPercent = Math.min(100, Math.round((state.waterMl / state.waterTargetMl) * 100));
  const currentSurvey = state.dailySurvey || DEFAULT_SURVEY;

  // Günlük Makro Hesaplama
  const todayExtraMeals = (state.extraMeals || []).filter((m) => m.date === todayDateStr);
  const completedMealsKcal = MEAL_PLAN.reduce((sum, m) => (state.completedItems[m.id] ? sum + m.kcal : sum), 0);
  const completedMealsProtein = MEAL_PLAN.reduce((sum, m) => (state.completedItems[m.id] ? sum + m.protein : sum), 0);
  const extraKcalSum = todayExtraMeals.reduce((sum, m) => sum + (m.kcal || 0), 0);
  const extraProteinSum = todayExtraMeals.reduce((sum, m) => sum + (m.protein || 0), 0);
  const totalConsumedKcal = completedMealsKcal + extraKcalSum;
  const totalConsumedProtein = completedMealsProtein + extraProteinSum;
  const kcalPct = Math.min(100, Math.round((totalConsumedKcal / activePhase.kcalNum) * 100));
  const proteinPct = Math.min(100, Math.round((totalConsumedProtein / activePhase.proteinNum) * 100));

  // Rapor, Trend Grafiği ve Vücut Ölçüm Hesaplamaları
  const allHistory = {
    ...(state.history || {}),
    [todayDateStr]: buildDailySnapshot(state, todayDateStr)
  };

  const monthEntries = Object.values(allHistory)
    .filter((item) => item.date && item.date.startsWith(reportMonth))
    .sort((a, b) => b.date.localeCompare(a.date));

  const trendEntries = [...monthEntries].reverse().slice(-14);

  const [rYear, rMonthNum] = reportMonth.split('-').map(Number);
  const daysInSelectedMonth = new Date(rYear, rMonthNum, 0).getDate();

  const totalWaterMonth = monthEntries.reduce((acc, d) => acc + (d.waterMl || 0), 0);
  const avgWaterMonth = monthEntries.length ? Math.round(totalWaterMonth / monthEntries.length) : 0;
  const waterGoalHitDays = monthEntries.filter((d) => (d.waterMl || 0) >= (d.waterTargetMl || 3000)).length;
  const completedWorkoutDays = monthEntries.filter(
    (d) => d.survey?.workoutStatus === 'tam' || (d.workoutCount || 0) >= 2
  ).length;
  const partialWorkoutDays = monthEntries.filter(
    (d) => d.survey?.workoutStatus === 'kismi' || ((d.workoutCount || 0) === 1 && d.survey?.workoutStatus !== 'tam')
  ).length;
  const avgKneePain = monthEntries.length
    ? (monthEntries.reduce((acc, d) => acc + (d.pain?.knee || 0), 0) / monthEntries.length).toFixed(1)
    : '-';
  const avgAchillesPain = monthEntries.length
    ? (monthEntries.reduce((acc, d) => acc + (d.pain?.achilles || 0), 0) / monthEntries.length).toFixed(1)
    : '-';

  const monthCardioLogs = (state.cardioLogs || []).filter((c) => c.date && c.date.startsWith(reportMonth));
  const totalCardioMins = monthCardioLogs.reduce((acc, c) => acc + (Number(c.duration) || 0), 0);
  const totalCardioKm = monthCardioLogs.reduce((acc, c) => acc + (Number(c.distance) || 0), 0).toFixed(1);

  const sortedMetrics = [...(state.bodyMetrics || [])].sort((a, b) => a.date.localeCompare(b.date));
  const firstMetric = sortedMetrics[0] || { weight: 97, waist: 106 };
  const latestMetric = sortedMetrics[sortedMetrics.length - 1] || firstMetric;
  const weightDiff = (latestMetric.weight - firstMetric.weight).toFixed(1);
  const waistDiff = (latestMetric.waist - firstMetric.waist).toFixed(1);

  const changeReportMonth = (delta) => {
    const d = new Date(rYear, rMonthNum - 1 + delta, 1);
    const nextStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    setReportMonth(nextStr);
  };

  // Tek Tıkla Haftalık AI Koç Analizi
  const handleAnalyzeLast7DaysWithAI = async () => {
    const last7 = Object.values(allHistory)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7);

    const summaryLines = last7.map(
      (d) =>
        `${d.date}: Su ${d.waterMl}/${d.waterTargetMl}ml, Antrenman=${d.survey?.workoutStatus || d.workoutCount + ' hareket'}, Kardiyo=${d.cardioMinutes || 0}dk, Ağrı(Diz:${d.pain?.knee}, Aşil:${d.pain?.achilles}, Bilek:${d.pain?.wrist}), Not:"${d.survey?.dailyNote || ''}"`
    );

    const prompt = `Son 7 günlük performans ve ağrı kayıtlarım aşağıdadır. Bunları analiz edip önümüzdeki hafta için: 1) Ağrı trendime göre yük artırmalı mıyım yoksa korumalı mıyım? 2) Su ve antrenman devamlılığım nasıl? 3) Somut 3 aksiyon önerisi ver:\n\n${summaryLines.join('\n')}`;

    setActiveTab('coach');
    await callGeminiWithPrompt(prompt, '📊 Son 7 günlük verilerimi analiz edip haftalık koçluk değerlendirmesi yapar mısın?');
  };

  const handleExportReport = () => {
    const summaryText = `📊 REHAB & FIT KOÇ - ${MONTHS_TR[rMonthNum - 1].toUpperCase()} ${rYear} RAPORU
• Aktif Program: ${activePhase.name} (${activePhase.weeks})
• Vücut Ölçümü: ${latestMetric.weight} kg (${Number(weightDiff) > 0 ? '+' : ''}${weightDiff} kg) | Bel: ${latestMetric.waist} cm (${Number(waistDiff) > 0 ? '+' : ''}${waistDiff} cm)
• Su Tüketimi: Toplam ${(totalWaterMonth / 1000).toFixed(1)} Lt | Günlük Ort: ${avgWaterMonth} ml (${waterGoalHitDays} gün hedef tamam)
• Antrenman & Kardiyo: ${completedWorkoutDays} tam antrenman (+${partialWorkoutDays} kısmi) | Açık Hava Kardiyo: ${totalCardioMins} dk (${totalCardioKm} km)
• Aylık Ortalama Ağrı Skorları (1-10): Sol Diz: ${avgKneePain} | Aşil/Haglund: ${avgAchillesPain}
• Güncel Ağrı Durumu: Diz ${state.pain.knee}/10, Aşil ${state.pain.achilles}/10, Sağ Bilek ${state.pain.wrist}/10`;

    navigator.clipboard.writeText(summaryText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  const activeDayReport = allHistory[selectedReportDate] || {
    date: selectedReportDate,
    dayName: DAYS_LIST[new Date(selectedReportDate + 'T12:00:00').getDay()],
    waterMl: 0,
    waterTargetMl: 3000,
    coffeeCount: 0,
    pain: { knee: 0, achilles: 0, wrist: 0 },
    physioCount: 0,
    workoutCount: 0,
    mealCount: 0,
    cardioMinutes: 0,
    survey: DEFAULT_SURVEY
  };

  const sqlSetupCode = `create table if not exists user_rehab_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table user_rehab_state enable row level security;
drop policy if exists "Public access" on user_rehab_state;
create policy "Public access" on user_rehab_state for all using (true) with check (true);`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans">
      {/* ÜST BAR */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white">Rehab & Fit Koç</h1>
            <p className="text-xs text-slate-400">{todayName} • {activePhase.name.split(':')[0]} ({activePhase.weeks})</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => pullFromCloud()}
            title="Bulutla Şimdi Eşitle"
            className={`text-xs px-2.5 py-1.5 rounded-full border flex items-center gap-1.5 transition ${
              cloudStatus === 'connected'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : cloudStatus === 'error'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`} />
            {cloudStatus === 'connected' ? 'Bulut Bağlı' : cloudStatus === 'error' ? 'Hata!' : 'Yerel'}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {cloudStatus === 'error' && (
        <div className="bg-rose-500/10 border-b border-rose-500/30 px-4 py-2 text-xs text-rose-300 text-center">
          Bulut Senkronizasyon Hatası: {cloudErrorMsg}
        </div>
      )}

      {/* AKTİF / DİNLENME SAYACI */}
      {timer.active && (
        <div className={`${timer.isRest ? 'bg-sky-600' : 'bg-emerald-600'} text-white px-4 py-2.5 flex items-center justify-between sticky top-[61px] z-20 shadow-lg`}>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 animate-pulse" />
            <span className="text-sm font-medium">{timer.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xl font-bold">{timer.seconds} sn</span>
            <button
              onClick={() => setTimer({ active: false, seconds: 0, label: '', isRest: false })}
              className="bg-black/20 px-2.5 py-1 rounded-lg text-xs font-semibold"
            >
              Durdur
            </button>
          </div>
        </div>
      )}

      {/* ANA İÇERİK */}
      <main className="max-w-3xl mx-auto p-4 space-y-5">
        {activeTab === 'dashboard' && (
          <>
            {/* AKTİF FAZ SEÇİCİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Layers className="w-4 h-4" /> Program Aşaması (12 Haftalık Döngü)
                </span>
                <span className="text-[11px] text-slate-400">{activePhase.weeks}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((pId) => (
                  <button
                    key={pId}
                    onClick={() => updateStateAndSync((prev) => ({ ...prev, currentPhase: pId }))}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                      (state.currentPhase || 1) === pId
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    Faz {pId} ({PHASES[pId].weeks})
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400">{activePhase.desc}</p>
            </div>

            {/* SABAH AĞRI SKORU */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Sabah Ağrı & Sertlik Kontrolü (1-10)
                </h2>
                <span className="text-xs text-slate-400">5+ Otomatik Kısıtlama</span>
              </div>

              {isHighPain && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5 text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    <strong>Otomatik Koruma Kalkanı Aktif:</strong> Ağrı skorun 5 veya üzerinde olduğu için riskli hareketler antrenman listende otomatik kısıtlandı ve güvenli alternatifleri işaretlendi.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { key: 'knee', label: 'Sol Diz / Kasık' },
                  { key: 'achilles', label: 'Aşil & Haglund' },
                  { key: 'wrist', label: 'Sağ El Bileği' }
                ].map((item) => (
                  <div key={item.key} className="bg-slate-950 border border-slate-800/80 rounded-xl p-3">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-slate-400">{item.label}</span>
                      <span className={`font-bold ${state.pain[item.key] >= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {state.pain[item.key]} / 10
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={state.pain[item.key]}
                      onChange={(e) =>
                        updateStateAndSync((prev) => ({
                          ...prev,
                          pain: { ...prev.pain, [item.key]: Number(e.target.value) }
                        }))
                      }
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* SU, BESLENME VE VÜCUT ÖLÇÜM ÖZETİ */}
            <div className="grid grid-cols-3 gap-2.5">
              <div
                onClick={() => setActiveTab('nutrition')}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 cursor-pointer hover:border-sky-500/40 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Droplets className="w-4 h-4 text-sky-400" />
                  <span className="text-[11px] font-semibold text-sky-400">%{waterPercent}</span>
                </div>
                <div className="text-base font-bold text-white">
                  {(state.waterMl / 1000).toFixed(2)} <span className="text-[11px] font-normal text-slate-400">Lt</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-sky-400 h-full transition-all" style={{ width: `${waterPercent}%` }} />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('nutrition')}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 cursor-pointer hover:border-emerald-500/40 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <TrendingDown className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-semibold text-emerald-400">{totalConsumedKcal}/{activePhase.kcalNum}</span>
                </div>
                <div className="text-base font-bold text-white">
                  {totalConsumedProtein}g <span className="text-[11px] font-normal text-slate-400">/ {activePhase.protein}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Günlük Protein</p>
              </div>

              <div
                onClick={() => setActiveTab('reports')}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 cursor-pointer hover:border-amber-500/40 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Scale className="w-4 h-4 text-amber-400" />
                  <span className="text-[10px] font-semibold text-amber-400">{weightDiff > 0 ? `+${weightDiff}` : weightDiff} kg</span>
                </div>
                <div className="text-base font-bold text-white">
                  {latestMetric.weight} <span className="text-[11px] font-normal text-slate-400">kg</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Bel: {latestMetric.waist} cm</p>
              </div>
            </div>

            {/* GÜNLÜK DEĞERLENDİRME ANKETİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm text-white flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                  Günlük Antrenman & Uyum Anketi
                </h2>
                {currentSurvey.savedAt && (
                  <span className="text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    Kayıtlı ({currentSurvey.savedAt})
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-medium">1. Bugünkü planlanan antrenmanı yaptın mı?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tam', label: 'Tamamladım' },
                    { id: 'kismi', label: 'Kısmen Yaptım' },
                    { id: 'yapilmadi', label: 'Dinlenme / Ağrı' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateSurveyField('workoutStatus', opt.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border transition ${
                        currentSurvey.workoutStatus === opt.id
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-medium">2. Antrenmandaki setleri ve fizik tedaviyi tamamladın mı?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'evet', label: 'Tüm Setler Tamam' },
                    { id: 'azaltildi', label: 'Setleri Azalttım' },
                    { id: 'sadece_fizyo', label: 'Sadece Fizik Tedavi' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateSurveyField('setsCompleted', opt.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border transition ${
                        currentSurvey.setsCompleted === opt.id
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-medium">3. Beslenme planına (akşam karbonhidrat sıfır) uydun mu?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tam', label: 'Tam Uyum' },
                    { id: 'kismi', label: 'Kısmi Uyum' },
                    { id: 'kacamak', label: 'Kaçamak Oldu' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateSurveyField('nutritionCompliance', opt.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border transition ${
                        currentSurvey.nutritionCompliance === opt.id
                          ? 'bg-sky-600 border-sky-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Genel Enerji & Toparlanma</span>
                    <span className="font-bold text-emerald-400">{currentSurvey.energyScore} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={currentSurvey.energyScore}
                    onChange={(e) => updateSurveyField('energyScore', Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={currentSurvey.dailyNote}
                    onChange={(e) => updateSurveyField('dailyNote', e.target.value)}
                    placeholder="Günün notu (Örn: Kasık ağrısı azaldı, 45 dk yürüdüm)"
                    className="w-full h-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                onClick={saveDailySurvey}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {surveySavedToast ? 'Anket Kaydedildi ve Buluta İşlendi!' : 'Günlük Anketi Kaydet ve Raporla'}
              </button>
            </div>

            {/* GÜNLÜK FİZİK TEDAVİ RUTİNİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm text-white">Günlük Fizik Tedavi Rutini (15 Dk)</h2>
                <button
                  onClick={() => setActiveTab('workout')}
                  className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Video className="w-3.5 h-3.5" /> Videoları Gör
                </button>
              </div>
              <div className="space-y-2.5">
                {PHYSIO_EXERCISES.map((ex) => {
                  const done = !!state.completedItems[ex.id];
                  const restricted = isExerciseRestricted(ex.riskArea);
                  const currentPhaseNum = state.currentPhase || 1;
                  const currentSets = ex.setsByPhase[currentPhaseNum];
                  const totalSetCount = ex.setCountByPhase[currentPhaseNum];
                  const setStates = state.completedSets?.[ex.id] || [];

                  return (
                    <div
                      key={ex.id}
                      className={`p-3 rounded-xl border transition space-y-2 ${
                        restricted
                          ? 'bg-rose-950/20 border-rose-500/40'
                          : done
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-400'
                          : 'bg-slate-950 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div onClick={() => toggleComplete(ex.id)} className="flex items-center gap-3 cursor-pointer">
                          {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <Circle className="w-5 h-5 text-slate-600 shrink-0" />}
                          <div>
                            <p className={`text-sm font-medium ${done ? 'line-through' : ''}`}>{ex.name}</p>
                            <p className="text-xs text-slate-400">{ex.target} • {currentSets}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => startTimer(ex.timerSec, ex.name, false)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-xs font-medium text-white transition"
                        >
                          ⏱️ {ex.timerSec}s
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {Array.from({ length: totalSetCount }, (_, sIdx) => {
                          const isSetDone = !!setStates[sIdx];
                          return (
                            <button
                              key={sIdx}
                              onClick={() => toggleSet(ex.id, sIdx, totalSetCount, ex.name, ex.restSec)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                                isSetDone
                                  ? 'bg-emerald-600 border-emerald-500 text-white'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                              }`}
                            >
                              {isSetDone ? `✓ Set ${sIdx + 1}` : `Set ${sIdx + 1}`}
                            </button>
                          );
                        })}
                      </div>

                      {restricted && (
                        <div className="text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          <span><strong>Ağrı Koruması:</strong> {ex.safeAlt}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BUGÜNÜN PROGRAM KARTI */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-400 font-semibold uppercase">Bugünün Programı ({todayName})</span>
                <h3 className="font-bold text-white mt-0.5">{WORKOUT_DAYS[todayName]?.title}</h3>
              </div>
              <button
                onClick={() => {
                  setSelectedDay(todayName);
                  setActiveTab('workout');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white transition"
              >
                Başla
              </button>
            </div>
          </>
        )}

        {/* ANTRENMAN SEKMESİ */}
        {activeTab === 'workout' && (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    selectedDay === day ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base text-white">{WORKOUT_DAYS[selectedDay].title}</h2>
                  <p className="text-xs text-emerald-400 mt-0.5">Odak: {WORKOUT_DAYS[selectedDay].focus}</p>
                </div>
                <div className="flex items-center gap-2">
                  {wakeLockActive && (
                    <span className="text-[10px] bg-sky-500/15 border border-sky-500/30 text-sky-400 px-2 py-1 rounded-lg flex items-center gap-1">
                      <Smartphone className="w-3 h-3" /> Ekran Açık
                    </span>
                  )}
                  <span className="text-xs bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-slate-300">
                    Faz {state.currentPhase || 1}
                  </span>
                </div>
              </div>

              {WORKOUT_DAYS[selectedDay].exercises.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 text-sm">
                  Bugün aktif ağırlık antrenmanı yok. Aşağıdaki 15 dakikalık fizik tedavi rutinini uygulayıp dinlenebilirsin.
                </div>
              ) : (
                WORKOUT_DAYS[selectedDay].exercises.map((ex) => {
                  const done = !!state.completedItems[ex.id];
                  const restricted = isExerciseRestricted(ex.riskArea);
                  const currentPhaseNum = state.currentPhase || 1;
                  const currentSets = ex.setsByPhase[currentPhaseNum];
                  const totalSetCount = ex.setCountByPhase[currentPhaseNum];
                  const setStates = state.completedSets?.[ex.id] || [];
                  const prevNote = state.prevExerciseNotes?.[ex.id];

                  return (
                    <div
                      key={ex.id}
                      className={`bg-slate-900 border rounded-2xl overflow-hidden ${
                        restricted ? 'border-rose-500/50' : 'border-slate-800'
                      }`}
                    >
                      <div className="p-4 space-y-2.5">
                        {restricted && (
                          <div className="bg-rose-500/15 border border-rose-500/30 rounded-xl p-2.5 text-xs text-rose-200 flex items-start gap-2">
                            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            <div>
                              <strong>Bugün Kısıtlandı (Ağrı Skoru 5+):</strong> {ex.safeAlt}
                            </div>
                          </div>
                        )}

                        <div className="flex items-start justify-between gap-2">
                          <div onClick={() => toggleComplete(ex.id)} className="flex items-start gap-3 cursor-pointer">
                            {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5" /> : <Circle className="w-5 h-5 text-slate-600 mt-0.5" />}
                            <div>
                              <h3 className={`font-semibold text-sm ${done ? 'line-through text-slate-500' : restricted ? 'text-rose-200' : 'text-white'}`}>
                                {ex.name}
                              </h3>
                              <p className="text-xs text-emerald-400 font-medium">{currentSets}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => startTimer(ex.timerSec, ex.name, false)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-xs font-semibold text-white shrink-0"
                          >
                            ⏱️ {ex.timerSec} sn
                          </button>
                        </div>

                        {/* ÖNCEKİ SEANS AĞIRLIK REFERANSI */}
                        {prevNote && (
                          <div className="inline-flex items-center gap-1.5 bg-sky-500/10 border border-sky-500/25 text-sky-300 text-[11px] px-2.5 py-1 rounded-lg">
                            <History className="w-3.5 h-3.5" />
                            <span>Önceki Seans: <strong>{prevNote}</strong></span>
                          </div>
                        )}

                        {/* SET BAZLI İNTERAKTİF TAKİP */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {Array.from({ length: totalSetCount }, (_, sIdx) => {
                            const isSetDone = !!setStates[sIdx];
                            return (
                              <button
                                key={sIdx}
                                onClick={() => toggleSet(ex.id, sIdx, totalSetCount, ex.name, ex.restSec)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                  isSetDone
                                    ? 'bg-emerald-600 border-emerald-500 text-white'
                                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                                }`}
                              >
                                {isSetDone ? `✓ Set ${sIdx + 1}` : `Set ${sIdx + 1}`}
                              </button>
                            );
                          })}
                          <span className="text-[10px] text-slate-500 ml-1">(Set bitince {ex.restSec}s dinlenme başlar)</span>
                        </div>

                        <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
                          {ex.note}
                        </p>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Bugünkü ağırlık / not (Örn: 7.5 kg x 12)"
                            value={state.exerciseNotes[ex.id] || ''}
                            onChange={(e) =>
                              updateStateAndSync((prev) => ({
                                ...prev,
                                exerciseNotes: { ...prev.exerciseNotes, [ex.id]: e.target.value }
                              }))
                            }
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            onClick={() => lockExerciseWeightNote(ex.id)}
                            title="Bir sonraki hafta referans olarak görünmesi için kaydet"
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-xs font-semibold text-slate-200 hover:text-white shrink-0 transition"
                          >
                            {savedNoteToast === ex.id ? 'Kaydedildi ✓' : 'Referans Yap'}
                          </button>
                        </div>
                      </div>

                      {ex.videoId && (
                        <div className="aspect-video w-full bg-black border-t border-slate-800">
                          <iframe
                            className="w-full h-full"
                            src={`https://www.youtube.com/embed/${ex.videoId}`}
                            title={ex.name}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* AÇIK HAVA YÜRÜYÜŞ & BİSİKLET SEANS KAYDEDİCİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-white flex items-center gap-2">
                  <Bike className="w-4 h-4 text-sky-400" />
                  Açık Hava Yürüyüş & Bisiklet Seans Kaydı
                </h2>
                <span className="text-[11px] text-slate-400">Raporlara otomatik eklenir</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={cardioType}
                  onChange={(e) => setCardioType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Yürüyüş (Dış Mekan)">Yürüyüş (Dış Mekan)</option>
                  <option value="Bisiklet (Yüksek Sele)">Bisiklet (Yüksek Sele)</option>
                  <option value="Yürüyüş Bandı (%0-1 Eğim)">Yürüyüş Bandı (%0-1 Eğim)</option>
                </select>
                <input
                  type="number"
                  value={cardioDuration}
                  onChange={(e) => setCardioDuration(e.target.value)}
                  placeholder="Süre (Dakika - Örn: 45)"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.1"
                  value={cardioDistance}
                  onChange={(e) => setCardioDistance(e.target.value)}
                  placeholder="Mesafe (km - İsteğe bağlı)"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={cardioNote}
                  onChange={(e) => setCardioNote(e.target.value)}
                  placeholder="Seans notu (Örn: Hafif tempo, Aşil ağrısız geçti)"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={addCardioSession}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white shrink-0"
                >
                  Seansı Kaydet
                </button>
              </div>

              {(state.cardioLogs || []).length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {(state.cardioLogs || []).slice(0, 3).map((c) => (
                    <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Footprints className="w-3.5 h-3.5 text-sky-400" />
                        <span className="font-semibold text-slate-200">{c.type}</span>
                        <span className="text-slate-400">({c.date})</span>
                      </div>
                      <span className="font-bold text-sky-400">
                        {c.duration} dk {c.distance > 0 ? `• ${c.distance} km` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FİZİK TEDAVİ VİDEOLARI */}
            <div className="pt-2 space-y-3">
              <h2 className="font-bold text-sm text-slate-300 uppercase tracking-wider">Her Gün Yapılacak Fizik Tedavi Videoları</h2>
              {PHYSIO_EXERCISES.map((ex) => (
                <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-sm text-white">{ex.name}</h3>
                      <p className="text-xs text-slate-400">{ex.note}</p>
                    </div>
                    <button
                      onClick={() => startTimer(ex.timerSec, ex.name, false)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shrink-0"
                    >
                      ⏱️ {ex.timerSec} sn
                    </button>
                  </div>
                  <div className="aspect-video w-full bg-black border-t border-slate-800">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${ex.videoId}`}
                      title={ex.name}
                      allowFullScreen
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SU, MAKRO & ÖĞÜN SEKMESİ */}
        {activeTab === 'nutrition' && (
          <div className="space-y-4">
            {/* SU TAKİBİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base text-white flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-sky-400" />
                    Akıllı Su & Kahve Vergisi Takibi
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Hedef: {state.waterTargetMl} ml ({state.coffeeCount} kafein telafisi)</p>
                </div>
                <span className="text-xl font-bold text-sky-400">{state.waterMl} ml</span>
              </div>

              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                <div className="bg-sky-500 h-full transition-all duration-300" style={{ width: `${waterPercent}%` }} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => addWater(250)} className="py-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold hover:bg-sky-500/20">
                  +250 ml Bardak
                </button>
                <button onClick={() => addWater(500)} className="py-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold hover:bg-sky-500/20">
                  +500 ml Yarım
                </button>
                <button onClick={() => addWater(1000)} className="py-2.5 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500">
                  +1.000 ml Tam
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => addWater(-250)}
                  className="py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> -250 ml Geri Al
                </button>
                <button
                  onClick={resetTodayWater}
                  className="py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400 text-xs"
                >
                  Bugünün Suyunu Sıfırla
                </button>
              </div>

              <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => addCoffeeTax('1 Kupa Kahve')}
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center justify-center gap-2 hover:bg-amber-500/20"
                >
                  <Coffee className="w-4 h-4" /> 1 Kupa Kahve (+250ml Hedef)
                </button>
                <button
                  onClick={() => addCoffeeTax('2 Bardak Çay')}
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center justify-center gap-2 hover:bg-amber-500/20"
                >
                  <Coffee className="w-4 h-4" /> 2 Bardak Çay (+250ml Hedef)
                </button>
              </div>
            </div>

            {/* GÜNLÜK KALORİ & PROTEİN MAKRO BARI + EKSTRA ÖĞÜN DENGELEYİCİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <h2 className="font-bold text-sm text-white">Günlük Kalori & Protein Makro Dengesi</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Alınan Kalori</span>
                    <span className={`font-bold ${totalConsumedKcal > activePhase.kcalNum ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {totalConsumedKcal} / {activePhase.kcalNum} kcal
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className={`h-full ${totalConsumedKcal > activePhase.kcalNum ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${kcalPct}%` }} />
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Alınan Protein</span>
                    <span className="font-bold text-sky-400">
                      {totalConsumedProtein}g / {activePhase.proteinNum}g
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-sky-500 h-full" style={{ width: `${proteinPct}%` }} />
                  </div>
                </div>
              </div>

              {/* Ekstra / Plan Dışı Öğün Ekleme */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <input
                  type="text"
                  value={extraFoodName}
                  onChange={(e) => setExtraFoodName(e.target.value)}
                  placeholder="Ekstra öğün (Örn: 1 lahmacun)"
                  className="col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  value={extraKcal}
                  onChange={(e) => setExtraKcal(e.target.value)}
                  placeholder="kcal"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
                />
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={extraProtein}
                    onChange={(e) => setExtraProtein(e.target.value)}
                    placeholder="Prot(g)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs text-white"
                  />
                  <button
                    onClick={handleAddExtraMeal}
                    className="px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
                  >
                    +
                  </button>
                </div>
              </div>

              {todayExtraMeals.length > 0 && (
                <div className="space-y-1">
                  {todayExtraMeals.map((em) => (
                    <div key={em.id} className="flex items-center justify-between text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                      <span className="text-slate-300">{em.name} (+{em.kcal} kcal, +{em.protein}g prot.)</span>
                      <button onClick={() => removeExtraMeal(em.id)} className="text-rose-400 hover:underline text-[11px]">Sil</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* GÜNLÜK BESLENME PLANI & AKILLI ÖĞÜN ALTERNATİFLERİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-white">Günlük Beslenme Planı ({activePhase.kcal} | {activePhase.protein} Protein)</h2>
              </div>
              <div className="space-y-2.5">
                {MEAL_PLAN.map((meal) => {
                  const done = !!state.completedItems[meal.id];
                  const isAltOpen = !!openMealAlts[meal.id];
                  return (
                    <div
                      key={meal.id}
                      className={`p-3.5 rounded-xl border transition space-y-2 ${
                        done ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div onClick={() => toggleComplete(meal.id)} className="cursor-pointer">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-emerald-400">{meal.time} • {meal.title}</span>
                          {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-slate-600" />}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{meal.desc}</p>
                      </div>

                      <div className="pt-1 border-t border-slate-800/80">
                        <button
                          onClick={() => setOpenMealAlts((prev) => ({ ...prev, [meal.id]: !prev[meal.id] }))}
                          className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 font-medium"
                        >
                          {isAltOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {isAltOpen ? 'Alternatifleri Gizle' : 'Eşdeğer Alternatifleri Göster (Evde / Dışarıda)'}
                        </button>
                        {isAltOpen && (
                          <div className="mt-2 space-y-1.5 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                            {meal.alternatives.map((alt, i) => (
                              <p key={i} className="text-[11px] text-slate-300 leading-relaxed">• {alt}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* RAPORLAR, GRAFİKLER & VÜCUT ÖLÇÜM SEKMESİ */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {/* TEK TIKLA HAFTALIK AI KOÇ ANALİZİ */}
            <button
              onClick={handleAnalyzeLast7DaysWithAI}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-white text-xs font-bold shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              Son 7 Günlük Verilerimi AI Koç&apos;a Analiz Ettir & Haftalık Plan Al
            </button>

            {/* HAFTALIK KİLO & BEL ÇEVRESİ TAKİBİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-400" />
                  Kilo & Bel Çevresi İlerleme Takibi
                </h2>
                <div className="text-xs font-semibold">
                  <span className={Number(weightDiff) <= 0 ? 'text-emerald-400' : 'text-amber-400'}>
                    {Number(weightDiff) > 0 ? `+${weightDiff}` : weightDiff} kg
                  </span>
                  <span className="text-slate-600 mx-1.5">|</span>
                  <span className={Number(waistDiff) <= 0 ? 'text-emerald-400' : 'text-amber-400'}>
                    {Number(waistDiff) > 0 ? `+${waistDiff}` : waistDiff} cm bel
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder={`Kilo (Son: ${latestMetric.weight})`}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                />
                <input
                  type="number"
                  step="0.5"
                  value={waistInput}
                  onChange={(e) => setWaistInput(e.target.value)}
                  placeholder={`Bel cm (Son: ${latestMetric.waist})`}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                />
                <button
                  onClick={addBodyMetric}
                  className="bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Ölçüm Ekle
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {sortedMetrics.slice().reverse().map((m, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 shrink-0 text-xs">
                    <span className="text-[10px] text-slate-400 block">{m.date}</span>
                    <span className="font-bold text-white">{m.weight} kg</span>
                    <span className="text-slate-400 ml-1.5">• {m.waist} cm</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AY SEÇİCİ & DIŞA AKTARMA */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => changeReportMonth(-1)}
                  className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <h2 className="font-bold text-base text-white flex items-center justify-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    {MONTHS_TR[rMonthNum - 1]} {rYear} Raporu
                  </h2>
                  <p className="text-xs text-slate-400">{monthEntries.length} günlük kayıt • {totalCardioMins} dk ({totalCardioKm} km) kardiyo</p>
                </div>
                <button
                  onClick={() => changeReportMonth(1)}
                  className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleExportReport}
                className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5 transition"
              >
                <FileText className="w-3.5 h-3.5" />
                {copiedReport ? 'Aylık Doktor / Koç Raporu Panoya Kopyalandı ✓' : 'Aylık Özet Raporu Metin Olarak Kopyala'}
              </button>
            </div>

            {/* AYLIK ÖZET KARTLARI */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[11px] text-slate-400">Aylık Toplam Su</span>
                <div className="text-lg font-bold text-sky-400 mt-1">{(totalWaterMonth / 1000).toFixed(1)} Lt</div>
                <span className="text-[11px] text-slate-500">Ort: {avgWaterMonth} ml/gün</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[11px] text-slate-400">Su Hedefi Başarısı</span>
                <div className="text-lg font-bold text-emerald-400 mt-1">{waterGoalHitDays} Gün</div>
                <span className="text-[11px] text-slate-500">Hedefe tam ulaşım</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[11px] text-slate-400">Tamamlanan Antrenman</span>
                <div className="text-lg font-bold text-emerald-400 mt-1">{completedWorkoutDays} Gün</div>
                <span className="text-[11px] text-slate-500">+{partialWorkoutDays} kısmi gün</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[11px] text-slate-400">Ort. Ağrı (Diz / Aşil)</span>
                <div className="text-lg font-bold text-amber-400 mt-1">{avgKneePain} / {avgAchillesPain}</div>
                <span className="text-[11px] text-slate-500">10 üzerinden aylık ort.</span>
              </div>
            </div>

            {/* GÖRSEL TREND GRAFİKLERİ */}
            {trendEntries.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Ağrı Skoru & Su Tüketimi Trend Grafiği
                  </h3>
                  <span className="text-[10px] text-slate-400">Son {trendEntries.length} aktif gün</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Günlük Su Tüketimi Trendi</span>
                    <span className="text-sky-400">Hedef: 3.0 Lt</span>
                  </div>
                  <div className="h-24 bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-end gap-1.5">
                    {trendEntries.map((item) => {
                      const pct = Math.min(100, Math.round(((item.waterMl || 0) / (item.waterTargetMl || 3000)) * 100));
                      return (
                        <div key={item.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div
                            title={`${item.date}: ${item.waterMl} ml`}
                            className={`w-full rounded-t transition-all ${pct >= 100 ? 'bg-emerald-500' : 'bg-sky-500'}`}
                            style={{ height: `${Math.max(8, pct)}%` }}
                          />
                          <span className="text-[9px] text-slate-500">{item.date.slice(8)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Ağrı Seyri (Düşüş İyileşmeyi Gösterir)</span>
                    <div className="flex gap-2">
                      <span className="text-amber-400">■ Diz</span>
                      <span className="text-rose-400">■ Aşil</span>
                    </div>
                  </div>
                  <div className="h-24 bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-end gap-1.5">
                    {trendEntries.map((item) => {
                      const kPct = Math.min(100, (item.pain?.knee || 0) * 10);
                      const aPct = Math.min(100, (item.pain?.achilles || 0) * 10);
                      return (
                        <div key={item.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div className="w-full flex items-end gap-0.5 h-full">
                            <div
                              title={`${item.date} Diz: ${item.pain?.knee}/10`}
                              className="flex-1 bg-amber-400 rounded-t"
                              style={{ height: `${Math.max(8, kPct)}%` }}
                            />
                            <div
                              title={`${item.date} Aşil: ${item.pain?.achilles}/10`}
                              className="flex-1 bg-rose-400 rounded-t"
                              style={{ height: `${Math.max(8, aPct)}%` }}
                            />
                          </div>
                          <span className="text-[9px] text-slate-500">{item.date.slice(8)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* AYLIK TAKVİM MATRİSİ */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-white">Aylık Günlük Takip Çizelgesi</h3>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Antrenman</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500" /> Su Hedefi</span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: daysInSelectedMonth }, (_, i) => {
                  const dayNum = i + 1;
                  const dStr = `${reportMonth}-${String(dayNum).padStart(2, '0')}`;
                  const rec = allHistory[dStr];
                  const isSelected = selectedReportDate === dStr;
                  const hasWorkout = rec && (rec.survey?.workoutStatus === 'tam' || (rec.workoutCount || 0) >= 1 || (rec.cardioMinutes || 0) > 0);
                  const hasWater = rec && (rec.waterMl || 0) >= (rec.waterTargetMl || 3000);

                  return (
                    <button
                      key={dStr}
                      onClick={() => setSelectedReportDate(dStr)}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center transition ${
                        isSelected
                          ? 'bg-emerald-600/20 border-emerald-500 text-white'
                          : rec
                          ? 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                          : 'bg-slate-950/40 border-slate-900 text-slate-600'
                      }`}
                    >
                      <span className="text-xs font-bold">{dayNum}</span>
                      <div className="flex gap-1 mt-1 h-1.5">
                        {hasWorkout && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                        {hasWater && <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SEÇİLİ GÜNÜN DETAYLI RAPORU */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <h3 className="font-bold text-sm text-white">
                    {activeDayReport.date} ({activeDayReport.dayName}) Günlük Raporu
                  </h3>
                  <p className="text-xs text-slate-400">Su, Antrenman Setleri, Kardiyo ve Anket Özeti</p>
                </div>
                {activeDayReport.date === todayDateStr && (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-semibold">Bugün</span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                  <span className="text-[11px] text-slate-400 block">İçilen Su</span>
                  <span className="text-sm font-bold text-sky-400">
                    {activeDayReport.waterMl} / {activeDayReport.waterTargetMl} ml
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                  <span className="text-[11px] text-slate-400 block">Aktivite</span>
                  <span className="text-xs font-bold text-emerald-400">
                    {activeDayReport.workoutCount} Hareket • {activeDayReport.cardioMinutes || 0} dk Kardiyo
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                  <span className="text-[11px] text-slate-400 block">Ağrı Skorları</span>
                  <span className="text-xs font-bold text-amber-400">
                    Diz:{activeDayReport.pain?.knee || '-'} Aşil:{activeDayReport.pain?.achilles || '-'}
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Antrenman Durumu:</span>
                  <span className="font-semibold text-slate-200">
                    {activeDayReport.survey?.workoutStatus === 'tam'
                      ? 'Tamamlandı'
                      : activeDayReport.survey?.workoutStatus === 'kismi'
                      ? 'Kısmen Yapıldı'
                      : activeDayReport.survey?.workoutStatus === 'yapilmadi'
                      ? 'Dinlenme / Ağrı'
                      : 'Anket Doldurulmadı'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Set & Fizik Tedavi Uyumu:</span>
                  <span className="font-semibold text-slate-200">
                    {activeDayReport.survey?.setsCompleted === 'evet'
                      ? 'Tüm Setler Tamam'
                      : activeDayReport.survey?.setsCompleted === 'azaltildi'
                      ? 'Setler Azaltıldı'
                      : activeDayReport.survey?.setsCompleted === 'sadece_fizyo'
                      ? 'Sadece Fizik Tedavi'
                      : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Beslenme Uyumu:</span>
                  <span className="font-semibold text-slate-200">
                    {activeDayReport.survey?.nutritionCompliance === 'tam'
                      ? 'Tam Uyum'
                      : activeDayReport.survey?.nutritionCompliance === 'kismi'
                      ? 'Kısmi Uyum'
                      : activeDayReport.survey?.nutritionCompliance === 'kacamak'
                      ? 'Kaçamak Oldu'
                      : '-'}
                  </span>
                </div>
                {activeDayReport.survey?.dailyNote && (
                  <div className="pt-1.5 border-t border-slate-800/80 text-slate-300 italic">
                    “{activeDayReport.survey.dailyNote}”
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* AI KOÇ SEKMESİ */}
        {activeTab === 'coach' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[72vh]">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="font-bold text-sm text-white">Gemini AI Kişisel Fizik Tedavi & Spor Koçu</h2>
                  <p className="text-xs text-slate-400">Faz {state.currentPhase || 1} • Kilo, ağrı ve anket verilerini bilir</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-200'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {chatLoading && <div className="text-xs text-slate-400 animate-pulse">Koç yanıt hazırlıyor...</div>}
            </div>

            <div className="p-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Örn: Bugün sağ Aşil biraz sert, yürüyüş yerine ne yapayım?"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleSendChat}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ALT NAVİGASYON BARI */}
      <nav className="fixed bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 px-1 py-2 z-30">
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
          {[
            { id: 'dashboard', label: 'Özet', icon: Activity },
            { id: 'workout', label: 'Antrenman', icon: Dumbbell },
            { id: 'nutrition', label: 'Su & Öğün', icon: Utensils },
            { id: 'reports', label: 'Raporlar', icon: BarChart3 },
            { id: 'coach', label: 'AI Koç', icon: Bot }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center py-1.5 rounded-xl transition ${
                  active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* AYARLAR MODALI */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-white">Bulut, AI Koç ve Yedekleme Ayarları</h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white text-sm">Kapat</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1.5 mb-1">
                  <Database className="w-3.5 h-3.5 text-emerald-400" /> Supabase Project URL
                </label>
                <input
                  type="text"
                  value={config.supabaseUrl}
                  onChange={(e) => setConfig({ ...config, supabaseUrl: e.target.value.trim() })}
                  placeholder="https://xxxx.supabase.co"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1.5 mb-1">
                  <Key className="w-3.5 h-3.5 text-emerald-400" /> Supabase Anon Public Key
                </label>
                <input
                  type="password"
                  value={config.supabaseKey}
                  onChange={(e) => setConfig({ ...config, supabaseKey: e.target.value.trim() })}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1.5 mb-1">
                  <Bot className="w-3.5 h-3.5 text-sky-400" /> Gemini API Key (Google AI Studio)
                </label>
                <input
                  type="password"
                  value={config.geminiKey}
                  onChange={(e) => setConfig({ ...config, geminiKey: e.target.value.trim() })}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              {/* HIZLI CİHAZ AKTARIM KODU */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-sky-400" /> Hızlı Cihaz Kurulum Kodu
                  </span>
                  <button
                    onClick={handleCopySyncCode}
                    className="text-xs text-sky-400 hover:underline flex items-center gap-1"
                  >
                    {copiedSyncCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSyncCode ? 'Ayar Kodu Kopyalandı!' : 'Tüm Ayarları Tek Kodla Kopyala'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={importCodeInput}
                    onChange={(e) => setImportCodeInput(e.target.value)}
                    placeholder="Başka cihazdan kopyaladığın ayar kodunu buraya yapıştır..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                  />
                  <button
                    onClick={handleImportSyncCode}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                  >
                    Aktar
                  </button>
                </div>
              </div>

              {/* TAM VERİ YEDEKLEME (JSON) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleDownloadBackup}
                  className="py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Tam Yedek İndir (.json)
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-amber-400 flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" /> Yedekten Geri Yükle
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleUploadBackup}
                  className="hidden"
                />
              </div>

              <button
                onClick={requestNotificationPermission}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-400 flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4" />
                {config.remindersEnabled ? 'Zamanlanmış Su & Fizik Tedavi Hatırlatıcıları Açık ✓' : 'Zamanlanmış Su & Fizik Tedavi Bildirimlerini Aç'}
              </button>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400">Supabase SQL Editor Tablo Kodu:</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sqlSetupCode);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2000);
                    }}
                    className="text-xs text-emerald-400 flex items-center gap-1"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSql ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
                <pre className="text-[10px] text-slate-400 overflow-x-auto">{sqlSetupCode}</pre>
              </div>
            </div>

            <button
              onClick={() => {
                localStorage.setItem('rehab_coach_config', JSON.stringify(config));
                setShowSettings(false);
                pushToCloud({ ...state, updatedAt: Date.now() });
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white"
            >
              Ayarları Kaydet ve Şimdi Eşitle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
