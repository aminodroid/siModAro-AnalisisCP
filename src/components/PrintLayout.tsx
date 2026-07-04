import React from "react";
import { CPElement, TPItem, GuruIdentitas } from "../types";

interface PrintLayoutProps {
  identitas: GuruIdentitas;
  elemenList: CPElement[];
  tpList: TPItem[];
  type: "cp" | "analisis";
}

export const PrintLayout: React.FC<PrintLayoutProps> = ({
  identitas,
  elemenList,
  tpList,
  type
}) => {
  const tglCetak = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div id={`print-document-${type}`} className="hidden print:block w-full text-black bg-white p-6 font-serif">
      {/* KOP SURAT RESMI */}
      <div className="flex items-center justify-between border-b-4 border-double border-black pb-4 mb-6">
        {/* Logo Daerah (Sulawesi Tenggara) - Styled Vector representation */}
        <div className="w-16 h-16 flex items-center justify-center border-2 border-black rounded-full p-1 mr-3 flex-shrink-0">
          <div className="text-[9px] font-bold text-center leading-tight">
            SULTRA<br/>★ ★ ★<br/>DEKOP
          </div>
        </div>

        {/* Header Text */}
        <div className="flex-1 text-center">
          <h2 className="text-sm font-bold tracking-wide uppercase">PEMERINTAH PROVINSI SULAWESI TENGGARA</h2>
          <h1 className="text-lg font-extrabold tracking-normal uppercase">DINAS PENDIDIKAN DAN KEBUDAYAAN</h1>
          <h1 className="text-xl font-black tracking-normal uppercase">SMA NEGERI 1 AMONGGEDO</h1>
          <p className="text-[10px] font-serif not-italic">
            Alamat: Jl. Poros Amonggedo, Kec. Amonggedo, Kab. Konawe, Kode Pos 93452
          </p>
          <p className="text-[9px] font-mono italic">
            Email: sman1amonggedo@gmail.com | Website: https://sman1amonggedo.sch.id
          </p>
        </div>

        {/* Logo SMAN 1 Amonggedo - Styled Vector representation */}
        <div className="w-16 h-16 flex items-center justify-center border-2 border-black bg-slate-100 rounded-lg p-1 ml-3 flex-shrink-0">
          <div className="text-[9px] font-black text-center leading-tight">
            SMA N 1<br/>AM<br/>★
          </div>
        </div>
      </div>

      {/* JUDUL DOKUMEN */}
      <div className="text-center mb-6">
        {type === "cp" ? (
          <>
            <h3 className="text-base font-bold uppercase underline">DOKUMEN CAPAIAN PEMBELAJARAN (CP)</h3>
            <p className="text-xs uppercase font-sans">
              Berdasarkan Lampiran BSKAP No. 032/H/KR/2024 Kurikulum Merdeka
            </p>
          </>
        ) : (
          <>
            <h3 className="text-base font-bold uppercase underline">ANALISIS CAPAIAN PEMBELAJARAN & DEKONSTRUKSI TUJUAN PEMBELAJARAN (TP)</h3>
            <p className="text-xs uppercase font-sans">siModArO Modul 2 - Administrasi Guru Pembelajaran</p>
          </>
        )}
      </div>

      {/* INFORMASI IDENTITAS GURU */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs mb-6 border border-black p-3 font-sans">
        <div>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="w-32 py-1 font-semibold">Nama Guru</td>
                <td className="w-4">:</td>
                <td className="py-1">{identitas.namaGuru || identitas.nama || "Nursamsi Muslim Widuri, S.Pd"}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">NIP</td>
                <td>:</td>
                <td className="py-1">{identitas.nip || "198708012025211059"}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Mata Pelajaran</td>
                <td>:</td>
                <td className="py-1">{identitas.mataPelajaran || identitas.mapel || "Kimia"}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="w-32 py-1 font-semibold">Fase / Kelas</td>
                <td className="w-4">:</td>
                <td className="py-1">Fase {identitas.fase || "E"} / Kelas {identitas.kelas || "X"}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Satuan Pendidikan</td>
                <td>:</td>
                <td className="py-1">{identitas.namaSekolah || "SMAN 1 Amonggedo"}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Tahun Pelajaran</td>
                <td>:</td>
                <td className="py-1">{identitas.tahunPelajaran || identitas.tahunAjaran || "2026/2027"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DOKUMEN 1: CAPAIAN PEMBELAJARAN (VERBATIM) */}
      {type === "cp" && (
        <div className="w-full mb-8">
          <p className="text-xs text-justify leading-relaxed mb-4 font-sans">
            Berikut adalah Capaian Pembelajaran (CP) resmi dari Badan Standar, Kurikulum, dan Asesmen Pendidikan (BSKAP) untuk mata pelajaran {identitas.mataPelajaran || identitas.mapel || "Kimia"} Fase {identitas.fase || "E"} di {identitas.namaSekolah || "SMAN 1 Amonggedo"}. Capaian ini menjadi acuan utama dalam perumusan Tujuan Pembelajaran (TP) serta penyusunan Alur Tujuan Pembelajaran (ATP).
          </p>
          
          <table className="w-full border-collapse border border-black text-xs font-sans">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-2 w-12 text-center">No</th>
                <th className="border border-black p-2 w-48 text-left">Elemen CP</th>
                <th className="border border-black p-2 text-justify">Capaian Pembelajaran (CP) BSKAP</th>
              </tr>
            </thead>
            <tbody>
              {elemenList.map((el, index) => (
                <tr key={el.id} className="align-top">
                  <td className="border border-black p-2 text-center font-mono">{index + 1}</td>
                  <td className="border border-black p-2 font-bold">{el.namaElemen}</td>
                  <td className="border border-black p-2 text-justify leading-relaxed">{el.deskripsiCP}</td>
                </tr>
              ))}
              {elemenList.length === 0 && (
                <tr>
                  <td colSpan={3} className="border border-black p-4 text-center text-gray-500 italic">
                    Belum ada elemen CP yang dimuat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* DOKUMEN 2: ANALISIS CP & DEKONSTRUKSI TP */}
      {type === "analisis" && (
        <div className="w-full mb-8">
          <p className="text-xs text-justify leading-relaxed mb-4 font-sans">
            Dokumen analisis ini mendemonstrasikan proses dekonstruksi Capaian Pembelajaran (CP) menjadi Tujuan Pembelajaran (TP) yang terukur. Setiap TP dilengkapi dengan Lingkup Materi (LM), Alokasi Waktu (JP), serta dianalisis tingkat kognitifnya berdasarkan <strong>SOLO Taxonomy</strong> (Unistructural, Multistructural, Relational, Extended Abstract) untuk menjamin kedalaman pembelajaran HOTS di SMAN 1 Amonggedo.
          </p>

          <table className="w-full border-collapse border border-black text-[10px] font-sans">
            <thead>
              <tr className="bg-gray-100 font-sans">
                <th className="border border-black p-1.5 text-center w-24">Elemen CP</th>
                <th className="border border-black p-1.5 text-left w-52">Tujuan Pembelajaran (TP)</th>
                <th className="border border-black p-1.5 text-left w-48">Indikator Ketercapaian (IKTP)</th>
                <th className="border border-black p-1.5 text-left">Lingkup Materi (LM)</th>
                <th className="border border-black p-1.5 text-center w-12">JP</th>
                <th className="border border-black p-1.5 text-center w-14">Semester</th>
                <th className="border border-black p-1.5 text-center w-24">Tingkat SOLO</th>
                <th className="border border-black p-1.5 text-left w-48">Alur Tujuan Pembelajaran (ATP)</th>
              </tr>
            </thead>
            <tbody>
              {tpList.map((tp) => {
                const associatedElemen = elemenList.find(el => el.id === tp.elemenId);
                return (
                  <tr key={tp.id} className="align-top">
                    <td className="border border-black p-1.5 font-bold leading-tight">
                      {associatedElemen?.namaElemen || "Umum"}
                    </td>
                    <td className="border border-black p-1.5 text-justify leading-relaxed">{tp.tpText}</td>
                    <td className="border border-black p-1.5 text-justify leading-relaxed">{tp.iktpText || "-"}</td>
                    <td className="border border-black p-1.5 font-semibold leading-tight">{tp.lingkupMateri}</td>
                    <td className="border border-black p-1.5 text-center font-mono">{tp.alokasiWaktu} JP</td>
                    <td className="border border-black p-1.5 text-center font-mono">{tp.semester}</td>
                    <td className="border border-black p-1.5 text-center leading-tight">
                      <span className="font-bold">{tp.tingkatSOLO}</span>
                    </td>
                    <td className="border border-black p-1.5 text-justify leading-normal text-gray-700 italic">
                      {tp.atpText || "-"}
                    </td>
                  </tr>
                );
              })}
              {tpList.length === 0 && (
                <tr>
                  <td colSpan={7} className="border border-black p-4 text-center text-gray-500 italic">
                    Belum ada rumusan Tujuan Pembelajaran (TP) yang didekonstruksi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* LEMBAR TANDA TANGAN (SIGNATURE BLOCK) */}
      <div className="print:break-inside-avoid mt-12 w-full text-xs font-sans">
        <div className="flex justify-between">
          <div className="w-64 text-center">
            <p className="mb-1">Mengetahui / Mengesahkan,</p>
            <p className="font-bold">Validator / Kepala SMAN 1 Amonggedo</p>
            <div className="h-20"></div> {/* Spacing untuk tanda tangan */}
            <p className="font-bold underline">{identitas.namaKepalaSekolah || "Hapri, S.Pd., M.Pd"}</p>
            <p className="text-[10px]">NIP. {identitas.nipKepalaSekolah || "197101720050210002"}</p>
          </div>
          
          <div className="w-64 text-center">
            <p className="mb-1">{identitas.formatTandaTangan || `Amonggedo, ${tglCetak}`}</p>
            <p className="font-bold">Guru Mata Pelajaran,</p>
            <div className="h-20"></div> {/* Spacing untuk tanda tangan */}
            <p className="font-bold underline">{identitas.namaGuru || identitas.nama || "Nursamsi Muslim Widuri, S.Pd"}</p>
            <p className="text-[10px]">
              NIP. {identitas.nip || "198708012025211059"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
