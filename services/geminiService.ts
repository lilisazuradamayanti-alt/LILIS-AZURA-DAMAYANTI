
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Patient } from "../types";

// Always initialize GoogleGenAI with the API key from process.env.API_KEY inside the functions.
// This ensures that any changes to the API key context (e.g. from user selection) are captured.

export async function analyzePatientCondition(patient: Patient): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Analisislah kondisi pasien berikut sebagai asisten dokter:
        Nama: ${patient.name} (No. RM: ${patient.medicalRecordNumber})
        Usia: ${patient.age}
        Fisik: BB ${patient.weight || '-'} kg, TB ${patient.height || '-'} cm
        Tanda Vital: BP ${patient.vitals.bloodPressure}, HR ${patient.vitals.heartRate}, Temp ${patient.vitals.temperature}°C, SpO2 ${patient.vitals.spO2}%
        Kondisi: ${patient.condition}
        Riwayat Alergi: ${patient.allergies.join(', ') || 'Tidak ada'}
        Obat yang Digunakan: ${patient.medications.join(', ') || 'Tidak ada'}
        
        Berikan ringkasan singkat dalam bahasa Indonesia yang mencakup:
        1. Status stabilitas pasien saat ini.
        2. Hal-hal penting yang perlu diperhatikan dokter saat visite (termasuk pertimbangan BB/TB jika relevan).
        3. Potensi interaksi obat atau risiko alergi jika ada.
      `,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });

    return response.text || "Gagal mendapatkan analisis AI.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Layanan analisis AI sedang tidak tersedia.";
  }
}

export async function generateVisitSummary(patient: Patient): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        Buatlah Catatan Ringkasan Visite (Visit Note) profesional untuk pasien berikut:
        Nama: ${patient.name} (No. RM: ${patient.medicalRecordNumber})
        Usia: ${patient.age}
        Fisik: BB ${patient.weight || '-'} kg, TB ${patient.height || '-'} cm
        Tanda Vital: BP ${patient.vitals.bloodPressure}, HR ${patient.vitals.heartRate}, Temp ${patient.vitals.temperature}°C, SpO2 ${patient.vitals.spO2}%
        Kondisi Klinis: ${patient.condition}
        Obat-obatan Saat Ini: ${patient.medications.join(', ') || 'Tidak ada'}
        Alergi: ${patient.allergies.join(', ') || 'Tidak ada'}

        Format catatan harus rapi dengan struktur:
        - RINGKASAN SUBJEKTIF/OBJEKTIF (Singkat)
        - ASESMEN (Analisis kondisi saat ini)
        - RENCANA TINDAK LANJUT (Saran tindakan medis selanjutnya)
        
        Gunakan bahasa Indonesia yang formal namun mudah dipahami oleh tenaga medis.
      `,
      config: {
        temperature: 0.5
      }
    });

    return response.text || "Gagal membuat catatan visite.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Maaf, sistem sedang mengalami kendala saat membuat catatan visite.";
  }
}
