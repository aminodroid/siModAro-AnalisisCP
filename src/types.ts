export interface CPElement {
  id: string;
  namaElemen: string;
  deskripsiCP: string;
}

export interface TPItem {
  id: string;
  elemenId: string;
  tpText: string;
  lingkupMateri: string;
  alokasiWaktu: number;
  semester: "Ganjil" | "Genap";
  tingkatSOLO: "Unistructural" | "Multistructural" | "Relational" | "Extended Abstract";
  atpText?: string;
  iktpText?: string;
}

export interface GuruIdentitas {
  guruId: string;
  nama: string;
  mapel: string;
  fase: "A" | "B" | "C" | "D" | "E" | "F";
  kelas: string;
  tahunAjaran?: string;
  nip?: string;
  [key: string]: any; // Untuk fleksibilitas data tambahan
}

export interface AnalisisCPData {
  guruId: string;
  namaGuru: string;
  mapel: string;
  fase: string;
  kelas: string;
  elemenList: CPElement[];
  tpList: TPItem[];
  tanggalModifikasi: string;
}

export interface DriveFile {
  id: string;
  name: string;
  modifiedTime?: string;
  size?: string;
}
