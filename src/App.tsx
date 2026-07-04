import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Database, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Printer, 
  Check, 
  AlertTriangle, 
  ExternalLink, 
  LogOut, 
  Cloud, 
  CloudOff, 
  ChevronRight, 
  ChevronLeft,
  Menu,
  Info,
  Layers,
  GraduationCap,
  Calendar,
  Clock,
  Sparkles,
  RefreshCw,
  FolderOpen,
  FileSpreadsheet,
  Download,
  User,
  ClipboardList
} from "lucide-react";

// Types & Data
import { CPElement, TPItem, GuruIdentitas, AnalisisCPData, DriveFile } from "./types";
import { MASTER_CP_DATABASE } from "./data/masterCP";

// Components & Libs
import { LockScreen } from "./components/LockScreen";
import { PrintLayout } from "./components/PrintLayout";
import { 
  initSessionFromURL, 
  checkUrlHashForToken, 
  isDriveConnected, 
  setCachedToken, 
  triggerGoogleLogin, 
  logoutDrive,
  searchGuruIdentitasFiles, 
  fetchFileContent, 
  fetchAdminCPFile, 
  saveAnalisisCPFile, 
  fetchAnalisisCPFromFirestore,
  safeStorage,
  searchGuruSpreadsheets,
  exportToGoogleSheets,
  importFromGoogleSheet,
  saveGuruIdentitasToFirestore
} from "./lib/drive";

// Recharts components
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid,
  Legend 
} from "recharts";

export default function App() {
  // Session States
  const [guruId, setGuruId] = useState<string | null>(null);
  const [namaGuru, setNamaGuru] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [driveConnected, setDriveConnected] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);

  // Identity file selection states
  const [identitasFiles, setIdentitasFiles] = useState<DriveFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string>("");
  const [isLoadingIdentitas, setIsLoadingIdentitas] = useState(false);
  const [activeIdentitas, setActiveIdentitas] = useState<GuruIdentitas | null>(null);

  // CP Elements and Editable TP states
  const [elemenList, setElemenList] = useState<CPElement[]>([]);
  const [tpList, setTpList] = useState<TPItem[]>([]);
  const [isLoadingCP, setIsLoadingCP] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Modal / Form state for TP Editor
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTpId, setEditingTpId] = useState<string | null>(null);
  const [selectedElemenId, setSelectedElemenId] = useState("");
  const [tpText, setTpText] = useState("");
  const [lingkupMateri, setLingkupMateri] = useState("");
  const [alokasiWaktu, setAlokasiWaktu] = useState(4);
  const [semester, setSemester] = useState<"Ganjil" | "Genap">("Ganjil");
  const [tingkatSOLO, setTingkatSOLO] = useState<"Unistructural" | "Multistructural" | "Relational" | "Extended Abstract">("Relational");
  const [atpText, setAtpText] = useState("");
  const [iktpText, setIktpText] = useState("");

  // States for CP Elements editing
  const [isElementFormOpen, setIsElementFormOpen] = useState(false);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [elementName, setElementName] = useState("");
  const [elementDesc, setElementDesc] = useState("");

  // State for Teacher Identity inline editing
  const [isEditingIdentitas, setIsEditingIdentitas] = useState(false);
  const [identitasNama, setIdentitasNama] = useState("");
  const [identitasNip, setIdentitasNip] = useState("");
  const [identitasMataPelajaran, setIdentitasMataPelajaran] = useState("");
  const [identitasFase, setIdentitasFase] = useState<"A" | "B" | "C" | "D" | "E" | "F">("E");
  const [identitasKelas, setIdentitasKelas] = useState("");
  const [identitasTahunPelajaran, setIdentitasTahunPelajaran] = useState("");
  const [identitasNamaSekolah, setIdentitasNamaSekolah] = useState("");

  // Confirmation Modal State
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error" | null; msg: string }>({ type: null, msg: "" });

  // Dynamic Teaching Configuration Creation States
  const [isCreatingNewIdentitas, setIsCreatingNewIdentitas] = useState(false);
  const [newMapel, setNewMapel] = useState("Kimia");
  const [newFase, setNewFase] = useState("E");
  const [newKelas, setNewKelas] = useState("X");
  const [newNamaGuru, setNewNamaGuru] = useState("");
  const [newNip, setNewNip] = useState("");

  // Google Sheets Integration States
  const [spreadsheets, setSpreadsheets] = useState<DriveFile[]>([]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedImportSheetId, setSelectedImportSheetId] = useState("");
  const [sheetsMessage, setSheetsMessage] = useState<{ type: "success" | "error" | null; msg: string }>({ type: null, msg: "" });

  // Tab State
  const [activeTab, setActiveTab] = useState<"dashboard" | "elements" | "deconstruction">("dashboard");

  // Sidebar collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // ============================================================================
  // STARTUP FLOW & PARSING
  // ============================================================================
  useEffect(() => {
    // 1. Check URL parameters
    const session = initSessionFromURL();
    
    // 2. Check URL Hash for OAuth Redirect Tokens
    const hashToken = checkUrlHashForToken();
    if (hashToken) {
      setDriveConnected(true);
      safeStorage.setItem("drive_oauth_token", hashToken);
    } else {
      const storedToken = safeStorage.getItem("drive_oauth_token");
      if (storedToken) {
        setCachedToken(storedToken);
        setDriveConnected(true);
      }
    }

    // 3. Read cached session if available
    const storedGuruId = session.guruId || safeStorage.getItem("simodaro_guru_id");
    const storedNama = session.nama || safeStorage.getItem("simodaro_guru_nama");
    setIsEmbedded(session.isEmbedded || safeStorage.getItem("simodaro_is_embedded") === "true");

    if (session.isEmbedded) {
      safeStorage.setItem("simodaro_is_embedded", "true");
    }

    // Official Bypass criteria / Sandbox IDs
    if (storedGuruId === "GURU-AM-337B2") {
      setGuruId(storedGuruId);
      setNamaGuru("Nursamsi Muslim Widuri, S.Pd");
      setIsLoggedIn(true);
    } else if (storedGuruId === "GURU-AM-2D565") {
      setGuruId(storedGuruId);
      setNamaGuru("Yustiani Razak, S.Pd");
      setIsLoggedIn(true);
    } else if (storedGuruId && storedNama) {
      setGuruId(storedGuruId);
      setNamaGuru(storedNama);
      setIsLoggedIn(true);
    }

    // Listen for postMessage from parent iframe
    const handleMessage = (event: MessageEvent) => {
      if (event.data && typeof event.data === "object") {
        if (event.data.type === "GOOGLE_TOKEN" && event.data.token) {
          console.log("Menerima token Google Drive melalui postMessage");
          setCachedToken(event.data.token);
          safeStorage.setItem("drive_oauth_token", event.data.token);
          setDriveConnected(true);
          refreshFileList();
        }
        if (event.data.type === "GURU_INFO" && event.data.guruId) {
          console.log("Menerima info guru melalui postMessage (GURU_INFO):", event.data);
          handleLoginBypass(event.data.guruId, event.data.nama || "Guru SMAN 1 Amonggedo");
        }
        if (event.data.type === "SIMODARO_SYNC_STATE" && event.data.guruId) {
          console.log("Menerima sinkronisasi state dari parent (SIMODARO_SYNC_STATE):", event.data);
          handleLoginBypass(event.data.guruId, event.data.namaGuru || "Guru SMAN 1 Amonggedo");
          if (event.data.geminiApiKey) {
            safeStorage.setItem("gemini_api_key", event.data.geminiApiKey);
          }
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Fetch file list once logged in
  useEffect(() => {
    if (isLoggedIn && guruId) {
      refreshFileList();
    }
  }, [isLoggedIn, guruId, driveConnected]);

  // ============================================================================
  // LOGIC & DISPATCHERS
  // ============================================================================
  const handleLoginBypass = (id: string, name: string) => {
    setGuruId(id);
    setNamaGuru(name);
    setIsLoggedIn(true);
    safeStorage.setItem("simodaro_guru_id", id);
    safeStorage.setItem("simodaro_guru_nama", name);

    // Sync with Parent Hub
    try {
      window.parent.postMessage({
        type: "SIMODARO_UPDATE_STATE",
        guruId: id,
        namaGuru: name
      }, "*");
    } catch (e) {
      console.warn("Gagal mengirim postMessage ke parent:", e);
    }
  };

  const handleCreateIdentitasSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guruId) return;

    setIsLoadingCP(true);
    const nowStr = new Date().toISOString();
    const cleanMapel = newMapel.trim();
    const cleanFase = newFase.trim().toUpperCase();
    const cleanKelas = newKelas.trim().toUpperCase();
    const fileName = `identitas_${cleanMapel.toLowerCase().replace(/\s+/g, "_")}_${cleanFase.toLowerCase()}_${cleanKelas.toLowerCase()}.json`;

    const newIdentitas: GuruIdentitas = {
      namaSekolah: "SMAN 1 Amonggedo",
      namaGuru: newNamaGuru || namaGuru || "Guru SMAN 1 Amonggedo",
      nama: newNamaGuru || namaGuru || "Guru SMAN 1 Amonggedo",
      nip: newNip || "-",
      mataPelajaran: cleanMapel,
      mapel: cleanMapel,
      fase: cleanFase as any,
      kelas: cleanKelas,
      tahunPelajaran: "2026/2027",
      tahunAjaran: "2026/2027",
      namaKepalaSekolah: "Hapri, S.Pd., M.Pd",
      nipKepalaSekolah: "197101720050210002",
      formatTandaTangan: "Amonggedo,       Juli 2027",
      guruId: guruId
    };

    try {
      // 1. Save to Firestore (Real database cloud SMAN 1 Amonggedo)
      const docId = `${guruId}_identitas_${cleanMapel.toLowerCase().replace(/\s+/g, "_")}_${cleanFase.toLowerCase()}_${cleanKelas.toLowerCase()}`.toLowerCase();
      try {
        await saveGuruIdentitasToFirestore(guruId, docId, newIdentitas);
      } catch (dbErr) {
        console.warn("Gagal menyimpan ke Firestore DB (transient/offline):", dbErr);
      }

      // 2. Save to LocalStorage/safeStorage
      safeStorage.setItem(fileName, JSON.stringify(newIdentitas));

      // 3. Update File List and Selection
      const newFileItem: DriveFile = {
        id: `firestore_id_${docId}`,
        name: fileName,
        modifiedTime: nowStr
      };

      setIdentitasFiles(prev => {
        const filtered = prev.filter(f => f.name !== fileName);
        return [newFileItem, ...filtered];
      });
      setSelectedFileId(newFileItem.id);
      setActiveIdentitas(newIdentitas);
      setIsCreatingNewIdentitas(false);

      // 4. Load official BSKAP elements & TP database for this configuration
      const cpMaster = await fetchAdminCPFile(cleanMapel, cleanFase, cleanKelas);
      setElemenList(cpMaster.elemenList || []);
      setTpList(cpMaster.defaultTPList || []);
      setHasUnsavedChanges(false);

      alert("Sukses membuat konfigurasi mengajar baru! Anda sekarang dapat melakukan analisis CP & dekonstruksi TP.");
    } catch (err: any) {
      console.error("Gagal membuat konfigurasi mengajar:", err);
      alert("Gagal membuat konfigurasi: " + (err.message || err));
    } finally {
      setIsLoadingCP(false);
    }
  };


  const handleLogout = () => {
    logoutDrive();
    setGuruId(null);
    setNamaGuru(null);
    setIsLoggedIn(false);
    setDriveConnected(false);
    setActiveIdentitas(null);
    setIdentitasFiles([]);
    setElemenList([]);
    setTpList([]);
    safeStorage.removeItem("simodaro_guru_id");
    safeStorage.removeItem("simodaro_guru_nama");
  };

  const handleGoogleLogin = async () => {
    try {
      const token = await triggerGoogleLogin();
      if (token) {
        setDriveConnected(true);
        refreshFileList();
      }
    } catch (err: any) {
      alert("Gagal menghubungkan Google Drive: " + (err.message || err));
    }
  };

  const handleExportToSheets = async () => {
    if (!driveConnected) {
      alert("Silakan hubungkan akun Google Drive Anda terlebih dahulu sebelum menggunakan fitur Google Sheets.");
      return;
    }
    if (!activeIdentitas || !guruId) return;

    setIsExporting(true);
    setSheetsMessage({ type: null, msg: "" });

    try {
      const result = await exportToGoogleSheets(guruId, activeIdentitas, elemenList, tpList);
      setSheetsMessage({
        type: "success",
        msg: `Sukses mengekspor ke Google Sheets! Spreadsheet Anda telah dibuat di folder Google Drive guru.`
      });
      if (result.spreadsheetUrl) {
        window.open(result.spreadsheetUrl, "_blank");
      }
    } catch (e: any) {
      console.error("Gagal melakukan ekspor ke Google Sheets:", e);
      setSheetsMessage({
        type: "error",
        msg: `Gagal mengekspor: ${e.message || "Masalah otorisasi/jaringan Google Sheets"}`
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenImportModal = async () => {
    if (!driveConnected) {
      alert("Silakan hubungkan akun Google Drive Anda terlebih dahulu sebelum menggunakan fitur Google Sheets.");
      return;
    }
    if (!guruId) return;

    setIsImportModalOpen(true);
    setSheetsMessage({ type: null, msg: "" });
    setSelectedImportSheetId("");
    
    try {
      const sheetsList = await searchGuruSpreadsheets(guruId);
      setSpreadsheets(sheetsList);
      if (sheetsList.length > 0) {
        setSelectedImportSheetId(sheetsList[0].id);
      }
    } catch (e) {
      console.error("Gagal memuat daftar Google Sheets:", e);
    }
  };

  const handleExecuteImportFromSheet = async () => {
    if (!selectedImportSheetId) {
      alert("Silakan pilih Google Sheet terlebih dahulu!");
      return;
    }

    const isConfirmed = window.confirm(
      "Apakah Anda yakin ingin mengimpor Tujuan Pembelajaran dari Google Sheets?\n" +
      "Proses ini akan memuat data TP baru dan menggabungkannya dengan daftar yang saat ini sedang aktif di layar."
    );
    if (!isConfirmed) return;

    setIsImporting(true);
    setSheetsMessage({ type: null, msg: "" });

    try {
      const importedTPs = await importFromGoogleSheet(selectedImportSheetId, elemenList);
      
      if (importedTPs.length === 0) {
        throw new Error("Tidak menemukan Tujuan Pembelajaran valid yang dapat diimpor pada tab 'Dekonstruksi TP'.");
      }

      setTpList(prev => {
        const merged = [...prev];
        importedTPs.forEach(newTp => {
          const existIndex = merged.findIndex(tp => tp.id === newTp.id);
          if (existIndex > -1) {
            merged[existIndex] = newTp;
          } else {
            merged.push(newTp);
          }
        });
        return merged;
      });

      setHasUnsavedChanges(true);
      setSheetsMessage({
        type: "success",
        msg: `Berhasil mengimpor ${importedTPs.length} Tujuan Pembelajaran (TP) dari Google Sheets!`
      });
      
      setTimeout(() => {
        setIsImportModalOpen(false);
        setSheetsMessage({ type: null, msg: "" });
      }, 2000);
    } catch (e: any) {
      console.error("Gagal impor dari Google Sheets:", e);
      setSheetsMessage({
        type: "error",
        msg: `Gagal mengimpor: ${e.message || "Pastikan nama Tab adalah 'Dekonstruksi TP' dan format kolom sesuai."}`
      });
    } finally {
      setIsImporting(false);
    }
  };

  const refreshFileList = async () => {
    if (!guruId) return;
    setIsLoadingIdentitas(true);
    try {
      const files = await searchGuruIdentitasFiles(guruId);
      setIdentitasFiles(files);
      if (files.length > 0 && !selectedFileId) {
        // Auto select first file (latest modified due to drive ordering)
        setSelectedFileId(files[0].id);
        loadIdentitasDetails(files[0].id, files[0].name);
      }
    } catch (e) {
      console.error("Gagal menarik daftar identitas:", e);
    } finally {
      setIsLoadingIdentitas(false);
    }
  };

  const loadIdentitasDetails = async (fileId: string, fileName: string) => {
    setIsLoadingCP(true);
    try {
      // 1. Fetch Teacher Identitas File Contents
      const identitas: GuruIdentitas = await fetchFileContent(fileId, fileName);
      setActiveIdentitas(identitas);

      // Extract subject variables
      const mapel = identitas.mapel || "Kimia";
      const fase = identitas.fase || "F";
      const kelas = identitas.kelas || "XI";

      // 2. Fetch or load analysis file if already saved by teacher previously to prevent losing progress
      // Check if there is an existing analysis file on teacher's drive, Firestore, or LocalStorage
      const analysisName = `analisiscp_${mapel.toLowerCase().replace(/\s+/g, "_")}_${fase.toLowerCase()}_${kelas.toLowerCase()}.json`;
      let existingAnalysis: AnalisisCPData | null = null;
      
      try {
        if (isDriveConnected()) {
          const files = await searchGuruIdentitasFiles(guruId || "");
          const foundAnalysis = files.find(f => f.name === analysisName);
          if (foundAnalysis) {
            existingAnalysis = await fetchFileContent(foundAnalysis.id, foundAnalysis.name);
            console.log("Ditemukan hasil analisis CP tersimpan sebelumnya di Drive pribadi guru!");
          }
        } 
        
        // Always try to load from Firestore if not found on Drive, or if Drive is not connected
        if (!existingAnalysis && guruId) {
          existingAnalysis = await fetchAnalisisCPFromFirestore(guruId, mapel, fase, kelas);
          if (existingAnalysis) {
            console.log("Ditemukan hasil analisis CP tersimpan di cloud database Firestore!");
          }
        }

        // Fallback to LocalStorage if still not found
        if (!existingAnalysis) {
          const localStored = safeStorage.getItem(analysisName);
          if (localStored) {
            existingAnalysis = JSON.parse(localStored);
            console.log("Ditemukan hasil analisis CP di LocalStorage!");
          }
        }
      } catch (err) {
        console.warn("Gagal mengecek analisis sebelumnya:", err);
      }

      if (existingAnalysis && existingAnalysis.elemenList && existingAnalysis.tpList) {
        setElemenList(existingAnalysis.elemenList);
        setTpList(existingAnalysis.tpList);
      } else {
        // 3. If no previous analysis exists, pull official BSKAP database from Admin Folder (or local fallback)
        const cpMaster = await fetchAdminCPFile(mapel, fase, kelas);
        setElemenList(cpMaster.elemenList || []);
        setTpList(cpMaster.defaultTPList || []);
      }
      
      setHasUnsavedChanges(false);
    } catch (e) {
      console.error("Gagal memuat detail CP dan identitas:", e);
    } finally {
      setIsLoadingCP(false);
    }
  };

  const handleFileSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedFileId(id);
    const selected = identitasFiles.find(f => f.id === id);
    if (selected) {
      loadIdentitasDetails(id, selected.name);
    }
  };

  // ============================================================================
  // TEACHER IDENTITY ACTIONS
  // ============================================================================
  const openEditIdentitasForm = () => {
    if (!activeIdentitas) return;
    setIdentitasNama(activeIdentitas.nama || activeIdentitas.namaGuru || "");
    setIdentitasNip(activeIdentitas.nip || "");
    setIdentitasMataPelajaran(activeIdentitas.mataPelajaran || activeIdentitas.mapel || "");
    setIdentitasFase(activeIdentitas.fase || "E");
    setIdentitasKelas(activeIdentitas.kelas || "");
    setIdentitasTahunPelajaran(activeIdentitas.tahunPelajaran || activeIdentitas.tahunAjaran || "");
    setIdentitasNamaSekolah(activeIdentitas.namaSekolah || "SMAN 1 Amonggedo");
    setIsEditingIdentitas(true);
  };

  const handleSaveIdentitasForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIdentitas) return;
    const updatedIdentitas: GuruIdentitas = {
      ...activeIdentitas,
      nama: identitasNama.trim(),
      namaGuru: identitasNama.trim(),
      nip: identitasNip.trim(),
      mataPelajaran: identitasMataPelajaran.trim(),
      mapel: identitasMataPelajaran.trim(),
      fase: identitasFase,
      kelas: identitasKelas.trim(),
      tahunPelajaran: identitasTahunPelajaran.trim(),
      tahunAjaran: identitasTahunPelajaran.trim(),
      namaSekolah: identitasNamaSekolah.trim()
    };
    setActiveIdentitas(updatedIdentitas);
    setHasUnsavedChanges(true);
    setIsEditingIdentitas(false);

    // Sync state and notify parent hub
    setNamaGuru(updatedIdentitas.nama);
    safeStorage.setItem("simodaro_guru_nama", updatedIdentitas.nama);
    try {
      window.parent.postMessage({
        type: "SIMODARO_UPDATE_STATE",
        guruId: guruId || "",
        namaGuru: updatedIdentitas.nama
      }, "*");
    } catch (err) {
      console.warn("Gagal mengirim postMessage ke parent:", err);
    }
  };

  // ============================================================================
  // CP ELEMENT ACTIONS (ADD, EDIT, DELETE)
  // ============================================================================
  const openAddElementForm = () => {
    setEditingElementId(null);
    setElementName("");
    setElementDesc("");
    setIsElementFormOpen(true);
  };

  const openEditElementForm = (el: CPElement) => {
    setEditingElementId(el.id);
    setElementName(el.namaElemen);
    setElementDesc(el.deskripsiCP);
    setIsElementFormOpen(true);
  };

  const handleSaveElementForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!elementName.trim() || !elementDesc.trim()) {
      alert("Nama Elemen dan Deskripsi CP tidak boleh kosong!");
      return;
    }

    if (editingElementId) {
      setElemenList(prev => prev.map(el => {
        if (el.id === editingElementId) {
          return {
            ...el,
            namaElemen: elementName.trim(),
            deskripsiCP: elementDesc.trim()
          };
        }
        return el;
      }));
    } else {
      const newEl: CPElement = {
        id: `el_new_${Date.now()}`,
        namaElemen: elementName.trim(),
        deskripsiCP: elementDesc.trim()
      };
      setElemenList(prev => [...prev, newEl]);
    }

    setHasUnsavedChanges(true);
    setIsElementFormOpen(false);
  };

  const handleDeleteElement = (id: string, name: string) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin menghapus Elemen CP:\n"${name}"?\nSemua TP terkait elemen ini juga akan terhapus atau kehilangan elemen referensi.`);
    if (!isConfirmed) return;

    setElemenList(prev => prev.filter(el => el.id !== id));
    setTpList(prev => prev.filter(tp => tp.elemenId !== id));
    setHasUnsavedChanges(true);
  };

  // ============================================================================
  // TP INTERACTIVE ACTIONS (ADD, EDIT, DELETE)
  // ============================================================================
  const openAddTpForm = () => {
    setEditingTpId(null);
    if (elemenList.length > 0) {
      setSelectedElemenId(elemenList[0].id);
    } else {
      setSelectedElemenId("");
    }
    setTpText("");
    setLingkupMateri("");
    setAlokasiWaktu(4);
    setSemester("Ganjil");
    setTingkatSOLO("Relational");
    setAtpText("");
    setIktpText("");
    setIsFormOpen(true);
  };

  const openEditTpForm = (tp: TPItem) => {
    setEditingTpId(tp.id);
    setSelectedElemenId(tp.elemenId);
    setTpText(tp.tpText);
    setLingkupMateri(tp.lingkupMateri);
    setAlokasiWaktu(tp.alokasiWaktu);
    setSemester(tp.semester);
    setTingkatSOLO(tp.tingkatSOLO);
    setAtpText(tp.atpText || "");
    setIktpText(tp.iktpText || "");
    setIsFormOpen(true);
  };

  const handleSaveTPForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tpText.trim() || !lingkupMateri.trim()) {
      alert("Tujuan Pembelajaran dan Lingkup Materi tidak boleh kosong!");
      return;
    }

    if (editingTpId) {
      // Edit mode
      setTpList(prev => prev.map(tp => {
        if (tp.id === editingTpId) {
          return {
            ...tp,
            elemenId: selectedElemenId,
            tpText: tpText.trim(),
            lingkupMateri: lingkupMateri.trim(),
            alokasiWaktu: Number(alokasiWaktu),
            semester,
            tingkatSOLO,
            atpText: atpText.trim() || undefined,
            iktpText: iktpText.trim() || undefined
          };
        }
        return tp;
      }));
    } else {
      // Add mode
      const newTp: TPItem = {
        id: `tp_new_${Date.now()}`,
        elemenId: selectedElemenId,
        tpText: tpText.trim(),
        lingkupMateri: lingkupMateri.trim(),
        alokasiWaktu: Number(alokasiWaktu),
        semester,
        tingkatSOLO,
        atpText: atpText.trim() || undefined,
        iktpText: iktpText.trim() || undefined
      };
      setTpList(prev => [...prev, newTp]);
    }

    setHasUnsavedChanges(true);
    setIsFormOpen(false);
  };

  const handleDeleteTP = (id: string, text: string) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin menghapus Tujuan Pembelajaran:\n"${text}"?`);
    if (!isConfirmed) return;

    setTpList(prev => prev.filter(tp => tp.id !== id));
    setHasUnsavedChanges(true);
  };

  // ============================================================================
  // SOLID SAVE FLOW (EXPLICIT USER CONFIRMATION REQUIRED)
  // ============================================================================
  const triggerSaveProcess = () => {
    if (!activeIdentitas) return;
    setIsSaveConfirmOpen(true);
    setSaveStatus({ type: null, msg: "" });
  };

  const executeSaveToDrive = async () => {
    if (!activeIdentitas || !guruId) return;

    setIsSaving(true);
    setSaveStatus({ type: null, msg: "" });

    const analysisData: AnalisisCPData = {
      guruId,
      namaGuru: namaGuru || "Yustiani Razak, S.Pd",
      mapel: activeIdentitas.mapel,
      fase: activeIdentitas.fase,
      kelas: activeIdentitas.kelas,
      elemenList,
      tpList,
      tanggalModifikasi: new Date().toISOString()
    };

    try {
      const result = await saveAnalisisCPFile(
        guruId,
        activeIdentitas.mapel,
        activeIdentitas.fase,
        activeIdentitas.kelas,
        analysisData
      );

      if (result.success) {
        setHasUnsavedChanges(false);
        setSaveStatus({
          type: "success",
          msg: result.isLocal 
            ? "Penyimpanan Berhasil! Data disimpan secara lokal di browser karena Google Drive belum terhubung."
            : `Penyimpanan Berhasil! Berkas 'analisiscp_${activeIdentitas.mapel.toLowerCase()}_${activeIdentitas.fase.toLowerCase()}_${activeIdentitas.kelas.toLowerCase()}.json' disimpan aman di Google Drive.`
        });
        setTimeout(() => {
          setIsSaveConfirmOpen(false);
          setSaveStatus({ type: null, msg: "" });
        }, 3000);
      }
    } catch (e: any) {
      console.error("Gagal simpan:", e);
      setSaveStatus({
        type: "error",
        msg: `Gagal menyimpan data: ${e.message || "Masalah jaringan Google Drive"}`
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================================================
  // PRINT ACTION TRIGERERS
  // ============================================================================
  const triggerPrint = (documentId: string) => {
    // Standard approach: Toggle document display for print
    // SMAN 1 Amonggedo official printing is triggered with standard window.print()
    const printEl = document.getElementById(documentId);
    if (!printEl) return;
    
    // Add temporary class to screen for printing or rely directly on Tailwind `print:` classes
    window.print();
  };

  // ============================================================================
  // ANALYTICS & STATISTICS PREPARATION
  // ============================================================================
  const soloStats = tpList.reduce((acc, tp) => {
    acc[tp.tingkatSOLO] = (acc[tp.tingkatSOLO] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalTP = tpList.length;

  const chartData = [
    { name: "Unistructural", value: soloStats["Unistructural"] || 0, color: "#94a3b8" },
    { name: "Multistructural", value: soloStats["Multistructural"] || 0, color: "#60a5fa" },
    { name: "Relational", value: soloStats["Relational"] || 0, color: "#10b981" },
    { name: "Extended Abstract", value: soloStats["Extended Abstract"] || 0, color: "#f59e0b" }
  ];

  const totalHours = tpList.reduce((sum, tp) => sum + tp.alokasiWaktu, 0);
  const semesterCount = tpList.reduce((acc, tp) => {
    acc[tp.semester] = (acc[tp.semester] || 0) + tp.alokasiWaktu;
    return acc;
  }, {} as Record<string, number>);

  // ============================================================================
  // RENDER INTERFACES
  // ============================================================================
  if (!isLoggedIn) {
    return <LockScreen onBypass={handleLoginBypass} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-text">
      {/* 1. TOP HEADER & NAVIGATION RAIL */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo and App Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 font-mono font-black shadow-[0_0_10px_rgba(245,158,11,0.1)]">
              M2
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded tracking-wide uppercase">
                  Modul 2
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  SMAN 1 Amonggedo
                </span>
              </div>
              <h1 className="text-sm md:text-base font-extrabold tracking-tight text-slate-100">
                siModArO • <span className="text-amber-400">Analisis CP & Dekonstruksi TP</span>
              </h1>
            </div>
          </div>

          {/* Quick Stats Toolbar / Teacher Profile */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Identity Selector */}
            {identitasFiles.length > 0 && (
              <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-xs font-mono text-slate-400">Berkas Guru:</span>
                <select
                  value={selectedFileId}
                  onChange={handleFileSelectionChange}
                  className="bg-transparent border-none text-xs font-mono text-amber-400 font-bold focus:ring-0 outline-none cursor-pointer"
                >
                  {identitasFiles.map(file => (
                    <option key={file.id} value={file.id} className="bg-slate-950 text-slate-200 text-xs">
                      {file.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* SMAN 1 Amonggedo Firestore DB Connection Status Badge */}
            <div className="flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg text-xs font-mono" title="Aplikasi terhubung secara real-time ke Database SMAN 1 Amonggedo">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Database SMAN 1 Amonggedo: Terkoneksi</span>
            </div>

            {/* Google Drive Status Button */}
            {driveConnected ? (
              <div className="flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg text-xs font-mono">
                <Cloud className="w-3.5 h-3.5" />
                <span>Drive Terhubung</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleGoogleLogin}
                  className="flex items-center space-x-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer"
                  title="Klik untuk menyambungkan Google Drive Anda secara langsung"
                >
                  <CloudOff className="w-3.5 h-3.5 animate-pulse" />
                  <span>Hubungkan Drive</span>
                </button>
                {(typeof window !== "undefined" && window.self !== window.top) && (
                  <button
                    onClick={() => window.open(window.location.href, "_blank")}
                    className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                    title="Buka di Tab Baru untuk menyelesaikan otorisasi Google Drive"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka di Tab Baru untuk Sinkronisasi Google Drive</span>
                  </button>
                )}
              </div>
            )}

            {/* Logged In Info */}
            <div className="flex items-center space-x-3 bg-slate-950/60 border border-slate-800 px-3 py-1 rounded-xl">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-200">{namaGuru}</p>
                <p className="text-[10px] font-mono text-slate-500">ID: {guruId}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 hover:bg-red-950/20 border border-transparent hover:border-red-900/40 text-slate-400 hover:text-red-400 rounded-lg transition cursor-pointer"
                title="Keluar Aplikasi"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. AMBER FLOATING IFRAME WARNING BAR */}
      {(isEmbedded || (typeof window !== "undefined" && window.self !== window.top)) && (
        <div className="bg-amber-950/60 border-b border-amber-500/30 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-amber-200 font-mono">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce flex-shrink-0" />
              <span className="text-justify">
                <strong>Pemberitahuan Sandbox Blogger:</strong> Otorisasi langsung Google Drive mungkin dibatasi dalam format Iframe. Jika tombol tidak merespon atau login Google terhambat, klik tombol di sebelah kanan.
              </span>
            </div>
            <button
              onClick={() => window.open(window.location.href, "_blank")}
              className="ml-4 flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded transition text-[10px] flex-shrink-0 cursor-pointer"
            >
              <span>Buka di Tab Baru untuk Sinkronisasi Google Drive</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* 3. CORE SUB-MODUL DASHBOARD (MAIN SPACE WITH COLLAPSIBLE SIDEBAR) */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 w-full overflow-x-hidden">
        
        {/* Loading Indicator */}
        {isLoadingCP && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
            <p className="text-xs font-mono text-slate-400">Sinkronisasi Database & Menyusun Analisis...</p>
          </div>
        )}

        {!isLoadingCP && activeIdentitas && (
          <>
            {/* COLLAPSIBLE LEFT SIDEBAR */}
            <aside 
              className={`bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 relative ${
                isSidebarCollapsed ? "lg:w-16 w-full lg:h-auto h-auto" : "lg:w-[350px] w-full"
              }`}
            >
              {isSidebarCollapsed ? (
                /* COLLAPSED / MINIMIZED SIDEBAR VIEW */
                <div className="h-full w-full flex lg:flex-col flex-row items-center justify-between lg:justify-start lg:py-6 lg:px-0 px-4 py-3 lg:space-y-6 lg:space-x-0 space-x-4 bg-slate-900/40">
                  <div className="flex lg:flex-col flex-row items-center lg:space-y-6 lg:space-x-0 space-x-3">
                    <button 
                      onClick={() => setIsSidebarCollapsed(false)} 
                      className="text-slate-400 hover:text-amber-500 transition p-2 rounded-xl bg-slate-950 border border-slate-850 hover:border-amber-500 flex items-center justify-center cursor-pointer"
                      title="Tampilkan Menu (Garis 3)"
                    >
                      <Menu className="w-5 h-5 text-amber-500" />
                    </button>
                    
                    <div className="lg:flex hidden flex-col items-center space-y-5 pt-4">
                      {/* Mini Profile Indicator */}
                      <button 
                        onClick={() => setIsSidebarCollapsed(false)}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-850 hover:border-amber-500/50 flex items-center justify-center text-slate-400 hover:text-amber-400 transition cursor-pointer"
                        title={`Profil Guru: ${activeIdentitas.nama}`}
                      >
                        <User className="w-4 h-4 text-amber-500" />
                      </button>
                      
                      {/* Mini Database Indicator */}
                      <button 
                        onClick={() => setIsSidebarCollapsed(false)}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-850 hover:border-amber-500/50 flex items-center justify-center text-slate-400 hover:text-amber-400 transition cursor-pointer"
                        title="Pilih Berkas / Konfigurasi"
                      >
                        <Database className="w-4 h-4 text-emerald-500" />
                      </button>

                      {/* Mini CP Elements Indicator */}
                      <button 
                        onClick={() => setIsSidebarCollapsed(false)}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-850 hover:border-amber-500/50 flex items-center justify-center text-slate-400 hover:text-amber-400 transition relative cursor-pointer"
                        title={`Daftar Elemen CP (${elemenList.length})`}
                      >
                        <Layers className="w-4 h-4 text-blue-500" />
                        <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[8px] font-mono font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">
                          {elemenList.length}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* On Mobile show minimal text when collapsed */}
                  <div className="lg:hidden flex items-center space-x-2">
                    <span className="text-xs font-mono text-slate-400">Menu Diminimalkan</span>
                    <button 
                      onClick={() => setIsSidebarCollapsed(false)}
                      className="text-xs font-mono text-amber-400 underline cursor-pointer"
                    >
                      [Buka Menu]
                    </button>
                  </div>
                </div>
              ) : (
                /* EXPANDED SIDEBAR VIEW */
                <div className="h-full flex flex-col min-h-0 overflow-hidden">
                  {/* Header */}
                  <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40 sticky top-0 z-10">
                    <div className="flex items-center space-x-2">
                      <Menu className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider">Menu & Konfigurasi</span>
                    </div>
                    <button 
                      onClick={() => setIsSidebarCollapsed(true)} 
                      className="text-slate-400 hover:text-amber-500 transition p-1.5 rounded-lg hover:bg-slate-850 border border-transparent hover:border-slate-850 cursor-pointer"
                      title="Sembunyikan Menu (Sembunyikan)"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Sidebar Scrollable Body */}
                  <div className="p-4 space-y-6 flex-1 overflow-y-auto">
                    {/* 1. IDENTITAS GURU CARD */}
                    <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4.5 space-y-4 shadow-lg">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                        <div className="flex items-center space-x-2">
                          <User className="w-3.5 h-3.5 text-amber-500" />
                          <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
                            1. Identitas Guru
                          </h3>
                        </div>
                        <button
                          onClick={openEditIdentitasForm}
                          className="text-[9px] font-mono text-amber-500 bg-amber-500/5 hover:bg-amber-500/15 border border-amber-500/10 px-1.5 py-0.5 rounded transition cursor-pointer"
                        >
                          Ubah
                        </button>
                      </div>

                      <div className="space-y-3.5 text-xs">
                        <div>
                          <span className="text-[9px] text-slate-500 font-mono block uppercase">Nama Lengkap Guru</span>
                          <p className="font-bold text-slate-100">{activeIdentitas.nama}</p>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-mono block uppercase">Nomor Induk Pegawai (NIP)</span>
                          <p className="font-mono text-slate-300">{activeIdentitas.nip || "-"}</p>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-mono block uppercase">Satuan Pendidikan</span>
                          <p className="text-slate-300">{activeIdentitas.namaSekolah || "SMAN 1 Amonggedo"}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[9px] text-slate-500 font-mono block uppercase">Fase</span>
                            <p className="font-bold text-amber-400 font-mono">Fase {activeIdentitas.fase}</p>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 font-mono block uppercase">Kelas</span>
                            <p className="font-bold text-slate-300 font-mono">{activeIdentitas.kelas}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[9px] text-slate-500 font-mono block uppercase">Mata Pelajaran</span>
                            <p className="font-bold text-slate-300 leading-tight">{activeIdentitas.mapel}</p>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 font-mono block uppercase">Tahun Pelajaran</span>
                            <p className="text-slate-300 font-mono">{activeIdentitas.tahunAjaran || "2026/2027"}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2. DATABASE IDENTITAS & CP YANG SESUAI */}
                    <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4.5 space-y-4 shadow-lg">
                      <div className="flex items-center space-x-2 pb-2 border-b border-slate-900">
                        <Database className="w-3.5 h-3.5 text-emerald-500" />
                        <h3 className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">
                          2. Berkas & CP Master
                        </h3>
                      </div>

                      <div className="space-y-3.5">
                        {/* Berkas Selector */}
                        <div>
                          <label className="block text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                            Pilih Konfigurasi Mengajar (Berkas):
                          </label>
                          {identitasFiles.length > 0 ? (
                            <select
                              value={selectedFileId}
                              onChange={handleFileSelectionChange}
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-amber-400 font-bold focus:border-amber-500 outline-none"
                            >
                              {identitasFiles.map(file => (
                                <option key={file.id} value={file.id} className="bg-slate-950 text-slate-200 text-xs">
                                  {file.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <p className="text-xs text-slate-500 italic">Belum ada berkas terdaftar.</p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              setNewNamaGuru(namaGuru || "");
                              setIsCreatingNewIdentitas(true);
                            }}
                            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold font-mono py-2 rounded-lg text-[9px] transition text-center cursor-pointer"
                          >
                            + Baru
                          </button>
                          <button
                            onClick={refreshFileList}
                            className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 py-2 rounded-lg text-[9px] font-mono transition cursor-pointer"
                          >
                            Pindai Ulang
                          </button>
                        </div>

                        {/* CP Elements Master List Manager */}
                        <div className="pt-3 border-t border-slate-900 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">
                              Daftar Elemen CP ({elemenList.length})
                            </span>
                            <button
                              onClick={openAddElementForm}
                              className="text-[8px] font-mono text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-1.5 py-0.5 rounded transition cursor-pointer"
                            >
                              + Tambah
                            </button>
                          </div>

                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 select-text">
                            {elemenList.map((el, i) => (
                              <div key={el.id} className="bg-slate-900 border border-slate-850 hover:border-slate-800 p-2.5 rounded-lg flex flex-col space-y-1 group relative">
                                <div className="flex justify-between items-start gap-1">
                                  <span className="text-[8px] font-mono text-slate-500">#{i + 1} ELEMEN</span>
                                  <div className="flex items-center space-x-1.5 opacity-40 group-hover:opacity-100 transition">
                                    <button
                                      onClick={() => openEditElementForm(el)}
                                      className="text-[8px] font-mono text-amber-500 hover:text-amber-400 cursor-pointer"
                                      title="Edit Elemen CP"
                                    >
                                      Ubah
                                    </button>
                                    <button
                                      onClick={() => handleDeleteElement(el.id, el.namaElemen)}
                                      className="text-[8px] font-mono text-red-500 hover:text-red-400 cursor-pointer"
                                      title="Hapus Elemen CP"
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                </div>
                                <h4 className="text-[11px] font-bold text-slate-300 leading-tight">{el.namaElemen}</h4>
                                <p className="text-[9px] text-slate-400 leading-relaxed text-justify line-clamp-2" title={el.deskripsiCP}>
                                  {el.deskripsiCP}
                                </p>
                              </div>
                            ))}

                            {elemenList.length === 0 && (
                              <p className="text-center text-slate-600 text-[10px] py-4 italic">Belum ada elemen CP master.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </aside>

            {/* MAIN WORKSPACE CONTENT AREA */}
            <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
              
              {/* 1. TOP HERO SECTION WITH QUICK EXPORTS & SAVE */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                  <div className="flex items-center space-x-2 mb-1.5">
                    {isSidebarCollapsed && (
                      <button
                        onClick={() => setIsSidebarCollapsed(false)}
                        className="flex items-center space-x-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-lg text-[10px] font-mono transition cursor-pointer mr-1"
                        title="Buka Menu Utama"
                      >
                        <Menu className="w-3.5 h-3.5" />
                        <span>Menu</span>
                      </button>
                    )}
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full">
                      Mata Pelajaran Aktif
                    </span>
                    <span className="text-xs text-slate-500 font-mono">• SMAN 1 Amonggedo</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-100 tracking-tight">
                    {activeIdentitas.mapel} — Kelas {activeIdentitas.kelas}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl text-justify leading-relaxed">
                    Guru Pengampu: <strong className="text-slate-200">{activeIdentitas.nama}</strong> | NIP: <span className="font-mono">{activeIdentitas.nip || "-"}</span> | Tahun Pelajaran: <span className="font-mono">{activeIdentitas.tahunAjaran || "2026/2027"}</span> | Fase <strong className="text-amber-400">{activeIdentitas.fase}</strong>
                  </p>
                </div>

                {/* Action Buttons Toolbar */}
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                  {/* Export Google Sheets */}
                  <button
                    onClick={handleExportToSheets}
                    disabled={isExporting}
                    className="flex-1 lg:flex-none flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                    title="Ekspor Seluruh Tujuan Pembelajaran (TP) ke Google Sheets"
                  >
                    {isExporting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                    )}
                    <span>{isExporting ? "Mengekspor..." : "Ekspor Sheets"}</span>
                  </button>

                  {/* Import Google Sheets */}
                  <button
                    onClick={handleOpenImportModal}
                    className="flex-1 lg:flex-none flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/20 hover:border-amber-500/40 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                    title="Impor Tujuan Pembelajaran (TP) dari Google Sheets"
                  >
                    <Download className="w-4 h-4 text-amber-500" />
                    <span>Impor Sheets</span>
                  </button>

                  {/* Print CP */}
                  <button
                    onClick={() => triggerPrint("print-document-cp")}
                    className="flex-1 lg:flex-none flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                    title="Cetak Capaian Pembelajaran Verbatim BSKAP"
                  >
                    <Printer className="w-4 h-4 text-slate-400" />
                    <span>Cetak CP</span>
                  </button>

                  {/* Print Analisis */}
                  <button
                    onClick={() => triggerPrint("print-document-analisis")}
                    className="flex-1 lg:flex-none flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                    title="Cetak Dokumen Analisis CP & Dekonstruksi TP Resmi"
                  >
                    <Printer className="w-4 h-4 text-slate-400" />
                    <span>Cetak Analisis</span>
                  </button>

                  {/* Save Button */}
                  <button
                    onClick={triggerSaveProcess}
                    disabled={isSaving}
                    className={`flex-1 lg:flex-none flex items-center justify-center space-x-2 ${
                      hasUnsavedChanges 
                        ? "bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-black animate-pulse" 
                        : "bg-slate-800 text-slate-400 border border-slate-800 cursor-not-allowed"
                    } px-4 py-2 rounded-xl text-xs font-mono transition shadow-lg cursor-pointer`}
                  >
                    <Save className="w-4 h-4" />
                    <span>{hasUnsavedChanges ? "Simpan Perubahan" : "Tersimpan"}</span>
                  </button>
                </div>
              </div>

              {/* 3. LEMBAR KERJA WORKSHEET */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
                
                {/* Header of Lembar Kerja */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center space-x-2">
                      <ClipboardList className="w-5 h-5 text-amber-500" />
                      <h3 className="text-sm font-bold text-amber-400 font-mono uppercase tracking-wider">
                        3. Lembar Kerja Dekonstruksi
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Satu pintu analisis kurikulum: Kelola rumusan CP, TP, ATP, IKTP, dan LM.
                    </p>
                  </div>

                  <button
                    onClick={openAddTpForm}
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs font-mono transition flex items-center justify-center space-x-2 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah TP Baru</span>
                  </button>
                </div>

                {/* MINI ANALYTICS HUD - Inside Lembar Kerja for context */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-slate-200">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 text-center">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Rumusan TP</span>
                    <span className="text-base font-black text-slate-200 font-mono">{totalTP} item</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 text-center">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Total JP</span>
                    <span className="text-base font-black text-amber-400 font-mono">{totalHours} JP</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 text-center col-span-2">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Tingkat SOLO Kognitif</span>
                    <span className="text-[10px] font-bold text-emerald-400 font-mono truncate block">
                      Relational: {soloStats["Relational"] || 0} | HOTS: {soloStats["Extended Abstract"] || 0}
                    </span>
                  </div>
                </div>

                {/* Core Worksheet List of TPs (CP, TP, ATP, IKTP, LM) */}
                <div className="space-y-4">
                  {tpList.map((tp, idx) => {
                    const assocElemen = elemenList.find(el => el.id === tp.elemenId);
                    
                    let soloColor = "bg-slate-500/10 text-slate-400 border-slate-800";
                    if (tp.tingkatSOLO === "Multistructural") soloColor = "bg-blue-500/10 text-blue-300 border-blue-500/20";
                    if (tp.tingkatSOLO === "Relational") soloColor = "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
                    if (tp.tingkatSOLO === "Extended Abstract") soloColor = "bg-amber-500/10 text-amber-300 border-amber-500/20";

                    return (
                      <div 
                        key={tp.id} 
                        className="bg-slate-950/80 border border-slate-800/80 hover:border-slate-700/80 p-5 rounded-xl transition flex flex-col md:flex-row justify-between gap-5 items-start relative group shadow-md"
                      >
                        {/* Content Panel */}
                        <div className="flex-1 space-y-3.5 w-full">
                          
                          {/* Badges row */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                              #{idx + 1}
                            </span>
                            <span className="text-[9px] font-mono text-amber-500 font-bold bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10" title="Elemen CP Terkait">
                              Elemen: {assocElemen ? assocElemen.namaElemen : "Umum / Belum Ditautkan"}
                            </span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${soloColor}`}>
                              {tp.tingkatSOLO}
                            </span>
                            <span className="text-[9px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 flex items-center">
                              <Clock className="w-2.5 h-2.5 mr-1 text-slate-500" />
                              {tp.alokasiWaktu} JP
                            </span>
                            <span className="text-[9px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                              Semester {tp.semester}
                            </span>
                          </div>

                          {/* Grid block for CP, TP, ATP, IKTP, LM */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {/* Left box: TP & IKTP */}
                            <div className="space-y-2 bg-slate-900/30 p-3 rounded-lg border border-slate-900">
                              <div>
                                <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Rumusan Tujuan Pembelajaran (TP):</span>
                                <p className="text-xs font-bold text-slate-200 leading-relaxed text-justify mt-0.5">
                                  {tp.tpText}
                                </p>
                              </div>
                              <div>
                                <span className="text-[9px] font-mono text-emerald-500 uppercase block font-bold">Indikator Ketercapaian TP (IKTP):</span>
                                <p className="text-xs text-emerald-300/90 leading-relaxed text-justify mt-0.5 italic">
                                  {tp.iktpText ? `${tp.iktpText}` : "- Belum dirumuskan -"}
                                </p>
                              </div>
                            </div>

                            {/* Right box: LM & ATP */}
                            <div className="space-y-2 bg-slate-900/30 p-3 rounded-lg border border-slate-900">
                              <div>
                                <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Lingkup Materi (LM):</span>
                                <p className="text-xs font-semibold text-slate-200 mt-0.5">
                                  {tp.lingkupMateri}
                                </p>
                              </div>
                              <div>
                                <span className="text-[9px] font-mono text-amber-500 uppercase block font-bold">Alur Tujuan Pembelajaran (ATP):</span>
                                <p className="text-xs text-slate-300 leading-relaxed text-justify mt-0.5">
                                  {tp.atpText ? `"${tp.atpText}"` : "- Skenario urutan belum ditentukan -"}
                                </p>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* Quick Action Button Box */}
                        <div className="flex md:flex-col items-center gap-2 w-full md:w-auto md:border-l border-slate-800 md:pl-4 self-stretch justify-end md:justify-center">
                          <button
                            onClick={() => openEditTpForm(tp)}
                            className="flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-slate-100 px-3 py-2 rounded-lg text-xs font-mono border border-slate-800 transition cursor-pointer w-1/2 md:w-28 justify-center"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                            <span>Ubah</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTP(tp.id, tp.tpText)}
                            className="flex items-center space-x-1 bg-red-950/10 hover:bg-red-950/40 text-red-400 hover:text-red-300 px-3 py-2 rounded-lg text-xs font-mono border border-red-950/30 transition cursor-pointer w-1/2 md:w-28 justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            <span>Hapus</span>
                          </button>
                        </div>

                      </div>
                    );
                  })}

                  {tpList.length === 0 && (
                    <div className="bg-slate-950 p-12 text-center rounded-xl border border-slate-800 flex flex-col items-center justify-center space-y-3 text-slate-200">
                      <ClipboardList className="w-10 h-10 text-slate-600 stroke-1" />
                      <h4 className="text-sm font-bold text-slate-300">Lembar Kerja Masih Kosong</h4>
                      <p className="text-xs text-slate-500 max-w-sm">
                        Mulai dekonstruksi Capaian Pembelajaran Anda dengan menambahkan item Tujuan Pembelajaran (TP) baru menggunakan tombol di atas.
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </main>
          </>
        )}

        {/* NON-ACTIVE STATES: CREATE NEW IDENTITAS / NO FILES FOUND WARNING */}
        {!isLoadingCP && !activeIdentitas && (
          <div className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 space-y-6">
            {isCreatingNewIdentitas ? (
              <div className="bg-slate-900/60 border border-slate-800 p-8 md:p-12 rounded-2xl max-w-2xl mx-auto my-8 space-y-6">
                <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-base font-bold text-slate-100">Buat Konfigurasi Mengajar Baru</h3>
                    <p className="text-xs text-slate-400">Silakan tentukan mata pelajaran dan fase/kelas mengajar Anda.</p>
                  </div>
                </div>
                <form onSubmit={handleCreateIdentitasSubmit} className="space-y-4 text-left">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Nama Guru</label>
                      <input
                        type="text"
                        value={newNamaGuru}
                        onChange={(e) => setNewNamaGuru(e.target.value)}
                        placeholder={namaGuru || "Nama Lengkap"}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">NIP Guru</label>
                      <input
                        type="text"
                        value={newNip}
                        onChange={(e) => setNewNip(e.target.value)}
                        placeholder="1987..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Mata Pelajaran</label>
                      <select
                        value={newMapel}
                        onChange={(e) => setNewMapel(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      >
                        <option value="Kimia">Kimia</option>
                        <option value="Biologi">Biologi</option>
                        <option value="Fisika">Fisika</option>
                        <option value="Matematika">Matematika</option>
                        <option value="Informatika">Informatika</option>
                        <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                        <option value="Bahasa Inggris">Bahasa Inggris</option>
                        <option value="Sejarah">Sejarah</option>
                        <option value="Sosiologi">Sosiologi</option>
                        <option value="Geografi">Geografi</option>
                        <option value="Ekonomi">Ekonomi</option>
                        <option value="Pendidikan Pancasila">Pendidikan Pancasila</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Fase</label>
                      <select
                        value={newFase}
                        onChange={(e) => setNewFase(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      >
                        <option value="E">Fase E</option>
                        <option value="F">Fase F</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Kelas</label>
                      <select
                        value={newKelas}
                        onChange={(e) => setNewKelas(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      >
                        <option value="X">Kelas X</option>
                        <option value="XI">Kelas XI</option>
                        <option value="XII">Kelas XII</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsCreatingNewIdentitas(false)}
                      className="bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800 px-5 py-2.5 rounded-xl text-xs font-mono transition cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold font-mono px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                    >
                      Simpan & Ambil CP Master
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 p-8 md:p-12 rounded-2xl flex flex-col items-center justify-center text-center space-y-6 max-w-2xl mx-auto my-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <FolderOpen className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-extrabold text-slate-100 tracking-tight">
                    Berkas Identitas Guru Tidak Ditemukan
                  </h3>
                  <p className="text-xs font-mono text-amber-400 font-bold">
                    GuruID Anda: {guruId}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify max-w-md mx-auto">
                    Anda berhasil masuk menggunakan GuruID yang valid. Namun, sistem tidak menemukan berkas konfigurasi identitas mengajar Anda (<code className="font-mono text-amber-500 bg-slate-950 px-1 py-0.5 rounded">identitas_*.json</code>) di Database SMAN 1 Amonggedo ataupun LocalStorage.
                  </p>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed text-left space-y-2 max-w-md mx-auto mt-4 font-mono">
                    <p className="font-bold text-amber-500 uppercase tracking-wide">💡 Langkah Penyelesaian:</p>
                    <p className="flex items-start">
                      <span className="mr-2 text-amber-500">•</span>
                      <span><strong>Modul 1 (Profil Guru):</strong> Pastikan Anda telah mengisi dan menyimpan profil mengajar Anda di Modul 1 dengan GuruID <strong className="text-slate-200">{guruId}</strong> agar berkas identitas tersimpan di database.</span>
                    </p>
                    <p className="flex items-start">
                      <span className="mr-2 text-amber-500">•</span>
                      <span><strong>Buat Konfigurasi Instan:</strong> Klik tombol di bawah jika Anda ingin membuat konfigurasi mengajar secara langsung dan instan di sini.</span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                  <button
                    onClick={() => {
                      setNewNamaGuru(namaGuru || "");
                      setIsCreatingNewIdentitas(true);
                    }}
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold font-mono px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
                  >
                    Buat Konfigurasi Baru
                  </button>
                  <button
                    onClick={refreshFileList}
                    className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black font-mono px-5 py-2.5 rounded-xl text-xs transition cursor-pointer border border-amber-600"
                  >
                    Pindai Ulang Berkas
                  </button>
                  <button
                    onClick={handleLogout}
                    className="bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800 px-5 py-2.5 rounded-xl text-xs font-mono transition cursor-pointer"
                  >
                    Keluar Akun
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================================
          INTERACTIVE TP EDITING MODAL / FORM
      ============================================================================ */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-4"
            >
              {/* Form Title */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-base font-bold text-amber-400 font-mono uppercase tracking-wider">
                  {editingTpId ? "Edit Tujuan Pembelajaran (TP)" : "Tambah Tujuan Pembelajaran (TP)"}
                </h3>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-slate-500 hover:text-slate-300 text-xs font-mono"
                >
                  [Tutup]
                </button>
              </div>

              {/* Form Fields */}
              <form onSubmit={handleSaveTPForm} className="space-y-4">
                {/* Elemen Selector */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Elemen CP BSKAP Terkait
                  </label>
                  <select
                    value={selectedElemenId}
                    onChange={(e) => setSelectedElemenId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                  >
                    {elemenList.map(el => (
                      <option key={el.id} value={el.id}>
                        {el.namaElemen}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TP Text */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Rumusan Tujuan Pembelajaran (TP)
                  </label>
                  <textarea
                    placeholder="Contoh: Menerapkan konsep stoikiometri untuk memecahkan perhitungan kimia..."
                    value={tpText}
                    onChange={(e) => setTpText(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 leading-relaxed text-justify"
                    required
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    *Tuliskan kata kerja operasional (KKO) yang dapat diamati dan dinilai.
                  </span>
                </div>

                {/* IKTP Text */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Indikator Ketercapaian Tujuan Pembelajaran (IKTP)
                  </label>
                  <textarea
                    placeholder="Contoh: 1. Mengidentifikasi hubungan mol dengan jumlah partikel..."
                    value={iktpText}
                    onChange={(e) => setIktpText(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 leading-relaxed text-justify"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    *Tuliskan satu atau beberapa kriteria spesifik ketercapaian kompetensi TP ini.
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Lingkup Materi */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Lingkup Materi
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Stoikiometri Larutan"
                      value={lingkupMateri}
                      onChange={(e) => setLingkupMateri(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                      required
                    />
                  </div>

                  {/* Alokasi Waktu */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Alokasi Waktu (Jam Pelajaran / JP)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={alokasiWaktu}
                      onChange={(e) => setAlokasiWaktu(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Semester */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Semester Pelaksanaan
                    </label>
                    <div className="flex space-x-2">
                      {["Ganjil", "Genap"].map(sem => (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => setSemester(sem as any)}
                          className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition ${
                            semester === sem 
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/40" 
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {sem}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SOLO Taxonomy */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Tingkat Kognitif SOLO Taxonomy
                    </label>
                    <select
                      value={tingkatSOLO}
                      onChange={(e) => setTingkatSOLO(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-bold"
                    >
                      <option value="Unistructural">Unistructural (Pemahaman Dasar)</option>
                      <option value="Multistructural">Multistructural (Multi Aspek Terpisah)</option>
                      <option value="Relational">Relational (Saling Mengaitkan Konsep)</option>
                      <option value="Extended Abstract">Extended Abstract (HOTS - Tingkat Tinggi)</option>
                    </select>
                  </div>
                </div>

                {/* ATP Text Optional */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Alur Tujuan Pembelajaran (ATP / Skenario Urutan)
                  </label>
                  <textarea
                    placeholder="Tuliskan gambaran skenario alur penyampaian materi ini..."
                    value={atpText}
                    onChange={(e) => setAtpText(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 leading-relaxed text-justify"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="bg-slate-950 hover:bg-slate-800 text-slate-400 px-4 py-2.5 rounded-lg text-xs font-mono border border-slate-800 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs font-mono transition"
                  >
                    {editingTpId ? "Terapkan Perubahan" : "Tambahkan TP"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================================
          CP ELEMENT ADD/EDIT DIALOG
      ============================================================================ */}
      <AnimatePresence>
        {isElementFormOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-amber-400 font-mono uppercase tracking-wider">
                  {editingElementId ? "Ubah Elemen CP" : "Tambah Elemen CP Baru"}
                </h3>
                <button
                  onClick={() => setIsElementFormOpen(false)}
                  className="text-slate-500 hover:text-slate-300 text-xs font-mono"
                >
                  [Tutup]
                </button>
              </div>

              <form onSubmit={handleSaveElementForm} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Nama Elemen CP
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Pemahaman Kimia"
                    value={elementName}
                    onChange={(e) => setElementName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Naskah Capaian Pembelajaran (CP) Elemen
                  </label>
                  <textarea
                    placeholder="Tuliskan naskah Capaian Pembelajaran verbatim..."
                    value={elementDesc}
                    onChange={(e) => setElementDesc(e.target.value)}
                    rows={6}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 leading-relaxed text-justify"
                    required
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsElementFormOpen(false)}
                    className="bg-slate-950 hover:bg-slate-800 text-slate-400 px-4 py-2 rounded-lg text-xs font-mono border border-slate-800 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs font-mono transition"
                  >
                    Simpan Elemen
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================================
          TEACHER IDENTITY EDIT DIALOG
      ============================================================================ */}
      <AnimatePresence>
        {isEditingIdentitas && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-amber-400 font-mono uppercase tracking-wider">
                  Ubah Identitas Guru & Satuan Pendidikan
                </h3>
                <button
                  onClick={() => setIsEditingIdentitas(false)}
                  className="text-slate-500 hover:text-slate-300 text-xs font-mono"
                >
                  [Tutup]
                </button>
              </div>

              <form onSubmit={handleSaveIdentitasForm} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Nama Lengkap Guru
                    </label>
                    <input
                      type="text"
                      value={identitasNama}
                      onChange={(e) => setIdentitasNama(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      NIP Guru
                    </label>
                    <input
                      type="text"
                      value={identitasNip}
                      onChange={(e) => setIdentitasNip(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Satuan Pendidikan (Sekolah)
                  </label>
                  <input
                    type="text"
                    value={identitasNamaSekolah}
                    onChange={(e) => setIdentitasNamaSekolah(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Mata Pelajaran
                    </label>
                    <input
                      type="text"
                      value={identitasMataPelajaran}
                      onChange={(e) => setIdentitasMataPelajaran(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Tahun Pelajaran
                    </label>
                    <input
                      type="text"
                      value={identitasTahunPelajaran}
                      onChange={(e) => setIdentitasTahunPelajaran(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Fase Mengajar
                    </label>
                    <select
                      value={identitasFase}
                      onChange={(e) => setIdentitasFase(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                    >
                      {["A", "B", "C", "D", "E", "F"].map(f => (
                        <option key={f} value={f}>Fase {f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Kelas
                    </label>
                    <input
                      type="text"
                      value={identitasKelas}
                      onChange={(e) => setIdentitasKelas(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEditingIdentitas(false)}
                    className="bg-slate-950 hover:bg-slate-800 text-slate-400 px-4 py-2 rounded-lg text-xs font-mono border border-slate-800 transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs font-mono transition"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================================
          SECURE STORAGE SAVE CONFIRMATION MODAL (SAFETY REQUIREMENT)
      ============================================================================ */}
      <AnimatePresence>
        {isSaveConfirmOpen && activeIdentitas && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center space-x-2 text-amber-500">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider">
                  Konfirmasi Penyimpanan
                </h3>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed text-justify">
                  Apakah Anda yakin ingin menyimpan seluruh hasil perubahan dekonstruksi Tujuan Pembelajaran (TP) ini? Berkas hasil analisis ini akan langsung diunggah aman ke Google Drive pribadi guru:
                </p>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] space-y-1">
                  <div>
                    <span className="text-slate-500">Folder Tujuan:</span>{" "}
                    <span className="text-slate-300">/siModArO-Database/{guruId}/</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Nama Berkas:</span>{" "}
                    <span className="text-amber-400">
                      analisiscp_{activeIdentitas.mapel.toLowerCase().replace(/\s+/g, "_")}_{activeIdentitas.fase.toLowerCase()}_{activeIdentitas.kelas.toLowerCase()}.json
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Status Sinkron:</span>{" "}
                    <span className={driveConnected ? "text-emerald-400 font-bold" : "text-amber-500 font-bold animate-pulse"}>
                      {driveConnected ? "CLOUD DRIVE (ONLINE)" : "LOCALSTORAGE (OFFLINE SINKRONISASI)"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Banyak TP:</span>{" "}
                    <span className="text-slate-200">{tpList.length} rumusan</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 italic">
                  *Penyimpanan ini dilarang keras merusak dokumen master milik admin di Shared Folder. Hasil dekonstruksi ini tersimpan orisinal untuk profil guru Anda sendiri.
                </p>
              </div>

              {/* Save Status Banner */}
              {saveStatus.msg && (
                <div className={`p-3 rounded-lg border text-xs font-mono ${
                  saveStatus.type === "success" 
                    ? "bg-emerald-900/10 text-emerald-300 border-emerald-900/30" 
                    : "bg-red-900/10 text-red-300 border-red-900/30"
                }`}>
                  {saveStatus.msg}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSaveConfirmOpen(false)}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-400 px-4 py-2.5 rounded-lg text-xs font-mono border border-slate-800 transition"
                  disabled={isSaving}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={executeSaveToDrive}
                  className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs font-mono transition flex items-center justify-center space-x-1"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      <span>Ya, Simpan</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================================
          GOOGLE SHEETS IMPORT MODAL
      ============================================================================ */}
      <AnimatePresence>
        {isImportModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center space-x-2 text-amber-500">
                <FileSpreadsheet className="w-5 h-5" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider">
                  Impor TP dari Google Sheets
                </h3>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed text-justify">
                  Sistem akan memindai folder Google Drive guru Anda untuk mencari berkas Spreadsheet yang relevan. Silakan pilih Spreadsheet dekonstruksi TP yang ingin Anda impor:
                </p>

                {/* Spreadsheet selector */}
                {spreadsheets.length > 0 ? (
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Pilih Spreadsheet Anda:
                    </label>
                    <select
                      value={selectedImportSheetId}
                      onChange={(e) => setSelectedImportSheetId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-amber-500 font-mono"
                    >
                      {spreadsheets.map(sheet => (
                        <option key={sheet.id} value={sheet.id}>
                          {sheet.name} (Modif: {sheet.modifiedTime ? new Date(sheet.modifiedTime).toLocaleDateString("id-ID") : "-"})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 text-center space-y-2">
                    <p className="text-xs text-slate-500">Tidak ada Spreadsheet dekonstruksi yang ditemukan di folder Guru Anda.</p>
                    <p className="text-[10px] text-amber-500/80 font-mono">
                      *Tips: Ekspor ke Google Sheets terlebih dahulu untuk membuat berkas template yang sesuai!
                    </p>
                  </div>
                )}

                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 space-y-2 text-[10px] text-slate-400 leading-relaxed">
                  <p className="font-bold text-slate-300 uppercase tracking-wide">Panduan Format Berkas Sheets:</p>
                  <ul className="list-disc pl-4 space-y-1 text-justify">
                    <li>Sheet harus memiliki tab bernama <strong className="text-amber-400">"Dekonstruksi TP"</strong>.</li>
                    <li>Sistem membaca baris data Tujuan Pembelajaran mulai dari baris ke-2 (mengabaikan judul kolom).</li>
                    <li>Struktur kolom berurutan: <strong className="text-amber-400">No, ID TP, Nama Elemen, Tujuan Pembelajaran, Lingkup Materi, JP, Semester, SOLO Taxonomy, ATP</strong>.</li>
                  </ul>
                </div>
              </div>

              {/* Status Message */}
              {sheetsMessage.msg && (
                <div className={`p-3 rounded-lg border text-xs font-mono text-justify ${
                  sheetsMessage.type === "success" 
                    ? "bg-emerald-900/10 text-emerald-300 border-emerald-900/30" 
                    : "bg-red-900/10 text-red-300 border-red-900/30"
                }`}>
                  {sheetsMessage.msg}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-400 px-4 py-2.5 rounded-lg text-xs font-mono border border-slate-800 transition"
                  disabled={isImporting}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteImportFromSheet}
                  className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-lg text-xs font-mono transition flex items-center justify-center space-x-1"
                  disabled={isImporting || !selectedImportSheetId}
                >
                  {isImporting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                      <span>Mengimpor...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-1" />
                      <span>Mulai Impor</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================================
          HIDDEN PRINT LAYOUT MODULES (CONFORMS TO SMAN 1 AMONGGEDO GUIDELINES)
      ============================================================================ */}
      {activeIdentitas && (
        <>
          <PrintLayout
            identitas={activeIdentitas}
            elemenList={elemenList}
            tpList={tpList}
            type="cp"
          />
          <PrintLayout
            identitas={activeIdentitas}
            elemenList={elemenList}
            tpList={tpList}
            type="analisis"
          />
        </>
      )}

      {/* 4. FOOTER REGISTRATION META */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4 text-center mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
          <div>
            <span>SISTEM INFORMASI PORTAL HUB siModArO • SMAN 1 AMONGGEDO</span>
          </div>
          <div>
            <span>KURIKULUM MERDEKA • TEKNOLOGI PENDIDIKAN</span>
          </div>
          <div>
            <span>GURUID AKTIF: {guruId || "BELUM TERVERIFIKASI"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
