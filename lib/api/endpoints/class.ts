import apiClient from '../client';
import { DersTakvimi, CreateDersTakvimiDto } from '@/lib/types/api';

/**
 * API'den gelen tarih string'ini takvimde gün kayması olmadan parse eder.
 * - Z veya timezone offset varsa: standart Date parse (UTC/local dönüşümü tarayıcıda).
 * - Yoksa (naive "YYYY-MM-DDTHH:mm:ss"): yerel saat olarak yorumlanır (gün kayması önlenir).
 */
export function parseApiDate(dateStr: string): Date {
  if (!dateStr) return new Date(NaN);
  const s = String(dateStr).trim();
  if (s.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(s)) {
    return new Date(s);
  }
  const [datePart, timePart] = s.split('T');
  if (!datePart) return new Date(s);
  const [y, m, d] = datePart.split('-').map(Number);
  const timeBits = (timePart || '00:00:00').split(/[.:]/).map(Number);
  const [hh = 0, mm = 0, ss = 0] = timeBits;
  return new Date(y, m - 1, d, hh, mm, ss);
}

/** Listeler ve özetler için: backend’in hesapladığı sonraki oturum veya kayıtlı tarih */
export function getEffectiveClassStart(c: DersTakvimi): Date {
  if (c.sonraki_tarih) return parseApiDate(c.sonraki_tarih);
  return parseApiDate(c.tarih);
}

const CAL_WEEKS_BACK = 8;
const CAL_WEEKS_FORWARD = 52;

export const classApi = {
  getAll: async (): Promise<DersTakvimi[]> => {
    const response = await apiClient.get<DersTakvimi[]>('/api/ders-takvimi/');
    return response.data;
  },

  getById: async (id: number): Promise<DersTakvimi> => {
    const response = await apiClient.get<DersTakvimi>(`/api/ders-takvimi/${id}/`);
    return response.data;
  },

  create: async (data: CreateDersTakvimiDto): Promise<DersTakvimi> => {
    const response = await apiClient.post<DersTakvimi>('/api/ders-takvimi/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateDersTakvimiDto>): Promise<DersTakvimi> => {
    const response = await apiClient.patch<DersTakvimi>(`/api/ders-takvimi/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/ders-takvimi/${id}/`);
  },

  markCompleted: async (id: number): Promise<void> => {
    await apiClient.post(`/api/ders-takvimi/${id}/completed/`);
  },

  markCancelled: async (id: number): Promise<void> => {
    await apiClient.post(`/api/ders-takvimi/${id}/cancelled/`);
  },

  resetStatus: async (id: number): Promise<void> => {
    await apiClient.post(`/api/ders-takvimi/${id}/reset/`);
  },

  /**
   * Takvim için formatlanmış event listesi
   * react-big-calendar için uygun formata dönüştürülmüş ders listesi
   */
  getCalendarEvents: async (): Promise<Array<{
    id: number;
    title: string;
    start: Date;
    end: Date;
    resource: DersTakvimi;
  }>> => {
    const classes = await classApi.getAll();
    const out: Array<{
      id: number;
      title: string;
      start: Date;
      end: Date;
      resource: DersTakvimi;
    }> = [];

    for (const classItem of classes) {
      const durationMs = classItem.sure * 60 * 1000;
      if (Boolean(classItem.dongusel)) {
        const anchor = parseApiDate(classItem.tarih);
        for (let k = -CAL_WEEKS_BACK; k <= CAL_WEEKS_FORWARD; k++) {
          const occStart = new Date(anchor.getTime() + k * 7 * 24 * 60 * 60 * 1000);
          const occEnd = new Date(occStart.getTime() + durationMs);
          const iso = occStart.toISOString();
          out.push({
            id: classItem.id * 100_000 + (k + CAL_WEEKS_BACK),
            title: `${classItem.adi} (Haftalık)`,
            start: occStart,
            end: occEnd,
            resource: { ...classItem, tarih: iso, sonraki_tarih: iso },
          });
        }
      } else {
        const startDate = getEffectiveClassStart(classItem);
        const endDate = new Date(startDate.getTime() + durationMs);
        out.push({
          id: classItem.id,
          title: classItem.adi,
          start: startDate,
          end: endDate,
          resource: classItem,
        });
      }
    }
    return out;
  },
};


