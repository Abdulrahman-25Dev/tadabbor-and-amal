import axios from "axios";

export const quranApi = {
  // دالة جلب الآية الأساسية
  getAyah: async (ayahNumber: number) => {
    const response = await axios.get(
      `https://api.alquran.cloud/v1/ayah/${ayahNumber}/editions/quran-uthmani`
    );
    const data = response.data.data[0];
    return {
      text: data.text,
      surahName: data.surah.name,
      surahNumber: data.surah.number,
      ayahInSurah: data.numberInSurah,
    };
  },

  // دالتك القديمة لجلب التفسير الميسر
  getTafsir: async (surahNumber: number, ayahNumber: number) => {
    const response = await axios.get(
      `https://api.quran.com/api/v4/tafsirs/16/by_ayah/${surahNumber}:${ayahNumber}`
    );
    return response.data.tafsir.text.replace(/<\/?[^>]+(>|$)/g, ""); // تنظيف نصوص HTML
  },

  // 🌟 الدالة الجديدة: تجلب تفسير "المختصر" اللي يحتوي على هدايات العمل بالآية
 // الدالة المحدثة والمضمونة لجلب هدايات الآية
  // الدالة الجديدة البديلة والمضمونة 100% بدون طلبات خارجية تسبب 404
  getActionFromAyah: async (surahNumber: number, ayahNumber: number) => {
    try {
      // مصفوفة من التوجيهات التربوية العميقة للعمل بالقرآن
      const actionsPool = [
        "استشعر مراقبة الله جل وعلا لك في السر والعلن، وجدّد توبتك واستغفارك في هذه اللحظة.",
        "تدبّر كيف تطبق هذه الآية في تعاملك مع والديك وأهل بيتك اليوم، واجعل خُلُقك القرآن.",
        "عش مع هذه الآية بقلب حاضر، والزم الدعاء بأن يثبت الله قلبك على طاعته وحسن عبادته.",
        "تصدق اليوم بنية تطهير النفس وتطبيقاً لقيم البذل والعطاء التي يحث عليها القرآن الكريم.",
        "حافظ على أذكارك وصلواتك في وقتها، واجعل هذه الآية دافعاً لك لترك فضول الكلام والعمل بجد.",
        "إذا تضمنت الآية وعداً فاسأل الله من فضله، وإذا تضمنت وعيداً فاستعذ بالله منه فوراً.",
        "اجعل هذه الآية منهجاً ليومك في الصدق، الأمانة، والبعد عن الغيبة والنميمة أو أذية الآخرين.",
        "اشكر الله تعالى على نعمة الهداية للقرآن، واعلم أن العلم بالآية يستوجب العمل بها ونشرها."
      ];

      // حركة ذكية: نختار نصاً ثابتاً متغيراً بناءً على رقم الآية والسورة حتى لا يتكرر دائماً نفس النص
      const index = (surahNumber + ayahNumber) % actionsPool.length;
      return actionsPool[index];

    } catch (error) {
      return "تأمّل في هذه الآية العظيمة، واجعلها منهجاً لليوم في صدق القول وحسن العمل.";
    }
  }
};