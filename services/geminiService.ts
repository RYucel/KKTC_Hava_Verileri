import { GoogleGenAI } from "@google/genai";
import type { MonthlyData } from '../types';

export const generateWeatherAnalysis = async (weatherData: MonthlyData[], startDate: string, endDate: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY ortam değişkeni ayarlanmamış");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Sen yardımsever bir hava durumu asistanısın. Lefkoşa, Kıbrıs için ${startDate} ve ${endDate} tarihleri arasındaki aylık hava durumu verilerine dayanarak, kısa ve bilgilendirici bir özet sun.
    Veri, her bir nesnenin belirli bir ay ve yılı temsil ettiği bir JSON dizi formatındadır.
    
    Özetin şunları içermelidir:
    1.  Verilerin tarih aralığını belirten kısa bir giriş cümlesiyle başla.
    2.  En yüksek ortalama sıcaklığa sahip ayı (yılıyla birlikte) belirt.
    3.  En düşük ortalama sıcaklığa sahip ayı (yılıyla birlikte) belirt.
    4.  En fazla yağışın (toplam yağış) olduğu ayı (yılıyla birlikte) belirt.
    5.  Hiç yağış olmayan aylardan bahset.
    6.  Verilerde gözlemlenen iklim düzeni hakkında kısa bir genel gözlemle bitir.
    
    Önemli bulguları madde işaretli liste gibi okunaklı bir formatta sun. Tonunu samimi ve bilgilendirici tut. Yanıtın Türkçe olmalı.
    
    Veri:
    ${JSON.stringify(weatherData, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini ile analiz oluşturulurken hata oluştu:", error);
    throw new Error("Gemini API'sinden analiz alınamadı.");
  }
};