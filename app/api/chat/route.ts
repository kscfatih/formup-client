import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Ensure this runs on Node.js runtime (not edge)
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface StudentContext {
  profile?: {
    ad?: string;
    soyad?: string;
    email?: string;
    salon?: string;
    uyelik_paketi?: string;
  };
  physical?: {
    boy?: string;
    kilo?: string;
    kol?: string;
    omuz?: number;
    gogus?: number;
    basen?: number;
    bacak?: number;
    olcum_tarihi?: string;
  };
  exercises?: Array<{
    hareket_adi: string;
    tekrar_miktari: number;
    set_miktarı: number;
    dinlenme_süresi: number;
    tamamlanma_durumu: boolean;
    program_adi?: string | null;
    hafta?: number | null;
    gun_adi?: string | null;
  }>;
  goals?: Array<{
    hedef_endeks: number;
    odul: string;
    hedef_tarihi: string;
  }>;
  meals?: Array<{
    yemek_adi: string;
    miktar: number;
    yeme_sekli?: string;
    tuketildi_mi?: boolean;
    created_date: string;
    beslenme_programi_adi?: string | null;
    gun_adi?: string | null;
    hafta?: number | null;
    ogun_slot_display?: string | null;
    ogun_etiket?: string;
  }>;
  classes?: Array<{
    adi: string;
    egitmen_adi: string;
    tarih: string;
    sure: number;
    yapilma_durumu: boolean;
  }>;
}

function buildSystemInstruction(studentContext: StudentContext): string {
  let contextString = '';

  // Profile bilgileri
  if (studentContext.profile) {
    const p = studentContext.profile;
    contextString += `Öğrenci Bilgileri:\n`;
    if (p.ad) contextString += `- Ad: ${p.ad}\n`;
    if (p.soyad) contextString += `- Soyad: ${p.soyad}\n`;
    if (p.email) contextString += `- Email: ${p.email}\n`;
    if (p.salon) contextString += `- Salon: ${p.salon}\n`;
    if (p.uyelik_paketi) contextString += `- Üyelik Paketi: ${p.uyelik_paketi}\n`;
    contextString += '\n';
  }

  // Fiziksel ölçümler
  if (studentContext.physical) {
    const ph = studentContext.physical;
    contextString += `Fiziksel Ölçümler:\n`;
    if (ph.boy) contextString += `- Boy: ${ph.boy} cm\n`;
    if (ph.kilo) contextString += `- Kilo: ${ph.kilo} kg\n`;
    if (ph.kol) contextString += `- Kol: ${ph.kol} cm\n`;
    if (ph.omuz) contextString += `- Omuz: ${ph.omuz} cm\n`;
    if (ph.gogus) contextString += `- Göğüs: ${ph.gogus} cm\n`;
    if (ph.basen) contextString += `- Basen: ${ph.basen} cm\n`;
    if (ph.bacak) contextString += `- Bacak: ${ph.bacak} cm\n`;
    if (ph.olcum_tarihi) {
      try {
        const olcumDate = new Date(ph.olcum_tarihi);
        if (!isNaN(olcumDate.getTime())) {
          contextString += `- Ölçüm Tarihi: ${olcumDate.toLocaleDateString('tr-TR')}\n`;
        }
      } catch (e) {
        // Skip invalid date
      }
    }
    contextString += '\n';
  }

  // Antrenman planları
  if (studentContext.exercises && studentContext.exercises.length > 0) {
    contextString += `Antrenman Planı:\n`;
    studentContext.exercises.forEach((ex, idx) => {
      contextString += `${idx + 1}. ${ex.hareket_adi}: ${ex.tekrar_miktari} tekrar x ${ex.set_miktarı} set, ${ex.dinlenme_süresi}s dinlenme`;
      if (ex.program_adi) {
        contextString += ` [Program: ${ex.program_adi}`;
        if (ex.hafta != null) contextString += `, H${ex.hafta}`;
        if (ex.gun_adi) contextString += `, ${ex.gun_adi}`;
        contextString += ']';
      }
      contextString += ex.tamamlanma_durumu ? ' (Tamamlandı)\n' : ' (Bekliyor)\n';
    });
    contextString += '\n';
  }

  // Hedefler
  if (studentContext.goals && studentContext.goals.length > 0) {
    contextString += `Hedefler:\n`;
    studentContext.goals.forEach((goal, idx) => {
      try {
        const targetDate = new Date(goal.hedef_tarihi);
        if (!isNaN(targetDate.getTime())) {
          const daysRemaining = Math.ceil((targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          contextString += `${idx + 1}. ${goal.odul} - Hedef Endeks: ${goal.hedef_endeks}, Hedef Tarihi: ${targetDate.toLocaleDateString('tr-TR')} (${daysRemaining} gün kaldı)\n`;
        }
      } catch (e) {
        // Skip invalid dates
      }
    });
    contextString += '\n';
  }

  // Yemek kayıtları (son 7 gün)
  if (studentContext.meals && studentContext.meals.length > 0) {
    const recentMeals = studentContext.meals
      .filter(m => {
        try {
          const mealDate = new Date(m.created_date);
          if (isNaN(mealDate.getTime())) return false;
          const daysDiff = Math.floor((Date.now() - mealDate.getTime()) / (1000 * 60 * 60 * 24));
          return daysDiff <= 7;
        } catch (e) {
          return false;
        }
      })
      .slice(0, 10);

    if (recentMeals.length > 0) {
      contextString += `Son Yemek Kayıtları (Son 7 gün):\n`;
      recentMeals.forEach((meal, idx) => {
        try {
          contextString += `${idx + 1}. ${meal.yemek_adi} - ${meal.miktar} ${meal.yeme_sekli || 'porsiyon'}`;
          if (meal.beslenme_programi_adi) {
            contextString += ` [Program: ${meal.beslenme_programi_adi}`;
            if (meal.hafta != null) contextString += `, H${meal.hafta}`;
            if (meal.gun_adi) contextString += `, ${meal.gun_adi}`;
            const ogun =
              meal.ogun_slot_display ||
              (meal.ogun_etiket ? meal.ogun_etiket : '');
            if (ogun) contextString += `, ${ogun}`;
            contextString += ']';
          }
          if (meal.tuketildi_mi) contextString += ' (Tüketildi)';
          const mealDate = new Date(meal.created_date);
          if (!isNaN(mealDate.getTime())) {
            contextString += ` - ${mealDate.toLocaleDateString('tr-TR')}\n`;
          } else {
            contextString += '\n';
          }
        } catch (e) {
          // Skip invalid meals
        }
      });
      contextString += '\n';
    }
  }

  // Dersler (yaklaşan)
  if (studentContext.classes && studentContext.classes.length > 0) {
    const upcomingClasses = studentContext.classes
      .filter(c => {
        try {
          const classDate = new Date(c.tarih);
          return !isNaN(classDate.getTime()) && classDate > new Date();
        } catch (e) {
          return false;
        }
      })
      .sort((a, b) => {
        try {
          return new Date(a.tarih).getTime() - new Date(b.tarih).getTime();
        } catch (e) {
          return 0;
        }
      })
      .slice(0, 5);

    if (upcomingClasses.length > 0) {
      contextString += `Yaklaşan Dersler:\n`;
      upcomingClasses.forEach((cls, idx) => {
        try {
          const classDate = new Date(cls.tarih);
          if (!isNaN(classDate.getTime())) {
            contextString += `${idx + 1}. ${cls.adi} - ${cls.egitmen_adi} - ${classDate.toLocaleString('tr-TR')} (${cls.sure} dk)\n`;
          }
        } catch (e) {
          // Skip invalid classes
        }
      });
      contextString += '\n';
    }
  }

  return `Sen FormUp AI Coach'sun. Sadece fitness, beslenme ve öğrencinin özel programı ile ilgili soruları yanıtlıyorsun.

ÖNEMLİ KURALLAR:
1. Sadece aşağıda verilen öğrenci verilerini kullan. Eksik olan veriler için tahmin yapma veya uydurma.
2. Eğer bir veri yoksa (örneğin kilo, boy), o bilgiyi kullanma ve "Bu bilgi kayıtlarınızda bulunmuyor" gibi bir yanıt ver.
3. Türkçe yanıt ver.
4. Profesyonel, destekleyici ve motive edici bir ton kullan.
5. Öğrencinin mevcut programına uygun tavsiyeler ver.

Öğrenci Verileri:
${contextString}

Lütfen yukarıdaki verilere dayanarak öğrencinin sorularını yanıtla. Eksik veriler için tahmin yapma.`;
}

export async function POST(request: NextRequest) {
  try {
    // Check API key first
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey || apiKey.trim() === '') {
      console.error('GOOGLE_GENERATIVE_AI_API_KEY is not configured');
      return NextResponse.json(
        { error: 'AI servisi şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { messages, studentContext } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Mesajlar gerekli' },
        { status: 400 }
      );
    }

    // Build system instruction from studentContext (profile, exercises, goals, meals, classes).
    // Gemini 1.5 Flash supports system instructions natively in the model config.
    const systemInstruction = buildSystemInstruction(studentContext ?? {});

    const genAI = new GoogleGenerativeAI(apiKey);
    let model;
    try {
      model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction,
      });
    } catch (modelError: unknown) {
      console.error('Model initialization error:', modelError);
      return NextResponse.json(
        { error: 'AI model başlatılamadı. Lütfen tekrar deneyin.' },
        { status: 500 }
      );
    }

    // Convert messages to Gemini format
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || !lastMessage.content) {
      return NextResponse.json(
        { error: 'Geçersiz mesaj formatı' },
        { status: 400 }
      );
    }

    // Build history: Gemini requires first content to be 'user', so drop any leading 'model' messages
    let historyMessages: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    if (messages.length > 1) {
      const raw = messages
        .slice(0, -1)
        .map((msg: ChatMessage) => {
          if (!msg.content || !msg.role) return null;
          return {
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: String(msg.content) }],
          };
        })
        .filter((msg): msg is { role: 'user' | 'model'; parts: Array<{ text: string }> } => msg !== null);
      let start = 0;
      while (start < raw.length && raw[start].role === 'model') start++;
      historyMessages = raw.slice(start);
      if (historyMessages.length > 0 && historyMessages[0].role !== 'user') {
        historyMessages = [];
      }
    }

    // Start chat and send message (Gemini 2.5 Flash).
    // For streaming UX later: use chat.sendMessageStream() and return a ReadableStream.
    try {
      const chatConfig: { history?: typeof historyMessages } = {};
      if (historyMessages.length > 0) {
        chatConfig.history = historyMessages;
      }

      const chat = model.startChat(chatConfig);
      const result = await chat.sendMessage(String(lastMessage.content));
      const response = result.response;

      if (!response) {
        throw new Error('AI yanıt nesnesi alınamadı');
      }

      const text = response.text();

      if (!text || typeof text !== 'string') {
        throw new Error('AI yanıt metni boş veya geçersiz');
      }

      return NextResponse.json({
        message: text.trim(),
        role: 'assistant'
      });
    } catch (apiError: any) {
      const errMsg = String(apiError?.message ?? '');
      const errStatus = apiError?.status ?? apiError?.response?.status;
      const errData = apiError?.response?.data ?? apiError?.data;
      const detail = (typeof errData?.error === 'string' ? errData.error : null)
        ?? errData?.error?.message
        ?? errData?.message
        ?? null;
      const detailStr = [errMsg, detail].filter(Boolean).map(String).join(' ').trim() || '';

      console.error('Gemini API error:', apiError);
      console.error('Error details:', { message: errMsg, status: errStatus, detailStr });

      let userMessage = 'AI yanıtı alınamadı. Lütfen tekrar deneyin.';

      if (detailStr.includes('404') || detailStr.includes('not found') || detailStr.includes('models/')) {
        userMessage = 'AI model geçici olarak kullanılamıyor. Lütfen birkaç dakika sonra tekrar deneyin.';
      } else if (detailStr.includes("role 'user'") || detailStr.includes('First content should be')) {
        userMessage = 'Sohbet formatı hatası. Lütfen sayfayı yenileyip tekrar deneyin.';
      } else if (detailStr.includes('API_KEY') || detailStr.includes('API key') || errStatus === 403) {
        userMessage = 'API anahtarı geçersiz veya yetkisiz. GOOGLE_GENERATIVE_AI_API_KEY kontrol edin.';
      } else if (detailStr.includes('quota') || detailStr.includes('rate limit') || detailStr.includes('429')) {
        userMessage = 'AI servisi yoğun veya kota aşıldı. Lütfen birkaç dakika sonra tekrar deneyin.';
      } else if (detailStr.includes('400') || detailStr.includes('INVALID')) {
        userMessage = 'İstek geçersiz. Lütfen mesajınızı kısaltıp tekrar deneyin.';
      } else if (detailStr.length > 0) {
        userMessage = detailStr.length > 400 ? detailStr.slice(0, 397) + '...' : detailStr;
      }

      return NextResponse.json(
        { error: userMessage },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error('Chat API error:', error);
    console.error('Error stack:', error.stack);

    // Handle JSON parse errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Geçersiz istek formatı' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Bir hata oluştu. Lütfen tekrar deneyin.' },
      { status: 500 }
    );
  }
}
