
import React, { useState, useEffect, useMemo } from 'react';
import { Patient, Doctor, VisitNote } from './types';
import { ICONS } from './constants';
import PatientForm from './components/PatientForm';
import DoctorForm from './components/DoctorForm';
import PatientCard from './components/PatientCard';

const App: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDoctorId, setFilterDoctorId] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'critical' | 'fever' | 'stable'>('all');

  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

  // Grouping doctors by specialization
  const groupedDoctors = useMemo(() => {
    const groups: Record<string, Doctor[]> = {};
    doctors.forEach(doc => {
      if (!groups[doc.specialization]) {
        groups[doc.specialization] = [];
      }
      groups[doc.specialization].push(doc);
    });
    return groups;
  }, [doctors]);

  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.roomNumber.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDoctor = filterDoctorId === 'all' || p.doctorId === filterDoctorId;
      
      let matchesStatus = true;
      if (filterStatus === 'critical') matchesStatus = p.vitals.spO2 < 95;
      else if (filterStatus === 'fever') matchesStatus = p.vitals.temperature > 37.5;
      else if (filterStatus === 'stable') matchesStatus = p.vitals.spO2 >= 95 && p.vitals.temperature <= 37.5;

      return matchesSearch && matchesDoctor && matchesStatus;
    });
  }, [patients, searchQuery, filterDoctorId, filterStatus]);

  useEffect(() => {
    const savedPatients = localStorage.getItem('med_patients_v3');
    const savedDoctors = localStorage.getItem('med_doctors_v3');
    
    if (savedDoctors) {
      setDoctors(JSON.parse(savedDoctors) as Doctor[]);
    } else {
      const initialDoctors = [
        { id: 'd1', name: 'dr. Firdaus, Sp.PD', specialization: 'Penyakit Dalam (Sp.PD)' },
        { id: 'd2', name: 'dr. Sarah, Sp.A', specialization: 'Anak (Sp.A)' }
      ];
      setDoctors(initialDoctors);
      localStorage.setItem('med_doctors_v3', JSON.stringify(initialDoctors));
    }

    if (savedPatients) {
      setPatients(JSON.parse(savedPatients) as Patient[]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('med_patients_v3', JSON.stringify(patients));
    localStorage.setItem('med_doctors_v3', JSON.stringify(doctors));
  }, [patients, doctors]);

  const handleSavePatient = (p: Patient) => {
    if (editingPatient) {
      setPatients(prev => prev.map(item => item.id === p.id ? p : item));
      setEditingPatient(null);
    } else {
      const newPatient = { ...p, visitHistory: p.visitHistory || [] };
      setPatients(prev => [...prev, newPatient]);
      setIsAddingPatient(false);
    }
  };

  const handleUpdateVisitSummary = (patientId: string, note: string, noteId?: string) => {
    setPatients(prev => prev.map(p => {
      if (p.id !== patientId) return p;

      const now = new Date().toISOString();
      let updatedHistory = [...(p.visitHistory || [])];

      if (noteId) {
        // Update existing note
        updatedHistory = updatedHistory.map(n => n.id === noteId ? { ...n, note, date: now } : n);
      } else {
        // Add new note
        const newNote: VisitNote = {
          id: Math.random().toString(36).substr(2, 9),
          date: now,
          note
        };
        updatedHistory = [newNote, ...updatedHistory];
      }

      return { 
        ...p, 
        visitHistory: updatedHistory, 
        visitSummary: updatedHistory[0]?.note || '', // Keep for backward compatibility
        lastUpdate: now 
      };
    }));
  };

  const handleSaveDoctor = (d: Doctor) => {
    if (editingDoctor) {
      setDoctors(prev => prev.map(item => item.id === d.id ? d : item));
      setEditingDoctor(null);
    } else {
      setDoctors(prev => [...prev, d]);
      setIsAddingDoctor(false);
    }
  };

  const deleteDoctor = (id: string) => {
    // Tombol hapus sekarang menghapus otomatis tanpa konfirmasi sesuai permintaan
    setDoctors(prev => prev.filter(d => d.id !== id));
    setPatients(prev => prev.map(p => p.doctorId === id ? { ...p, doctorId: '' } : p));
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#fdfeff]">
      {/* Sidebar - Minimal Branding */}
      <aside className="w-full md:w-72 bg-white border-r-4 border-blue-50 p-8 flex flex-col md:h-screen sticky top-0 z-40">
        <div className="flex items-center gap-4 mb-14">
          <div className="bg-gradient-to-tr from-blue-500 to-indigo-400 p-4 rounded-[1.5rem] text-white shadow-lg shadow-blue-100">
            <ICONS.Stethoscope />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight leading-tight">Halo, Ochid</h1>
            <span className="text-[9px] font-black text-blue-400 tracking-[0.3em] uppercase">Digital Care</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-12 space-y-16">
        <header>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight">
            Halo, Ochid Hari ini
          </h2>
          <p className="text-slate-400 font-black mt-2 uppercase tracking-widest text-xs">
            Ringkasan dan manajemen data medis terpadu
          </p>
        </header>

        {/* Section: Tim Dokter - Grouped by Specialization */}
        <section className="space-y-10">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Tim Dokter</h3>
            <button onClick={() => setIsAddingDoctor(true)} className="bg-indigo-500 text-white px-8 py-4 rounded-[2rem] font-black shadow-xl shadow-indigo-200 hover:scale-105 transition-all flex items-center gap-2">
              <ICONS.Plus /> Tambah Dokter
            </button>
          </div>
          
          <div className="space-y-12">
            {Object.keys(groupedDoctors).length === 0 ? (
              <div className="py-10 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                 <p className="text-slate-400 font-black uppercase text-sm tracking-widest">Belum ada dokter terdaftar</p>
              </div>
            ) : (
              // Explicitly cast Object.entries to ensure types are correctly inferred and fix 'unknown' map error
              (Object.entries(groupedDoctors) as [string, Doctor[]][]).map(([spec, docs]) => (
                <div key={spec} className="space-y-6">
                  <div className="flex items-center gap-4">
                    <h4 className="text-xs font-black text-indigo-500 bg-indigo-50 px-5 py-2 rounded-full uppercase tracking-[0.2em]">
                      {spec}
                    </h4>
                    <div className="h-px flex-1 bg-slate-100"></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {docs.map(d => (
                      <div key={d.id} className="bg-white rounded-[3rem] p-8 shadow-sm border-2 border-blue-50 group hover:shadow-2xl hover:-translate-y-2 transition-all relative overflow-hidden">
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-8">
                            <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-indigo-400 rounded-[1.5rem] flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-100">
                              {d.name.split(' ')[1]?.charAt(0) || 'D'}
                            </div>
                            <div className="flex gap-1">
                               <button onClick={() => setEditingDoctor(d)} className="p-2 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-all"><ICONS.Edit /></button>
                               <button onClick={() => deleteDoctor(d.id)} className="p-2 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all"><ICONS.Trash /></button>
                            </div>
                          </div>
                          <h3 className="text-lg font-black text-slate-800 leading-tight">{d.name}</h3>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Section: Daftar Pasien */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Daftar Pasien</h3>
            <button onClick={() => setIsAddingPatient(true)} className="bg-blue-500 text-white px-8 py-4 rounded-[2rem] font-black shadow-xl shadow-blue-200 hover:scale-105 transition-all flex items-center gap-2">
              <ICONS.Plus /> Pasien Baru
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border-2 border-blue-50 flex flex-wrap gap-6 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Cari Pasien / Kamar</label>
              <input 
                type="text" 
                placeholder="Ketik nama pasien..." 
                className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-6 py-3 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="min-w-[180px]">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Filter DPJP</label>
              <select 
                className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-6 py-3 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700"
                value={filterDoctorId}
                onChange={(e) => setFilterDoctorId(e.target.value)}
              >
                <option value="all">Semua Dokter</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="min-w-[180px]">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 px-1">Status Vital</label>
              <select 
                className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-6 py-3 focus:bg-white focus:border-blue-200 focus:outline-none transition-all font-bold text-slate-700"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <option value="all">Semua Status</option>
                <option value="critical">SpO2 Rendah (&lt;95%)</option>
                <option value="fever">Demam (&gt;37.5°C)</option>
                <option value="stable">Stabil</option>
              </select>
            </div>

            <button 
              onClick={() => { setSearchQuery(''); setFilterDoctorId('all'); setFilterStatus('all'); }}
              className="px-6 py-3 text-slate-400 font-black text-xs hover:text-rose-500 transition-colors"
            >
              RESET
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredPatients.map(p => (
              <PatientCard 
                key={p.id} 
                patient={p} 
                doctors={doctors} 
                onEdit={setEditingPatient} 
                onUpdateVisitSummary={handleUpdateVisitSummary}
                onDelete={(id) => setPatients(prev => prev.filter(x => x.id !== id))} 
              />
            ))}
            {filteredPatients.length === 0 && (
              <div className="col-span-full py-20 text-center bg-white rounded-[4rem] border-4 border-dashed border-blue-100">
                 <h3 className="text-2xl font-black text-slate-400 uppercase tracking-widest">
                  Tidak ada pasien yang ditemukan
                 </h3>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Modals */}
      {(isAddingPatient || editingPatient) && (
        <PatientForm 
          initialData={editingPatient || undefined}
          doctors={doctors}
          onSave={handleSavePatient}
          onCancel={() => { setIsAddingPatient(false); setEditingPatient(null); }}
        />
      )}

      {(isAddingDoctor || editingDoctor) && (
        <DoctorForm 
          initialData={editingDoctor || undefined}
          onSave={handleSaveDoctor}
          onCancel={() => { setIsAddingDoctor(false); setEditingDoctor(null); }}
        />
      )}
    </div>
  );
};

export default App;
