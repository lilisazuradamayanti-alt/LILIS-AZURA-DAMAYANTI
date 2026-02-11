
import React, { useState } from 'react';
import { Doctor } from '../types';
import { DOCTOR_SPECIALIZATIONS } from '../constants';

interface DoctorFormProps {
  initialData?: Doctor;
  onSave: (doctor: Doctor) => void;
  onCancel: () => void;
}

const DoctorForm: React.FC<DoctorFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Doctor>>(
    initialData || {
      name: '',
      specialization: DOCTOR_SPECIALIZATIONS[0]
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData as Doctor,
      id: formData.id || Math.random().toString(36).substr(2, 9)
    });
  };

  return (
    <div className="fixed inset-0 bg-blue-100 bg-opacity-40 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-[3rem] w-full max-w-md shadow-[0_30px_60px_-12px_rgba(37,99,235,0.2)] p-10 relative">
        <button onClick={onCancel} className="absolute top-8 right-8 text-slate-300 hover:text-blue-500 text-2xl font-black">×</button>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-800">
            {initialData ? 'Ubah Profil Dokter' : 'Tambah Dokter Baru'}
          </h2>
          <p className="text-slate-400 font-medium text-sm">Mari kembangkan tim hebat kita!</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Nama & Gelar</label>
            <input
              required
              type="text"
              placeholder="dr. John Doe, Sp.PD"
              className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Spesialisasi</label>
            <select
              required
              className="w-full rounded-2xl border-2 border-slate-50 bg-slate-50 px-6 py-4 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700 appearance-none"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.5rem center', backgroundSize: '1.25rem' }}
              value={formData.specialization}
              onChange={e => setFormData({ ...formData, specialization: e.target.value })}
            >
              {DOCTOR_SPECIALIZATIONS.map((spec) => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3 pt-6">
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-500 text-white font-black rounded-[1.5rem] shadow-xl shadow-blue-100 hover:scale-105 transition-all active:scale-95"
            >
              Simpan Profil
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full py-4 rounded-[1.5rem] text-slate-400 font-bold hover:bg-slate-50 transition-all active:scale-95"
            >
              Kembali
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorForm;
