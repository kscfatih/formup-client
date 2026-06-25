// User & Authentication Types
export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  groups: string[];
}

export interface AuthResponse {
  access: string;
  refresh: string;
}

export interface UserProfile {
  user_id: number;
  phone_number: string;
  role: 'salon_yoneticisi' | 'egitmen' | 'ogrenci' | null;
  groups: string[];
  profile: {
    id: number;
    ad: string;
    soyad: string;
    email: string;
    salon?: string;
    salonlar?: string[];
    uyelik_paketi?: string;
    egitim_alani?: string;
  } | null;
}

// Salon Types
export interface Salon {
  id: number;
  adi: string;
  uyelik_durumu: boolean;
  salon_tipi: 'fitness' | 'ozel';
  sehir: string;
  ilçe: string;
  mahalle: string;
  sokak: string;
  bina_no: string;
  adres: string;
  created_date: string;
  updated_date: string;
  status: boolean;
  paketler: string[];
  ogrenciler: string[];
}

export interface CreateSalonDto {
  adi: string;
  uyelik_durumu?: boolean;
  salon_tipi?: 'fitness' | 'ozel';
  sehir: string;
  ilçe: string;
  mahalle: string;
  sokak: string;
  bina_no: string;
  adres: string;
}

// Package Types
export interface UyelikPaketleri {
  id: number;
  salon: number;
  salon_adi: string;
  ay_miktari: number;
  gun_miktari: number;
  fiyat: string;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreatePackageDto {
  salon: number;
  ay_miktari: number;
  gun_miktari: number;
  fiyat: number;
}

// Student Types
export interface Ogrenci {
  id: number;
  user: number;
  user_info: User;
  dogum_tarihi: string;
  salon: number;
  salon_adi: string;
  baslangic_tarihi: string;
  uyelik_paketi: number;
  paket_info: string;
  indirim: number;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateOgrenciDto {
  user: {
    phone_number: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  };
  dogum_tarihi: string;
  salon: number;
  baslangic_tarihi: string;
  uyelik_paketi?: number;
  indirim?: number;
  /** İlk fiziksel ölçüm (backend tek istekte transaction ile kaydeder) */
  initial_boy?: number;
  initial_kilo?: number;
  initial_kol?: number;
  initial_omuz?: number;
  initial_gogus?: number;
  initial_basen?: number;
  initial_bacak?: number;
}

// Physical Measurements Types
export interface OgrenciFiziksel {
  id: number;
  boy: string;
  kilo: string;
  kol?: string;
  omuz?: number;
  gogus?: number;
  basen?: number;
  bacak?: number;
  olcum_tarihi: string;
  ogrenci: number;
  ogrenci_adi: string;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateOgrenciFizikselDto {
  boy: number;
  kilo: number;
  kol?: number;
  omuz?: number;
  gogus?: number;
  basen?: number;
  bacak?: number;
  olcum_tarihi: string;
  ogrenci: number;
}

// Trainer Types
export interface Egitmen {
  id: number;
  user: number;
  user_info: User;
  salon: number;
  salon_adi: string;
  ogrenciler_list: string[];
  oz_gecmis?: string;
  resim?: string;
  egitim_alani: 'yakin_dovus' | 'fitness' | 'reformer' | 'gymnastic';
  sertifika?: string;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateEgitmenDto {
  user: {
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  };
  salon: number;
  oz_gecmis?: string;
  resim?: File;
  egitim_alani?: 'yakin_dovus' | 'fitness' | 'reformer' | 'gymnastic';
  sertifika?: File;
}

// Class Schedule Types
export interface DersTakvimi {
  id: number;
  adi: string;
  egitmen: number;
  egitmen_adi: string;
  ogrenciler_list: string[];
  tarih: string;
  sure: number;
  /** Haftalık aynı gün/saat tekrar */
  dongusel?: boolean;
  /** API: listede gösterilecek bir sonraki oturum başlangıcı (ISO) */
  sonraki_tarih?: string;
  iptal_durumu: boolean;
  yapilma_durumu: boolean;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateDersTakvimiDto {
  adi: string;
  egitmen: number;
  ogrenciler: number[];
  tarih: string;
  sure: number;
  dongusel?: boolean;
  iptal_durumu?: boolean;
  yapilma_durumu?: boolean;
}

// Goals & Rewards Types
export interface HedefOdul {
  id: number;
  ogrenci: number;
  ogrenci_adi: string;
  hedef_endeks: number;
  odul: string;
  hedef_tarihi: string;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateHedefOdulDto {
  ogrenci: number;
  hedef_endeks: number;
  odul: string;
  hedef_tarihi: string;
}

/** Backend: 1=Pzt … 7=Paz */
export type AntrenmanGun = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// Meals Types
export type OgunSlot = 'kahvalti' | 'ogle' | 'aksam' | 'ara_ogun' | 'ozel';

export interface Yemekler {
  id: number;
  ogrenci: number;
  ogrenci_adi: string;
  yemek_adi: string;
  miktar: number;
  yeme_sekli?: 'tabak' | 'kase' | 'bardak';
  assigned_by?: number | null;
  assigned_by_adi?: string;
  is_assignment: boolean;
  tuketildi_mi?: boolean;
  nosy_api_id?: number | null;
  nosy_api_data?: Array<{
    deger: string;
    miktar: string;
    tip: string;
  }> | null;
  ogun_saati?: string | null;
  beslenme_programi?: number | null;
  beslenme_programi_adi?: string | null;
  gun?: number | null;
  gun_adi?: string | null;
  hafta?: number | null;
  sira?: number;
  ogun_slot?: OgunSlot | null;
  ogun_etiket?: string;
  ogun_slot_display?: string | null;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateYemeklerDto {
  ogrenci: number;
  yemek_adi?: string; // nosy_api_id gönderildiğinde backend otomatik doldurur
  miktar: number;
  yeme_sekli?: 'tabak' | 'kase' | 'bardak';
  tuketildi_mi?: boolean; // Yemek tüketim durumu (update için)
  ogun_saati?: string; // Öğün saati (HH:MM) - 1 saat önce hatırlatma için (beslenme atamasında)
  nosy_api_id?: number; // NosyAPI tarif ID'si
  nosy_api_data?: Array<{
    deger: string;
    miktar: string;
    tip: string;
  }>; // Optional: Backend otomatik doldurabilir
}

export interface BeslenmeProgrami {
  id: number;
  ogrenci: number;
  ogrenci_adi: string;
  adi: string;
  hafta_sayisi: number;
  baslangic_tarihi: string;
  aciklama: string | null;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface GunlukBeslenmeSatirDto {
  gun: AntrenmanGun;
  sira?: number;
  ogun_slot: OgunSlot;
  ogun_etiket?: string;
  yemek_adi?: string;
  nosy_api_id?: number | null;
  miktar: number;
  yeme_sekli?: 'tabak' | 'kase' | 'bardak' | null;
  ogun_saati?: string | null;
  nosy_api_data?: unknown;
}

export interface CreateBeslenmeProgramiDto {
  ogrenci: number;
  adi: string;
  hafta_sayisi: number;
  baslangic_tarihi: string;
  aciklama?: string | null;
  gunluk_plan: GunlukBeslenmeSatirDto[];
}

// Notifications Types
export interface Bildirim {
  id: number;
  bildirim_baslik: string;
  bildirim_icerik: string;
  users: number[];
  users_list: string[];
  gönderim_tarihi: string;
  yayinlanma_durumu: boolean;
  ogrenci_gorebilsin: boolean;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateBildirimDto {
  bildirim_baslik: string;
  bildirim_icerik: string;
  users: number[];
  gönderim_tarihi: string;
  yayinlanma_durumu?: boolean;
  ogrenci_gorebilsin?: boolean;
  hedef_kitle?: 'tum_salon' | 'kendi_ogrencileri' | 'ozel_liste';
}

// Exercises Types
export interface Hareketler {
  id: number;
  adi: string;
  dokuman: string;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateHareketlerDto {
  adi: string;
  dokuman: File;
}

// Student Exercise Plans Types
export interface OgrenciHareketleri {
  id: number;
  hareket: number;
  hareket_adi: string;
  hareket_dokuman: string; // URL to GIF/Video
  tekrar_miktari: number;
  set_miktarı: number;
  dinlenme_süresi: number;
  tamamlanma_durumu: boolean;
  ogrenci: number;
  ogrenci_adi: string;
  program: number | null;
  program_adi: string | null;
  gun: number | null;
  gun_adi: string | null;
  hafta: number | null;
  sira: number;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface CreateOgrenciHareketleriDto {
  hareket: number;
  tekrar_miktari: number;
  set_miktarı: number;
  dinlenme_süresi: number;
  tamamlanma_durumu?: boolean;
  ogrenci: number;
  program?: number | null;
  gun?: number | null;
  hafta?: number | null;
  sira?: number;
}

export interface AntrenmanProgrami {
  id: number;
  ogrenci: number;
  ogrenci_adi: string;
  adi: string;
  hafta_sayisi: number;
  baslangic_tarihi: string;
  aciklama: string | null;
  created_date: string;
  updated_date: string;
  status: boolean;
}

export interface GunlukPlanSatirDto {
  gun: AntrenmanGun;
  sira?: number;
  hareket: number;
  tekrar_miktari: number;
  set_miktarı: number;
  dinlenme_süresi?: number;
}

export interface CreateAntrenmanProgramiDto {
  ogrenci: number;
  adi: string;
  hafta_sayisi: number;
  baslangic_tarihi: string;
  aciklama?: string | null;
  gunluk_plan: GunlukPlanSatirDto[];
}

// Food Recipes Types (NosyAPI)
export interface FoodRecipe {
  id: number;
  yemek: string;
  aciklama: string;
  hazirlikSuresi: number;
  pisirmeSuresi: number;
  dinlenmeSuresi: number;
  ipucu: string;
  servis: number;
  zorluk: string;
  kategori: string;
  ogunler: string[];
  resimler: string | string[];
}

export interface FoodCategory {
  id: number;
  kategori: string;
  aciklama: string;
}

export interface FoodRecipesResponse {
  status: string;
  message: string;
  messageTR: string;
  systemTime: number;
  endpoint: string;
  rowCount: number;
  creditUsed: number;
  pagination?: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number;
    to: number;
  };
  data: FoodRecipe[];
}

// API Error Response
export interface ApiError {
  detail?: string;
  [key: string]: string | string[] | undefined;
}


