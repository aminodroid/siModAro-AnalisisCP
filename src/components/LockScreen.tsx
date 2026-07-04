import React, { useState } from "react";
import { motion } from "motion/react";
import { ShieldAlert, LogIn, KeyRound } from "lucide-react";

interface LockScreenProps {
  onBypass: (guruId: string, nama: string) => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onBypass }) => {
  const [inputGuruId, setInputGuruId] = useState("");
  const [inputNama, setInputNama] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputGuruId.trim()) {
      setErrorMsg("ID Guru wajib diisi!");
      return;
    }
    
    // Accept standard formatted IDs or any SMAN 1 Amonggedo format
    const formatValid = /^GURU-[A-Z0-9-]+$/i.test(inputGuruId.trim()) || inputGuruId === "GURU-AM-337B2";
    if (!formatValid) {
      setErrorMsg("Format GuruID tidak valid! Format resmi: GURU-AM-XXXXX");
      return;
    }

    let finalNama = inputNama.trim();
    if (!finalNama) {
      if (inputGuruId.trim() === "GURU-AM-337B2") {
        finalNama = "Nursamsi Muslim Widuri, S.Pd";
      } else {
        finalNama = "Guru SMAN 1 Amonggedo";
      }
    }
    onBypass(inputGuruId.trim(), finalNama);
  };

  const handleBypassNursamsi = () => {
    onBypass("GURU-AM-337B2", "Nursamsi Muslim Widuri, S.Pd");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Decorative ambient glow background */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 z-10"
      >
        {/* Lock Icon and Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <ShieldAlert className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-100 font-sans">
            siModArO <span className="text-amber-400 font-mono">Modul 2</span>
          </h1>
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest mt-1">
            Analisis CP & Dekonstruksi TP
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full mt-3"></div>
        </div>

        {/* Warning Notification Message */}
        <div className="bg-slate-950/90 border-l-4 border-amber-500 p-4 rounded-r-lg mb-6 shadow-inner text-justify">
          <p className="text-xs text-amber-300 font-mono font-semibold mb-1">
            [!] APLIKASI TERKUNCI:
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Silakan lengkapi atau registrasi GuruID Anda melalui Portal Hub{" "}
            <span className="font-bold text-slate-100">siModArO SMAN 1 Amonggedo</span>. 
            Identitas GuruID diperlukan untuk menghubungkan database administrasi, 
            folder penyimpanan cloud, dan verifikasi Capaian Pembelajaran.
          </p>
        </div>

        {/* Manual Login / Form */}
        <form onSubmit={handleManualSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              GuruID SMAN 1 Amonggedo
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Contoh: GURU-AM-2D565"
                value={inputGuruId}
                onChange={(e) => {
                  setInputGuruId(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-100 font-mono outline-none transition"
              />
              <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Nama Lengkap Guru (dengan Gelar)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Contoh: Yustiani Razak, S.Pd"
                value={inputNama}
                onChange={(e) => {
                  setInputNama(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none transition"
              />
              <LogIn className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-400 font-mono text-center bg-red-900/10 border border-red-900/30 py-1.5 rounded">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-2.5 rounded-lg border border-slate-700 transition flex items-center justify-center space-x-2 text-sm cursor-pointer"
          >
            <span>Verifikasi ID & Masuk</span>
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center my-4">
          <div className="flex-1 h-px bg-slate-800"></div>
          <span className="px-3 text-[10px] font-mono text-slate-500 uppercase">Simulator SMAN 1 Amonggedo</span>
          <div className="flex-1 h-px bg-slate-800"></div>
        </div>

        {/* Official Bypass Option */}
        <div className="text-center space-y-3">
          <p className="text-[11px] text-slate-400 text-justify leading-relaxed">
            Untuk keperluan uji kelayakan, demonstrasi, dan integrasi data real, 
            Anda dapat menggunakan <strong>Akses Akun Real</strong> berikut:
          </p>
          <div className="flex justify-center">
            <button
              onClick={handleBypassNursamsi}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold font-mono rounded-lg shadow-lg hover:shadow-amber-500/10 transition-all flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-xs font-black uppercase tracking-wider">Akses Akun Real Guru</span>
              <span className="text-[10px] opacity-90 mt-0.5 leading-tight font-bold">
                GURU-AM-337B2
              </span>
              <span className="text-[9px] opacity-80 mt-0.5">
                Nursamsi Muslim Widuri, S.Pd
              </span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* SMAN 1 Amonggedo Footer Branding */}
      <div className="mt-8 text-center text-[10px] font-mono text-slate-600 tracking-widest uppercase z-10">
        © 2026 siModArO • SMAN 1 AMONGGEDO • SULAWESI TENGGARA
      </div>
    </div>
  );
};
