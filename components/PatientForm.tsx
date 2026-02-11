
import React, { useState } from 'react';
import { Patient, Vitals, Doctor } from '../types';

interface PatientFormProps {
  initialData?: Patient;
  doctors: Doctor[];
  onSave: (patient: Patient) => void;
  onCancel: () => void;
}

const PatientForm: React.FC<PatientFormProps> = ({ initialData, doctors, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Patient>>(
    initialData || {
      name: '',
      medicalRecordNumber: '',
      age: '',
      weight: '',
      height: '',
      gender: 'Laki-laki',
      roomNumber: '',
      condition: '',
      visitInstructions: '',
      doctorId: doctors[0]?.id || '',
      vitals: {
        bloodPressure: '120/80',
        heartRate: 80,
        temperature: 36.5,
        respiratoryRate: 18,
        spO2: 98
      },
      allergies: [],
      medications: [],
      visitHistory: []
    }
  );

  const [tempAllergy, setTempAllergy] = useState('');
  const [tempMed, setTempMed] = useState('');

  const handleVitalsChange = (field: keyof Vitals, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      vitals: { ...prev.vitals!, [field]: value }
    }));
  };

  const addItem = (type: 'allergies' | 'medications', val: string, setVal: (v: string) => void) => {
    if (val.trim()) {
      setFormData(prev => ({
        ...prev,
        [type]: [...(prev[type] || []), val.trim()]
      }));
      setVal('');
    }
  };

  const removeItem = (type: 'allergies' | 'medications', index: number) => {
    setFormData(prev => ({
      ...prev,
      [type]: (prev[type] || []).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData as Patient,
      id: formData.id || Math.random().toString(36).substr(2, 9),
      visitHistory: formData.visitHistory || [],
      lastUpdate: new Date().toISOString()
    });
  };

  return (
    <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl p-8 md:p-12">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-800">
              {initialData ? 'Edit Data Pasien' : 'Tambah Pasien Baru'}
            </h2>
            <p className="text-slate-400 font-bold mt-1">Lengkapi rekam medis digital dengan teliti.</p>
          </div>
          <button onClick={onCancel} className="text-slate-300 hover:text-rose-500 text-3xl font-black transition-colors">×</button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Identitas Section */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
              Identitas & DPJP
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">No. Rekam Medis</label>
                  <input required type="text" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-blue-600" value={formData.medicalRecordNumber} onChange={e => setFormData({...formData, medicalRecordNumber: e.target.value})} placeholder="Contoh: RM-001" />
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Nomor Kamar</label>
                  <input required type="text" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.roomNumber} onChange={e => setFormData({...formData, roomNumber: e.target.value})} placeholder="Misal: Melati 102" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Nama Lengkap Pasien</label>
                <input required type="text" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nama Pasien..." />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Usia Pasien</label>
                  <input required type="text" placeholder="45 th" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">BB (kg)</label>
                  <input type="text" placeholder="70" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">TB (cm)</label>
                  <input type="text" placeholder="170" className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Gender</label>
                  <select className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})}>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">DPJP</label>
                  <select required className="w-full bg-blue-50 border-2 border-blue-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-300 focus:outline-none transition-all font-bold text-blue-700" value={formData.doctorId} onChange={e => setFormData({...formData, doctorId: e.target.value})}>
                    <option value="" disabled>Pilih Dokter...</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Kondisi Klinis Pasien</label>
                <textarea rows={3} className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700 italic" value={formData.condition} onChange={e => setFormData({...formData, condition: e.target.value})} placeholder="Jelaskan kondisi pasien saat ini..." />
              </div>
            </div>
          </div>

          {/* Medis Section */}
          <div className="space-y-8">
            <h3 className="text-sm font-black text-rose-400 uppercase tracking-[0.2em] flex items-center gap-2">
              Tanda Vital & Pengobatan
            </h3>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-6 rounded-[2rem] border-2 border-slate-100 shadow-inner">
               <div className="col-span-2"><h4 className="text-[9px] font-black text-slate-400 uppercase mb-2">Monitor Vitalitas</h4></div>
               <div>
                  <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">TD (mmHg)</label>
                  <input type="text" className="w-full bg-white rounded-xl px-4 py-2 font-black text-center text-blue-600 focus:ring-2 ring-blue-100" value={formData.vitals?.bloodPressure} onChange={e => handleVitalsChange('bloodPressure', e.target.value)} />
               </div>
               <div>
                  <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">HR (bpm)</label>
                  <input type="number" className="w-full bg-white rounded-xl px-4 py-2 font-black text-center text-rose-600 focus:ring-2 ring-rose-100" value={formData.vitals?.heartRate} onChange={e => handleVitalsChange('heartRate', parseInt(e.target.value) || 0)} />
               </div>
               <div>
                  <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">Suhu (°C)</label>
                  <input type="number" step="0.1" className="w-full bg-white rounded-xl px-4 py-2 font-black text-center text-amber-600 focus:ring-2 ring-amber-100" value={formData.vitals?.temperature} onChange={e => handleVitalsChange('temperature', parseFloat(e.target.value) || 0)} />
               </div>
               <div>
                  <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">SpO2 (%)</label>
                  <input type="number" className="w-full bg-white rounded-xl px-4 py-2 font-black text-center text-indigo-600 focus:ring-2 ring-indigo-100" value={formData.vitals?.spO2} onChange={e => handleVitalsChange('spO2', parseInt(e.target.value) || 0)} />
               </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Riwayat Alergi</label>
                <div className="flex gap-2">
                  <input type="text" className="flex-1 bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm focus:outline-none focus:ring-2 ring-blue-100" value={tempAllergy} onChange={e => setTempAllergy(e.target.value)} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addItem('allergies', tempAllergy, setTempAllergy))} placeholder="Contoh: Udang, Amoxicillin" />
                  <button type="button" onClick={() => addItem('allergies', tempAllergy, setTempAllergy)} className="bg-blue-500 text-white px-4 py-2 rounded-xl font-black text-xs">Tambah</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.allergies?.map((a, i) => (
                    <span key={i} className="bg-rose-50 text-rose-500 px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 border border-rose-100">
                      {a} <button type="button" onClick={() => removeItem('allergies', i)} className="hover:text-rose-700">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Obat-obatan yang Digunakan</label>
                <div className="flex gap-2">
                  <input type="text" className="flex-1 bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm focus:outline-none focus:ring-2 ring-blue-100" value={tempMed} onChange={e => setTempMed(e.target.value)} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addItem('medications', tempMed, setTempMed))} placeholder="Contoh: Candesartan 8mg" />
                  <button type="button" onClick={() => addItem('medications', tempMed, setTempMed)} className="bg-emerald-500 text-white px-4 py-2 rounded-xl font-black text-xs">Tambah</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.medications?.map((m, i) => (
                    <span key={i} className="bg-emerald-50 text-emerald-500 px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 border border-emerald-100">
                      {m} <button type="button" onClick={() => removeItem('medications', i)} className="hover:text-emerald-700">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-full flex justify-end gap-4 mt-8 pt-8 border-t-2 border-slate-50">
             <button type="button" onClick={onCancel} className="px-10 py-4 text-slate-400 font-black hover:text-slate-600">Batal</button>
             <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white px-12 py-4 rounded-[1.5rem] font-black shadow-xl shadow-blue-200 hover:scale-105 active:scale-95 transition-all">Simpan Rekam Medis</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
