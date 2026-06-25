/** Antrenman / beslenme programı hafta-gün hesapları (backend ile aynı sembol: 1=Pzt … 7=Paz). */

export function programGunFromDate(d: Date): number {
  const day = d.getDay();
  return day === 0 ? 7 : day;
}

export function getCurrentProgramWeek(
  baslangicISO: string,
  haftaSayisi: number
): { week: number; ended: boolean } {
  const start = new Date(`${baslangicISO}T12:00:00`);
  const today = new Date();
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  if (today < start) {
    return { week: 1, ended: false };
  }
  const diffDays = Math.floor((today.getTime() - start.getTime()) / 86400000);
  const week = Math.floor(diffDays / 7) + 1;
  if (week > haftaSayisi) {
    return { week: haftaSayisi, ended: true };
  }
  return { week, ended: false };
}
