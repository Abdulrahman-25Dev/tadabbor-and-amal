"use client";

import { useEffect, useState, useRef } from "react";
import { quranApi } from "@/utils/quranApi";

// البيانات التي نستخدمها ونعرضها على الشاشة (عربي صافي وبدون إنجليزي)
interface AyahData {
  text: string;
  surahName: string;
  surahNumber: number;
  ayahInSurah: number;
  tafsir: string;
  action: string; // ميزة العمل بالآية
}

const RECITERS = [
  { id: "Alafasy_128kbps", name: "مشاري العفاسي" },
  { id: "Minshawy_Murattal_128kbps", name: "محمد صديق المنشاوي" },
  { id: "Abdul_Basit_Murattal_64kbps", name: "عبد الباسط عبد الصمد" },
  { id: "Husary_128kbps", name: "محمود خليل الحصري" },
  { id: "Saood_ash-Shuraym_128kbps", name: "سعود الشريم" },
  { id: "Ghamadi_40kbps", name: "سعد الغامدي" },
  { id: "Muhammad_Ayyoub_128kbps", name: "محمد أيوب" }, // 🌟 تم إضافة الشيخ محمد أيوب هنا
];

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [ayahData, setAyahData] = useState<AyahData | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentReciter, setCurrentReciter] = useState("Husary_128kbps");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // دالة مشتركة ومعزولة لجلب البيانات بدون التأثير على الـ useEffect (تمنع الخطأ المزعج)
  const loadAyahData = async () => {
    setLoading(true);
    setIsPlaying(false);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      const randomAyahNumber = Math.floor(Math.random() * 6236) + 1;

      // 1. جلب نص الآية
      const baseData = await quranApi.getAyah(randomAyahNumber);

      // 2. جلب التفسير الميسر
      const tafsirText = await quranApi.getTafsir(
        baseData.surahNumber,
        baseData.ayahInSurah,
      );

      // 3. جلب طريقة العمل وهدايات الآية من تفسير المختصر ديناميكياً
      const actionText = await quranApi.getActionFromAyah(
        baseData.surahNumber,
        baseData.ayahInSurah,
      );

      setAyahData({
        text: baseData.text,
        surahName: baseData.surahName,
        surahNumber: baseData.surahNumber,
        ayahInSurah: baseData.ayahInSurah,
        tafsir: tafsirText,
        action: actionText,
      });
    } catch (error) {
      console.error("خطأ في جلب البيانات:", error);
    } finally {
      setLoading(false);
    }
  };

  // استدعاء آمن تماماً عند إقلاع الصفحة وبدون أي خطوط حمراء
  useEffect(() => {
    loadAyahData();
  }, []);

  // دالة مخصصة للزر السفلي "آية عشوائية"
  const fetchRandomAyah = () => {
    loadAyahData();
  };

  const handlePlayAudio = () => {
    if (!ayahData) return;

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      const sNum = String(ayahData.surahNumber).padStart(3, "0");
      const aNum = String(ayahData.ayahInSurah).padStart(3, "0");

      const audioUrl = `https://everyayah.com/data/${currentReciter}/${sNum}${aNum}.mp3`;

      audioRef.current = new Audio(audioUrl);
      audioRef.current
        .play()
        .catch((err) => console.error("خطأ في تشغيل الصوت:", err));
      setIsPlaying(true);

      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
    }
  };

  const handleReciterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentReciter(e.target.value);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen items-center justify-center bg-[#0B0F12] overflow-hidden p-6 font-sans select-none">
      <div className="absolute top-1/4 left-1/3 w-125 h-125 bg-emerald-900/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-100 h-100 bg-purple-900/15 blur-[100px] rounded-full pointer-events-none" />

      {loading ? (
        <div className="text-emerald-400 font-medium animate-pulse text-lg backdrop-blur-md bg-neutral-900/40 px-6 py-3 rounded-full border border-neutral-800">
          جاري تدبّر الآية...
        </div>
      ) : (
        ayahData && (
          <div className="w-full max-w-3xl flex flex-col gap-6 z-10 animate-fade-in">
            {/* الكرت العلوي الرئيسي */}
            <div className="relative flex flex-col md:flex-row justify-between items-center gap-6 p-8 md:p-10 rounded-3xl backdrop-blur-xl bg-neutral-950/40 border border-neutral-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="flex-1 text-right flex flex-col gap-4 w-full">
                <span className="text-xs text-neutral-500 font-sans tracking-wider bg-neutral-900/60 self-start px-3 py-1 rounded-full border border-neutral-800">
                  {ayahData.surahName} | آية {ayahData.ayahInSurah}
                </span>

                {/* خط المصحف مع تباعد سطور ممتاز يبرز التشكيل بوضوح */}
                <h1
                  style={{ fontFamily: "'Amiri Quran', serif" }}
                  className="text-3xl md:text-4xl font-normal text-neutral-100 leading-[2.2] text-right drop-shadow-[0_2px_15px_rgba(255,255,255,0.1)] py-2"
                >
                  {ayahData.text}
                </h1>
                {/* نص التفسير English */}
              </div>

              {/* زر التشغيل والموجات الصوتية */}
              <div className="flex flex-col items-center justify-center min-w-35">
                <button
                  onClick={handlePlayAudio}
                  className="group relative flex flex-col items-center justify-center w-28 h-28 rounded-full bg-linear-to-br from-neutral-800 to-neutral-950 border border-neutral-700/30 shadow-[inset_0_4px_6px_rgba(0,0,0,0.6),_0_10px_20px_rgba(0,0,0,0.4)] hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  <div className="flex items-center gap-1 h-6 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={`w-0.75 bg-emerald-400 rounded-full transition-all duration-300 ${
                          isPlaying
                            ? "animate-bounce"
                            : "h-3 bg-neutral-500 group-hover:bg-neutral-400"
                        }`}
                        style={{
                          animationDelay: isPlaying ? `${i * 0.15}s` : "0s",
                          height: isPlaying ? "24px" : undefined,
                        }}
                      />
                    ))}
                  </div>

                  <svg
                    className={`w-4 h-4 transition-colors ${isPlaying ? "text-emerald-400" : "text-neutral-400 group-hover:text-neutral-200"}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* كرت التفسير الميسر */}
            <div className="p-6 md:p-8 rounded-3xl backdrop-blur-xl bg-neutral-950/20 border border-neutral-800/30 shadow-lg flex flex-col gap-6">
              <div className="text-right">
                <h3 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2">
                  التفسير الميسر
                </h3>
                <p className="text-sm md:text-base text-neutral-300 font-light leading-relaxed">
                  {ayahData.tafsir}
                </p>
              </div>
            </div>

            {/* الكرت الجديد المطور: طريقة العمل بالآية وهداياتها */}
            <div className="p-6 md:p-8 rounded-3xl backdrop-blur-xl bg-linear-to-br from-emerald-950/10 to-neutral-950/40 border border-emerald-500/10 shadow-lg flex flex-col gap-3 text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  من هدايات الآية والعمل بها
                </h3>
              </div>

              <p className="text-sm md:text-base text-neutral-200 font-light leading-relaxed">
                {ayahData.action}
              </p>
            </div>

            {/* كرت التحكم وقائمة القراء */}
            <div className="p-6 md:p-8 rounded-3xl backdrop-blur-xl bg-neutral-950/20 border border-neutral-800/30 shadow-lg flex flex-col gap-6">
              <div className="h-px bg-neutral-800/50 w-full" />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <select
                    value={currentReciter}
                    onChange={handleReciterChange}
                    className="px-4 py-2.5 rounded-xl bg-neutral-900/80 text-sm font-medium text-neutral-300 border border-neutral-800 focus:outline-none focus:border-emerald-500/50 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] text-right"
                  >
                    {RECITERS.map((reciter) => (
                      <option
                        key={reciter.id}
                        value={reciter.id}
                        className="bg-neutral-950 text-neutral-300"
                      >
                        {reciter.name}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-neutral-500">: القارئ</span>
                </div>

                <button
                  onClick={fetchRandomAyah}
                  className="px-6 py-2.5 rounded-xl bg-linear-to-r from-emerald-600/20 to-emerald-500/10 hover:from-emerald-600/30 hover:to-emerald-500/20 text-sm font-medium text-emerald-400 border border-emerald-500/30 shadow-[0_4px_12px_rgba(16,185,129,0.1)] hover:text-emerald-300 transition-all duration-200"
                >
                  آية عشوائية 
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
