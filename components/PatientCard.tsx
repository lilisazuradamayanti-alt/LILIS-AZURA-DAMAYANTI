
import React, { useState } from 'react';
import { Patient, Doctor, VisitNote } from '../types';
import { ICONS } from '../constants';
import { analyzePatientCondition, generateVisitSummary } from '../services/geminiService';

interface PatientCardProps {
  patient: Patient;
  doctors: Doctor[];
  onEdit: (patient: Patient) => void;
  onUpdateVisitSummary: (patientId: string, summary: string, noteId?: string) => void;
  onDelete: (id: string) => void;
}

const PatientCard: React.FC<PatientCardProps> = ({ patient, doctors, onEdit, onUpdateVisitSummary, onDelete }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [editableVisitNote, setEditableVisitNote] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const dpjp = doctors.find(d => d.id === patient.doctorId);
  const history = patient.visitHistory || [];
  const latestNote = history[0];

  const fetchAIInsight = async () => {
    setIsLoading(true);
    setEditableVisitNote(null);
    setIsEditingNote(false);
    const result = await analyzePatientCondition(patient);
    setInsight(result);
    setIsLoading(false);
  };

  const startNewVisitManual = () => {
    setInsight(null);
    setEditableVisitNote(""); 
    setEditingNoteId(undefined);
    setIsEditingNote(true);
  };

  const startEditNote = (note: VisitNote) => {
    setInsight(null);
    setEditableVisitNote(note.note);
    setEditingNoteId(note.id);
    setIsEditingNote(true);
  };

  const generateAIVisitNote = async () => {
    setIsLoading(true);
    try {
      const result = await generateVisitSummary(patient);
      setEditableVisitNote(result);
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  const saveVisitNote = () => {
    if (editableVisitNote !== null) {
      onUpdateVisitSummary(patient.id, editableVisitNote, editingNoteId);
      setIsEditingNote(false);
      setEditableVisitNote(null);
      setEditingNoteId(undefined);
    }
  };

  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleString('id-ID', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border-2 border-blue-50 overflow-hidden hover:shadow-2xl hover:shadow-blue-100 transition-all duration-500 group relative">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-4 items-center">
            <div className={`w-4 h-4 rounded-full animate-pulse ${patient.vitals.spO2 < 95 ? 'bg-rose-400' : 'bg-emerald-400'}`}></div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-800">{patient.name}</h3>
                <span className="text-[10px] font-black bg-blue-100 text-blue-600 px-2 py-0.5 rounded-md">
                  No. RM: {patient.medicalRecordNumber}
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-3 py-1 rounded-full w-fit">Kamar {patient.roomNumber}</span>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">{patient.age}</span>
                {dpjp && (
                  <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full w-fit">
                    DPJP: {dpjp.name}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => onEdit(patient)} title="Edit Profil Pasien" className="p-2 text-blue-400 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-colors">
              <ICONS.Edit />
            </button>
            <button onClick={() => onDelete(patient.id)} title="Hapus Pasien" className="p-2 text-slate-300 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition-colors">
              <ICONS.Trash />
            </button>
          </div>
        </div>

        {/* Physical Metrics & Vitals Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
          {[
            { label: 'BB', val: `${patient.weight || '-'} kg`, color: 'slate' },
            { label: 'TB', val: `${patient.height || '-'} cm`, color: 'slate' },
            { label: 'TD', val: patient.vitals.bloodPressure, color: 'blue' },
            { label: 'HR', val: `${patient.vitals.heartRate}`, color: 'rose' },
            { label: 'Temp', val: `${patient.vitals.temperature}°`, color: 'amber' },
            { label: 'RR', val: `${patient.vitals.respiratoryRate}`, color: 'cyan' },
            { label: 'SpO2', val: `${patient.vitals.spO2}%`, color: 'indigo' }
          ].map((v, i) => (
            <div key={i} className={`bg-${v.color}-50 p-2 rounded-2xl text-center border border-${v.color}-100`}>
              <p className={`text-[8px] text-${v.color}-400 uppercase font-black tracking-widest mb-1`}>{v.label}</p>
              <p className={`text-[10px] font-black text-${v.color}-700 truncate`}>{v.val}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-[1.5rem] border-2 border-dashed border-slate-100">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span>Kondisi Pasien</span>
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">"{patient.condition}"</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div className="space-y-2">
               <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-widest ml-1">Riwayat Alergi</h4>
               <div className="flex flex-wrap gap-1">
                 {patient.allergies.length > 0 ? patient.allergies.map((a, i) => (
                   <span key={i} className="text-[9px] px-2 py-1 bg-rose-50 text-rose-500 rounded-lg border border-rose-100 font-bold">{a}</span>
                 )) : <span className="text-[9px] text-slate-300 italic ml-1">Tidak ada</span>}
               </div>
             </div>
             <div className="space-y-2">
               <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest ml-1">Obat-obatan</h4>
               <div className="flex flex-wrap gap-1">
                 {patient.medications.length > 0 ? patient.medications.map((m, i) => (
                   <span key={i} className="text-[9px] px-2 py-1 bg-emerald-50 text-emerald-500 rounded-lg border border-emerald-100 font-bold">{m}</span>
                 )) : <span className="text-[9px] text-slate-300 italic ml-1">Belum ada</span>}
               </div>
             </div>
          </div>

          {/* Latest Visit Summary Section */}
          {latestNote && !isEditingNote && !insight && (
            <div className="mt-4 space-y-3">
              <div className="bg-indigo-50/50 p-4 rounded-[1.5rem] border border-indigo-100 animate-in fade-in slide-in-from-top-2 duration-500">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                    Ringkasan Visite ({formatDate(latestNote.date)})
                  </h4>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => startEditNote(latestNote)} 
                      className="text-[9px] font-black text-indigo-600 hover:underline"
                    >
                      EDIT
                    </button>
                    {history.length > 1 && (
                      <button 
                        onClick={() => setShowHistory(!showHistory)}
                        className="text-[9px] font-black text-blue-500 hover:underline uppercase"
                      >
                        {showHistory ? 'Tutup Riwayat' : `Riwayat (${history.length - 1})`}
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line font-medium italic">"{latestNote.note}"</p>
              </div>

              {showHistory && (
                <div className="space-y-2 pl-4 border-l-2 border-slate-100 animate-in slide-in-from-left-2 duration-300">
                  {history.slice(1).map((note) => (
                    <div key={note.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[8px] font-black text-slate-400 uppercase">{formatDate(note.date)}</span>
                        <button onClick={() => startEditNote(note)} className="text-[8px] font-black text-blue-400 hover:underline">EDIT</button>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 italic">"{note.note}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-t-2 border-white space-y-3">
        {isLoading ? (
          <div className="flex justify-center items-center gap-3 py-3">
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-.3s]"></div>
             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
             <span className="text-xs font-black text-blue-500 uppercase tracking-widest">Memproses AI...</span>
          </div>
        ) : (
          <>
            {!insight && !isEditingNote && (
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={fetchAIInsight}
                  className="flex justify-center items-center gap-2 text-[10px] font-black text-blue-500 hover:text-white hover:bg-blue-500 bg-white py-3 rounded-2xl shadow-sm transition-all active:scale-95 border border-blue-100"
                >
                  <ICONS.Sparkles />
                  Analisis AI
                </button>
                <button 
                  onClick={startNewVisitManual}
                  className="flex justify-center items-center gap-2 text-[10px] font-black text-indigo-500 hover:text-white hover:bg-indigo-500 bg-white py-3 rounded-2xl shadow-sm transition-all active:scale-95 border border-indigo-100"
                >
                  <ICONS.Plus />
                  New Visit
                </button>
              </div>
            )}

            {insight && (
              <div className="bg-white p-4 rounded-2xl border-2 border-blue-100 relative shadow-inner">
                <button onClick={() => setInsight(null)} className="absolute top-2 right-2 text-slate-300 hover:text-slate-500 font-bold">×</button>
                <div className="text-[11px] leading-relaxed text-slate-600 font-medium italic">
                  <span className="text-blue-500 font-black block mb-1 uppercase tracking-widest text-[9px]">Analisis Cerdas:</span>
                  {insight}
                </div>
              </div>
            )}

            {isEditingNote && (
              <div className="bg-white p-4 rounded-2xl border-2 border-indigo-200 relative shadow-lg animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-3">
                  <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                    {!editingNoteId ? 'Visite Baru' : 'Koreksi Catatan'}
                  </h5>
                  <button 
                    onClick={generateAIVisitNote}
                    className="flex items-center gap-1 text-[9px] font-black text-blue-500 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100"
                  >
                    <ICONS.Sparkles />
                    DRAF AI
                  </button>
                </div>
                <textarea 
                  autoFocus
                  className="w-full text-[11px] leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-xl focus:outline-none focus:ring-2 ring-indigo-100 min-h-[180px] font-medium border border-slate-100"
                  value={editableVisitNote || ''}
                  placeholder="Ketik hasil pemeriksaan dokter di sini..."
                  onChange={(e) => setEditableVisitNote(e.target.value)}
                />
                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={saveVisitNote}
                    className="flex-1 bg-indigo-500 text-white text-[10px] font-black py-3 rounded-xl shadow-md hover:bg-indigo-600 transition-all active:scale-95"
                  >
                    SIMPAN VISITE
                  </button>
                  <button 
                    onClick={() => {setIsEditingNote(false); setEditableVisitNote(null); setEditingNoteId(undefined);}}
                    className="px-4 text-slate-400 text-[10px] font-black hover:text-slate-600"
                  >
                    BATAL
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PatientCard;
