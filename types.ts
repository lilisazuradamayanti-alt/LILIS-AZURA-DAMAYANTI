
export interface Vitals {
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  spO2: number;
}

export interface VisitNote {
  id: string;
  date: string;
  note: string;
}

export interface Patient {
  id: string;
  name: string;
  medicalRecordNumber: string;
  age: string;
  weight?: string;
  height?: string;
  gender: 'Laki-laki' | 'Perempuan';
  roomNumber: string;
  condition: string;
  visitInstructions: string;
  visitSummary?: string; // Menyimpan ringkasan visite terbaru (untuk kompatibilitas)
  visitHistory: VisitNote[]; // Menyimpan semua riwayat visite
  vitals: Vitals;
  allergies: string[];
  medications: string[];
  doctorId: string;
  lastUpdate: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
}

export type ViewType = 'dashboard' | 'patients' | 'doctors';
