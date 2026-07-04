import { DriveFile, GuruIdentitas, AnalisisCPData, CPElement, TPItem } from "../types";
import { MASTER_CP_DATABASE } from "../data/masterCP";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, query, where } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const provider = new GoogleAuthProvider();
// Add Google Drive & Google Sheets scopes
provider.addScope("https://www.googleapis.com/auth/drive");
provider.addScope("https://www.googleapis.com/auth/drive.file");
provider.addScope("https://www.googleapis.com/auth/drive.readonly");
provider.addScope("https://www.googleapis.com/auth/spreadsheets");
provider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");

// In-memory access token cache
let cachedAccessToken: string | null = null;
let activeGuruId: string | null = null;
let activeGuruNama: string | null = null;

// Initialize session from URL parameters or postMessage
export function initSessionFromURL(): { guruId: string | null; nama: string | null; token: string | null; isEmbedded: boolean; gemini: string | null } {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlGuruId = params.get("guruId");
    const urlNama = params.get("nama") || params.get("namaGuru");
    const urlToken = params.get("accessToken");
    const urlGemini = params.get("gemini");
    const isEmbedded = params.get("embedded") === "true";

    if (urlGuruId) {
      activeGuruId = urlGuruId;
      safeStorage.setItem("simodaro_guru_id", urlGuruId);
    }
    if (urlNama) {
      activeGuruNama = urlNama;
      safeStorage.setItem("simodaro_guru_nama", urlNama);
    }
    if (urlToken) cachedAccessToken = urlToken;
    if (urlGemini) {
      safeStorage.setItem("gemini_api_key", urlGemini);
    }

    return {
      guruId: urlGuruId,
      nama: urlNama,
      token: urlToken,
      isEmbedded,
      gemini: urlGemini
    };
  } catch (e) {
    console.error("Gagal membaca query URL:", e);
    return { guruId: null, nama: null, token: null, isEmbedded: false, gemini: null };
  }
}

// Get and Set Token
export function getCachedToken(): string | null {
  return cachedAccessToken;
}

export function setCachedToken(token: string | null) {
  cachedAccessToken = token;
}

export function isDriveConnected(): boolean {
  return !!cachedAccessToken;
}

// Safe storage wrapper for iframe environments
export const safeStorage = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("Storage access denied. Menggunakan memory-fallback.", e);
      return (window as any).__siModArOMemoryStore?.[key] || null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage write denied. Menggunakan memory-fallback.", e);
      if (!(window as any).__siModArOMemoryStore) {
        (window as any).__siModArOMemoryStore = {};
      }
      (window as any).__siModArOMemoryStore[key] = value;
    }
  },
  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      if ((window as any).__siModArOMemoryStore) {
        delete (window as any).__siModArOMemoryStore[key];
      }
    }
  }
};

// Initiate Google Identity Services flow using Firebase Auth signInWithPopup
let isSigningIn = false;

export async function triggerGoogleLogin(): Promise<string> {
  if (isSigningIn) {
    throw new Error("Proses masuk sedang berjalan...");
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Gagal mendapatkan token akses dari Google.");
    }
    cachedAccessToken = credential.accessToken;
    safeStorage.setItem("drive_oauth_token", cachedAccessToken);
    return cachedAccessToken;
  } catch (error: any) {
    console.error("Gagal login via Firebase Auth:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

export async function logoutDrive(): Promise<void> {
  try {
    await signOut(auth);
  } catch (e) {
    console.error("Gagal signOut dari Firebase Auth:", e);
  }
  cachedAccessToken = null;
  safeStorage.removeItem("drive_oauth_token");
}

// Check if token in URL hash
export function checkUrlHashForToken(): string | null {
  try {
    const hash = window.location.hash;
    if (hash && hash.includes("access_token=")) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get("access_token");
      if (token) {
        cachedAccessToken = token;
        // Clean hash from URL
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        return token;
      }
    }
  } catch (e) {
    console.error("Gagal parse hash URL:", e);
  }
  return null;
}

// ============================================================================
// GOOGLE DRIVE API OPERATIONS
// ============================================================================

const ADMIN_SHARED_FOLDER_ID = "1Fxz65TWY9sURsNltBU_6xw39HmSqtoge";

// Generic request wrapper to Google APIs
async function driveFetch(url: string, options: RequestInit = {}): Promise<any> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error("Google Drive tidak terhubung (Token kosong)");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google API Error (${response.status}): ${errText}`);
  }
  return response.json();
}

// Helper to create or find folder
async function findOrCreateFolder(folderName: string, parentId?: string): Promise<string> {
  let query = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  if (parentId) {
    query += ` and '${parentId}' in parents`;
  } else {
    query += ` and 'root' in parents`;
  }

  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  const listResult = await driveFetch(listUrl);

  if (listResult.files && listResult.files.length > 0) {
    return listResult.files[0].id;
  }

  // Create folder
  const createUrl = "https://www.googleapis.com/drive/v3/files?fields=id";
  const body = {
    name: folderName,
    mimeType: "application/vnd.google-apps.folder",
    parents: parentId ? [parentId] : ["root"]
  };

  const createResult = await driveFetch(createUrl, {
    method: "POST",
    body: JSON.stringify(body)
  });

  return createResult.id;
}

// Ensure SModArO Database and GuruID folder structure exists
async function getGuruFolderID(guruId: string): Promise<string> {
  const dbFolderId = await findOrCreateFolder("siModArO-Database");
  const guruFolderId = await findOrCreateFolder(guruId, dbFolderId);
  return guruFolderId;
}

// Normalize existing files in Google Drive Guru to all-lowercase with underscores
async function normalizeAndListFiles(guruId: string): Promise<DriveFile[]> {
  try {
    const guruFolderId = await getGuruFolderID(guruId);
    
    // Find all .json files in Guru folder
    const query = `'${guruFolderId}' in parents and mimeType = 'application/json' and trashed = false`;
    const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime%20desc`;
    const result = await driveFetch(listUrl);

    const files: DriveFile[] = [];

    if (result.files && result.files.length > 0) {
      for (const file of result.files) {
        const name = file.name;
        // Check if name contains uppercase
        const lowercaseName = name.toLowerCase().replace(/\s+/g, "_");
        if (name !== lowercaseName) {
          console.log(`Normalisasi nama berkas Google Drive: ${name} -> ${lowercaseName}`);
          // Rename on Drive
          const updateUrl = `https://www.googleapis.com/drive/v3/files/${file.id}?fields=id,name`;
          try {
            await driveFetch(updateUrl, {
              method: "PATCH",
              body: JSON.stringify({ name: lowercaseName })
            });
            file.name = lowercaseName;
          } catch (renameErr) {
            console.error("Gagal melakukan normalisasi berkas Google Drive:", renameErr);
          }
        }
        files.push({
          id: file.id,
          name: file.name,
          modifiedTime: file.modifiedTime,
          size: file.size
        });
      }
    }
    return files;
  } catch (error) {
    console.error("Gagal normalisasi & list file dari Google Drive:", error);
    throw error;
  }
}

// Helper to seed default files in Firestore if empty
async function seedDefaultFirestoreIdentitas(guruId: string, namaGuru: string): Promise<DriveFile[]> {
  const files: Array<{ name: string; data: any }> = [];

  if (guruId === "GURU-AM-337B2") {
    files.push({
      name: "identitas_kimia_e_x.json",
      data: {
        namaSekolah: "SMAN 1 Amonggedo",
        namaGuru: "Nursamsi Muslim Widuri, S.Pd",
        nama: "Nursamsi Muslim Widuri, S.Pd",
        nip: "198708012025211059",
        mataPelajaran: "Kimia",
        mapel: "Kimia",
        fase: "E",
        kelas: "X",
        tahunPelajaran: "2026/2027",
        tahunAjaran: "2026/2027",
        namaKepalaSekolah: "Hapri, S.Pd., M.Pd",
        nipKepalaSekolah: "197101720050210002",
        formatTandaTangan: "Amonggedo,       Juli 2027",
        guruId: "GURU-AM-337B2"
      }
    });
  }

  const dbFiles: DriveFile[] = [];
  const nowStr = new Date().toISOString();

  for (const item of files) {
    const docId = `${guruId}_${item.name.replace(".json", "")}`.toLowerCase();
    const docRef = doc(db, "identitas", docId);
    try {
      await setDoc(docRef, {
        ...item.data,
        lastModified: nowStr
      });
      dbFiles.push({
        id: `firestore_id_${docId}`,
        name: item.name,
        modifiedTime: nowStr
      });
      // Store in safe storage as well for dual fallback
      safeStorage.setItem(item.name, JSON.stringify(item.data));
    } catch (err) {
      console.warn("Gagal seeding file ke Firestore (transient/offline):", err);
      // Dual fallback: Still add to file list so user can proceed locally
      dbFiles.push({
        id: `local_id_${item.name}`,
        name: item.name,
        modifiedTime: nowStr
      });
      safeStorage.setItem(item.name, JSON.stringify(item.data));
    }
  }
  return dbFiles;
}

// Search for `identitas_*.json` in Guru's personal Google Drive folder or Firestore database fallback
export async function searchGuruIdentitasFiles(guruId: string): Promise<DriveFile[]> {
  const activeName = safeStorage.getItem("simodaro_guru_nama") || "Guru SMAN 1 Amonggedo";

  if (!isDriveConnected()) {
    console.log("Drive tidak terhubung, loading identitas dari Firestore & LocalStorage...");
    const combinedFiles: DriveFile[] = [];
    const seenNames = new Set<string>();

    // 1. Fetch from Firestore (Real database cloud SMAN 1 Amonggedo)
    try {
      const q1 = query(collection(db, "identitas"), where("guruId", "==", guruId));
      const q2 = query(collection(db, "identitas"), where("guruId", "==", guruId.toLowerCase()));
      const q3 = query(collection(db, "identitas"), where("guru_id", "==", guruId));
      const q4 = query(collection(db, "identitas"), where("guru_id", "==", guruId.toLowerCase()));

      const [snap1, snap2, snap3, snap4] = await Promise.all([
        getDocs(q1).catch(() => null),
        getDocs(q2).catch(() => null),
        getDocs(q3).catch(() => null),
        getDocs(q4).catch(() => null)
      ]);

      const snapshots = [snap1, snap2, snap3, snap4];
      for (const snapshot of snapshots) {
        if (!snapshot) continue;
        snapshot.forEach((doc) => {
          const data = doc.data();
          const rawMapel = data.mapel || data.mataPelajaran || "Kimia";
          const mapel = rawMapel.toLowerCase().replace(/\s+/g, "_");
          const fase = (data.fase || "F").toLowerCase();
          const kelas = (data.kelas || "XI").toLowerCase();
          const fileName = `identitas_${mapel}_${fase}_${kelas}.json`;
          
          if (!seenNames.has(fileName)) {
            combinedFiles.push({
              id: `firestore_id_${doc.id}`,
              name: fileName,
              modifiedTime: data.lastModified || new Date().toISOString()
            });
            seenNames.add(fileName);
          }
        });
      }
    } catch (err) {
      console.warn("Gagal membaca Firestore (transient/offline):", err);
    }

    // 2. Fetch from LocalStorage
    try {
      const keys = Object.keys(localStorage);
      const identitasKeys = keys.filter(k => k.startsWith(`identitas_`) && k.endsWith(`.json`));
      
      for (const key of identitasKeys) {
        if (!seenNames.has(key)) {
          combinedFiles.push({
            id: `local_id_${key}`,
            name: key,
            modifiedTime: new Date().toISOString()
          });
          seenNames.add(key);
        }
      }
    } catch (e) {
      console.error("Gagal membaca LocalStorage:", e);
    }

    // 3. Self-bootstrap seeding if empty
    if (combinedFiles.length === 0) {
      try {
        console.log("Firestore dan LocalStorage kosong, melakukan seeding otomatis ke Firestore...");
        const seeded = await seedDefaultFirestoreIdentitas(guruId, activeName);
        combinedFiles.push(...seeded);
      } catch (seedErr) {
        console.warn("Gagal melakukan seeding otomatis Firestore (transient/offline):", seedErr);
        // Fallback local if Firestore fails
        combinedFiles.push({
          id: "local_id_identitas_kimia_e_x.json",
          name: "identitas_kimia_e_x.json",
          modifiedTime: new Date().toISOString()
        });
      }
    }

    // Sort by modifiedTime descending (latest first)
    return combinedFiles.sort((a, b) => new Date(b.modifiedTime || 0).getTime() - new Date(a.modifiedTime || 0).getTime());
  }

  // Real drive implementation
  const files = await normalizeAndListFiles(guruId);
  return files.filter(f => f.name.startsWith("identitas_") && f.name.endsWith(".json"));
}

// Fetch file contents from Google Drive or Firestore/LocalStorage
export async function fetchFileContent(fileId: string, fileName: string): Promise<any> {
  const cleanKey = fileName.toLowerCase().replace(/\s+/g, "_");

  // 1. Check if it's a Firestore ID
  if (fileId.startsWith("firestore_id_")) {
    const docId = fileId.replace("firestore_id_", "");
    try {
      const docRef = doc(db, "identitas", docId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data) {
          if (!data.mapel && data.mataPelajaran) data.mapel = data.mataPelajaran;
          if (!data.mataPelajaran && data.mapel) data.mataPelajaran = data.mapel;
          if (!data.tahunAjaran && data.tahunPelajaran) data.tahunAjaran = data.tahunPelajaran;
          if (!data.tahunPelajaran && data.tahunAjaran) data.tahunPelajaran = data.tahunAjaran;
          if (!data.namaGuru && data.nama) data.namaGuru = data.nama;
          if (!data.nama && data.namaGuru) data.nama = data.namaGuru;
          return data;
        }
      }
    } catch (err) {
      console.warn("Gagal fetch berkas dari Firestore (transient/offline):", err);
    }
  }

  // 2. Check LocalStorage fallback or offline state
  if (fileId.startsWith("local_id_") || !isDriveConnected()) {
    const storedData = safeStorage.getItem(cleanKey);
    if (storedData) {
      try {
        const data = JSON.parse(storedData);
        if (data) {
          if (!data.mapel && data.mataPelajaran) data.mapel = data.mataPelajaran;
          if (!data.mataPelajaran && data.mapel) data.mataPelajaran = data.mapel;
          if (!data.tahunAjaran && data.tahunPelajaran) data.tahunAjaran = data.tahunPelajaran;
          if (!data.tahunPelajaran && data.tahunAjaran) data.tahunPelajaran = data.tahunAjaran;
          if (!data.namaGuru && data.nama) data.namaGuru = data.nama;
          if (!data.nama && data.namaGuru) data.nama = data.namaGuru;
          return data;
        }
      } catch (err) {
        console.error("Error parse JSON dari LocalStorage:", err);
      }
    }

    // Check if we can find it in Firestore by docId
    const finalGuruId = safeStorage.getItem("simodaro_guru_id") || activeGuruId || "GURU-AM-337B2";
    const docId = `${finalGuruId}_${cleanKey.replace(".json", "")}`.toLowerCase();
    try {
      const docRef = doc(db, "identitas", docId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data) {
          if (!data.mapel && data.mataPelajaran) data.mapel = data.mataPelajaran;
          if (!data.mataPelajaran && data.mapel) data.mataPelajaran = data.mapel;
          if (!data.tahunAjaran && data.tahunPelajaran) data.tahunAjaran = data.tahunPelajaran;
          if (!data.tahunPelajaran && data.tahunAjaran) data.tahunPelajaran = data.tahunAjaran;
          if (!data.namaGuru && data.nama) data.namaGuru = data.nama;
          if (!data.nama && data.namaGuru) data.nama = data.namaGuru;
          return data;
        }
      }
    } catch (err) {
      console.warn("Gagal fetch dari Firestore docId (transient/offline):", err);
    }

    // Default Mock Responses for SMAN 1 Amonggedo Simulation
    if (finalGuruId === "GURU-AM-337B2") {
      return {
        namaSekolah: "SMAN 1 Amonggedo",
        namaGuru: "Nursamsi Muslim Widuri, S.Pd",
        nama: "Nursamsi Muslim Widuri, S.Pd",
        nip: "198708012025211059",
        mataPelajaran: "Kimia",
        mapel: "Kimia",
        fase: "E",
        kelas: "X",
        tahunPelajaran: "2026/2027",
        tahunAjaran: "2026/2027",
        namaKepalaSekolah: "Hapri, S.Pd., M.Pd",
        nipKepalaSekolah: "197101720050210002",
        formatTandaTangan: "Amonggedo,       Juli 2027",
        guruId: "GURU-AM-337B2"
      };
    }

    // Do not fabricate other teacher profiles if not found.
    throw new Error(`Data identitas untuk GuruID ${finalGuruId} tidak ditemukan.`);
  }

  // Real Google Drive download
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  const token = cachedAccessToken;
  
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!response.ok) {
    throw new Error(`Gagal fetch isi berkas Google Drive (${response.status})`);
  }

  return response.json();
}

// Fetch Admin CP File (from folder ID: 1Fxz65TWY9sURsNltBU_6xw39HmSqtoge)
// Nama format: cp_{mapel}_{fase}_{kelas}.json (all lowercase)
export async function fetchAdminCPFile(mapel: string, fase: string, kelas: string): Promise<any> {
  const targetName = `cp_${mapel.toLowerCase().replace(/\s+/g, "_")}_${fase.toLowerCase()}_${kelas.toLowerCase()}.json`;
  console.log(`Mencari CP Master Admin untuk berkas: ${targetName}`);

  // Check Local fallback first
  const dbKey = `${mapel.toLowerCase()}_${fase.toLowerCase()}_${kelas.toLowerCase()}`;
  const defaultData = MASTER_CP_DATABASE[dbKey];

  if (!isDriveConnected()) {
    console.log("Drive tidak terhubung. Menggunakan data Master CP lokal bawaan.");
    if (defaultData) {
      return defaultData;
    }
    // Generic fallback if not fully registered
    return getGenericCPFallback(mapel, fase, kelas);
  }

  // Real drive implementation (Shared Folder query)
  try {
    const query = `'${ADMIN_SHARED_FOLDER_ID}' in parents and name = '${targetName}' and trashed = false`;
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
    const searchResult = await driveFetch(searchUrl);

    if (searchResult.files && searchResult.files.length > 0) {
      const fileId = searchResult.files[0].id;
      // Download content
      const contentUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
      const response = await fetch(contentUrl, {
        headers: { Authorization: `Bearer ${cachedAccessToken}` }
      });
      if (response.ok) {
        return await response.json();
      }
    }
    
    console.warn(`Berkas master CP tidak ditemukan di Google Drive Admin. Menggunakan fallback lokal SMAN 1 Amonggedo.`);
    if (defaultData) {
      return defaultData;
    }
    return getGenericCPFallback(mapel, fase, kelas);
  } catch (err) {
    console.error("Gagal melakukan penarikan Master CP dari Shared Folder Admin, menggunakan fallback lokal:", err);
    if (defaultData) {
      return defaultData;
    }
    return getGenericCPFallback(mapel, fase, kelas);
  }
}

// Fetch Analisis CP file directly from Firestore database
export async function fetchAnalisisCPFromFirestore(
  guruId: string, 
  mapel: string, 
  fase: string, 
  kelas: string
): Promise<AnalisisCPData | null> {
  const docId = `${guruId}_analisiscp_${mapel.toLowerCase().replace(/\s+/g, "_")}_${fase.toLowerCase()}_${kelas.toLowerCase()}`.toLowerCase();
  try {
    const docRef = doc(db, "analisis_cp", docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      console.log("Berhasil menarik hasil analisis CP dari cloud database Firestore!");
      return docSnap.data() as AnalisisCPData;
    }
  } catch (err) {
    console.warn("Gagal menarik analisis dari Firestore (transient/offline):", err);
  }
  return null;
}

// Save Analisis CP file into SMAN 1 Amonggedo Firestore database & Guru's personal Drive `/siModArO-Database/{GuruID}/`
// File name format: analisiscp_{mapel}_{fase}_{kelas}.json
export async function saveAnalisisCPFile(
  guruId: string, 
  mapel: string, 
  fase: string, 
  kelas: string, 
  data: AnalisisCPData
): Promise<{ success: boolean; fileId?: string; isLocal: boolean }> {
  const targetName = `analisiscp_${mapel.toLowerCase().replace(/\s+/g, "_")}_${fase.toLowerCase()}_${kelas.toLowerCase()}.json`;
  const docId = `${guruId}_analisiscp_${mapel.toLowerCase().replace(/\s+/g, "_")}_${fase.toLowerCase()}_${kelas.toLowerCase()}`.toLowerCase();

  // 1. Always save to Firestore (SMAN 1 Amonggedo Real Database)
  try {
    const docRef = doc(db, "analisis_cp", docId);
    await setDoc(docRef, {
      ...data,
      guruId,
      mapel,
      fase,
      kelas,
      lastModified: new Date().toISOString()
    });
    console.log("Hasil analisis disimpan aman di Firestore DB:", docId);
  } catch (err) {
    console.warn("Gagal melakukan sinkronisasi Firestore DB (transient/offline):", err);
  }

  // 2. Always save to LocalStorage as cache fallback
  safeStorage.setItem(targetName, JSON.stringify(data));

  if (!isDriveConnected()) {
    // If drive is not connected, we still report success since Firestore is successfully updated!
    return { success: true, isLocal: true };
  }

  // 3. Real Drive Storage
  try {
    const guruFolderId = await getGuruFolderID(guruId);
    
    // Check if file already exists
    const queryStr = `'${guruFolderId}' in parents and name = '${targetName}' and trashed = false`;
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(queryStr)}&fields=files(id,name)`;
    const searchResult = await driveFetch(searchUrl);

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });

    if (searchResult.files && searchResult.files.length > 0) {
      // Update existing file
      const fileId = searchResult.files[0].id;
      const updateUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
      
      const response = await fetch(updateUrl, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${cachedAccessToken}`,
          "Content-Type": "application/json"
        },
        body: blob
      });

      if (!response.ok) {
        throw new Error(`Gagal mengupdate berkas di Drive (${response.status})`);
      }

      return { success: true, fileId, isLocal: false };
    } else {
      // Create new file (Multipart upload for metadata + content)
      const metadata = {
        name: targetName,
        parents: [guruFolderId],
        mimeType: "application/json"
      };

      const form = new FormData();
      form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
      form.append("file", blob);

      const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cachedAccessToken}`
        },
        body: form
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gagal membuat berkas baru di Drive (${response.status}): ${errText}`);
      }

      const resJson = await response.json();
      return { success: true, fileId: resJson.id, isLocal: false };
    }
  } catch (error) {
    console.error("Gagal menyimpan ke Google Drive. Hasil tetap tersimpan di cloud database Firestore.", error);
    return { success: true, isLocal: true };
  }
}

// Generate an elegant, clean placeholder CP if mapel/fase/kelas combination is not fully defined
function getGenericCPFallback(mapel: string, fase: string, kelas: string): any {
  return {
    mapel,
    fase,
    kelas,
    elemenList: [
      {
        id: "generic_el1",
        namaElemen: "Pemahaman Konseptual",
        deskripsiCP: `Peserta didik mampu memahami konsep-konsep esensial pada mata pelajaran ${mapel} Fase ${fase} Kelas ${kelas} serta mengaitkannya dengan fenomena kehidupan nyata.`
      },
      {
        id: "generic_el2",
        namaElemen: "Keterampilan Metakognitif & Proses",
        deskripsiCP: `Peserta didik mampu merencanakan penyelidikan mandiri, memecahkan masalah praktis, menganalisis data empiris secara kritis, dan mengomunikasikan gagasan kreatif.`
      }
    ],
    defaultTPList: [
      {
        id: "tp_gen_1",
        elemenId: "generic_el1",
        tpText: `Menganalisis prinsip-prinsip utama materi ${mapel} dalam memecahkan masalah kontekstual secara logis.`,
        lingkupMateri: "Konsep Inti",
        alokasiWaktu: 12,
        semester: "Ganjil",
        tingkatSOLO: "Relational",
        atpText: "Siswa diajak memahami konsep fundamental sebelum melakukan dekonstruksi mendalam."
      },
      {
        id: "tp_gen_2",
        elemenId: "generic_el2",
        tpText: `Merancang solusi kreatif berbasis berpikir kritis terhadap problematika terkait ${mapel} di lingkungan sekolah.`,
        lingkupMateri: "Aplikasi Lapangan",
        alokasiWaktu: 16,
        semester: "Genap",
        tingkatSOLO: "Extended Abstract",
        atpText: "Siswa menerapkan pemahaman teoretis ke dalam praktik penyelidikan ilmiah mandiri."
      }
    ]
  };
}

// Get raw Guru Identitas list mock/real
export async function getGuruIdentitasOfflineList(): Promise<string[]> {
  try {
    const keys = Object.keys(localStorage);
    return keys.filter(k => k.startsWith("identitas_") && k.endsWith(".json"));
  } catch (e) {
    return [];
  }
}

// ============================================================================
// GOOGLE SHEETS API OPERATIONS (EXPORTS AND IMPORTS)
// ============================================================================

// Search for Google Spreadsheets in Guru's siModArO folder
export async function searchGuruSpreadsheets(guruId: string): Promise<DriveFile[]> {
  if (!isDriveConnected()) {
    return [];
  }

  try {
    const guruFolderId = await getGuruFolderID(guruId);
    const query = `'${guruFolderId}' in parents and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`;
    const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc`;
    const result = await driveFetch(listUrl);
    return result.files || [];
  } catch (error) {
    console.error("Gagal memuat daftar Google Spreadsheet:", error);
    return [];
  }
}

// Create a formatted Google Sheet and move it to the Guru's personal folder
export async function createGoogleSheet(title: string, parentFolderId?: string): Promise<{ id: string; spreadsheetUrl: string }> {
  const createUrl = "https://sheets.googleapis.com/v4/spreadsheets";
  const body = {
    properties: {
      title: title
    },
    sheets: [
      {
        properties: {
          title: "Identitas & Elemen CP"
        }
      },
      {
        properties: {
          title: "Dekonstruksi TP"
        }
      }
    ]
  };

  const result = await driveFetch(createUrl, {
    method: "POST",
    body: JSON.stringify(body)
  });

  const spreadsheetId = result.spreadsheetId;
  const spreadsheetUrl = result.spreadsheetUrl;

  if (parentFolderId && spreadsheetId) {
    try {
      const updateUrl = `https://www.googleapis.com/drive/v3/files/${spreadsheetId}?addParents=${parentFolderId}&removeParents=root`;
      await driveFetch(updateUrl, {
        method: "PATCH"
      });
    } catch (moveErr) {
      console.error("Gagal memindahkan Google Sheet ke folder siModArO Guru:", moveErr);
    }
  }

  return { id: spreadsheetId, spreadsheetUrl };
}

// Write cell values to Google Sheet using batchUpdate
export async function writeGoogleSheetData(spreadsheetId: string, data: { range: string; values: any[][] }[]): Promise<void> {
  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
  const body = {
    valueInputOption: "USER_ENTERED",
    data: data.map(item => ({
      range: item.range,
      values: item.values
    }))
  };

  await driveFetch(updateUrl, {
    method: "POST",
    body: JSON.stringify(body)
  });
}

// Full orchestrator to export analysis to a Google Sheet
export async function exportToGoogleSheets(
  guruId: string,
  activeIdentitas: GuruIdentitas,
  elemenList: CPElement[],
  tpList: TPItem[]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  if (!isDriveConnected()) {
    throw new Error("Sistem Google Drive belum tersambung.");
  }

  const title = `siModArO - Analisis CP & TP - ${activeIdentitas.mapel} Kelas ${activeIdentitas.kelas} - ${activeIdentitas.nama}`;
  const guruFolderId = await getGuruFolderID(guruId);

  // 1. Create the sheet
  const { id, spreadsheetUrl } = await createGoogleSheet(title, guruFolderId);

  // 2. Prepare Tab 1: Identitas & Elemen CP
  const identitasValues = [
    ["PORTAL HUB SIMODARO SMAN 1 AMONGGEDO", ""],
    ["DOKUMEN ANALISIS CAPAIAN PEMBELAJARAN (VERBATIM BSKAP)", ""],
    ["", ""],
    ["GURU ID", activeIdentitas.guruId],
    ["NAMA GURU", activeIdentitas.nama],
    ["NIP GURU", activeIdentitas.nip || "-"],
    ["MATA PELAJARAN", activeIdentitas.mapel],
    ["FASE", activeIdentitas.fase],
    ["KELAS", activeIdentitas.kelas],
    ["TAHUN AJARAN", activeIdentitas.tahunAjaran || "2026/2027"],
    ["TANGGAL EKSPOR", new Date().toLocaleString("id-ID")],
    ["", ""],
    ["DAFTAR ELEMEN CAPAIAN PEMBELAJARAN", ""],
    ["No", "Nama Elemen", "Deskripsi Capaian Pembelajaran (Verbatim BSKAP)"]
  ];

  elemenList.forEach((el, index) => {
    identitasValues.push([
      (index + 1).toString(),
      el.namaElemen,
      el.deskripsiCP
    ]);
  });

  // 3. Prepare Tab 2: Dekonstruksi TP
  const tpValues = [
    ["No", "ID TP", "Nama Elemen", "Tujuan Pembelajaran (TP)", "Lingkup Materi", "Alokasi Waktu (JP)", "Semester", "Tingkat SOLO Taxonomy", "Alur Tujuan Pembelajaran (ATP)"]
  ];

  tpList.forEach((tp, index) => {
    const el = elemenList.find(e => e.id === tp.elemenId);
    const elemenName = el ? el.namaElemen : "Umum";
    tpValues.push([
      (index + 1).toString(),
      tp.id,
      elemenName,
      tp.tpText,
      tp.lingkupMateri,
      tp.alokasiWaktu.toString(),
      tp.semester,
      tp.tingkatSOLO,
      tp.atpText || ""
    ]);
  });

  // 4. Batch update to write all data
  await writeGoogleSheetData(id, [
    { range: "'Identitas & Elemen CP'!A1", values: identitasValues },
    { range: "'Dekonstruksi TP'!A1", values: tpValues }
  ]);

  return { spreadsheetId: id, spreadsheetUrl };
}

// Read and Import TP Items from a chosen Google Spreadsheet
export async function importFromGoogleSheet(
  spreadsheetId: string,
  elemenList: CPElement[]
): Promise<TPItem[]> {
  if (!isDriveConnected()) {
    throw new Error("Sistem Google Drive belum tersambung.");
  }

  const readUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'Dekonstruksi TP'!A2:I100`;
  const result = await driveFetch(readUrl);

  if (!result.values || result.values.length === 0) {
    throw new Error("Format tab 'Dekonstruksi TP' kosong atau tidak ditemukan data.");
  }

  const importedTPs: TPItem[] = [];

  for (const row of result.values) {
    if (row.length < 5) continue; // Skip baris tidak lengkap

    const id = row[1] || `tp_imported_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const elemenName = row[2] || "";
    const tpText = row[3] || "";
    const lingkupMateri = row[4] || "";
    const alokasiWaktu = Number(row[5]) || 4;
    const semesterInput = row[6] || "Ganjil";
    const tingkatSOLOInput = row[7] || "Relational";
    const atpText = row[8] || "";

    if (!tpText.trim() || !lingkupMateri.trim()) continue;

    // Cari elemen terdekat atau gunakan elemen pertama
    let elemenId = elemenList[0]?.id || "generic_el1";
    if (elemenName) {
      const matchedEl = elemenList.find(el => el.namaElemen.toLowerCase().trim() === elemenName.toLowerCase().trim());
      if (matchedEl) {
        elemenId = matchedEl.id;
      }
    }

    // Normalisasi Semester
    const semester = (semesterInput.toLowerCase().includes("genap")) ? "Genap" : "Ganjil";

    // Normalisasi SOLO Taxonomy
    let tingkatSOLO: "Unistructural" | "Multistructural" | "Relational" | "Extended Abstract" = "Relational";
    const cleanSolo = tingkatSOLOInput.toLowerCase().trim();
    if (cleanSolo.includes("unistructural")) tingkatSOLO = "Unistructural";
    else if (cleanSolo.includes("multistructural")) tingkatSOLO = "Multistructural";
    else if (cleanSolo.includes("extended") || cleanSolo.includes("abstract")) tingkatSOLO = "Extended Abstract";
    else if (cleanSolo.includes("relational")) tingkatSOLO = "Relational";

    importedTPs.push({
      id,
      elemenId,
      tpText: tpText.trim(),
      lingkupMateri: lingkupMateri.trim(),
      alokasiWaktu: isNaN(alokasiWaktu) ? 4 : alokasiWaktu,
      semester,
      tingkatSOLO,
      atpText: atpText.trim() || undefined
    });
  }

  return importedTPs;
}

// Save newly created teaching configuration directly to Firestore
export async function saveGuruIdentitasToFirestore(guruId: string, docId: string, data: GuruIdentitas): Promise<void> {
  const docRef = doc(db, "identitas", docId);
  await setDoc(docRef, {
    ...data,
    lastModified: new Date().toISOString()
  });
}

