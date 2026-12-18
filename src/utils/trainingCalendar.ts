// Dış Ticaret Sertifika Programı ders takvimi.
// Program sayfası (CertificatePage) ve kayıt formu (TrainingRegisterPage) aynı takvimi buradan alır;
// her pazartesi yeni dönem başlar, dönem 12 gün sürer.

export interface TimeSlot {
  time: string;
  availableSeats: number;
}

export interface CalendarWeek {
  startIso: string;   // 2026-12-14 (kayıt formundaki dönem değeri ve ?donem= parametresi)
  startDate: string;  // 14 Aralık 2026
  endDate: string;    // 25 Aralık 2026
  slots: TimeSlot[];
  isFull: boolean;
}

const WEEK_COUNT = 12;

const SLOTS: TimeSlot[] = [
  { time: '12:30 – 13:30', availableSeats: 20 },
  { time: '17:30 – 18:30', availableSeats: 15 },
  { time: '19:30 – 20:30', availableSeats: 20 },
];

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const toLabel = (d: Date) =>
  d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

export function generateTrainingWeeks(today: Date = new Date()): CalendarWeek[] {
  const monday = new Date(today);
  const day = monday.getDay();
  monday.setDate(monday.getDate() - day + (day === 0 ? -6 : 1));

  const weeks: CalendarWeek[] = [];
  for (let i = 0; i < WEEK_COUNT; i++) {
    const start = new Date(monday);
    const end = new Date(monday);
    end.setDate(end.getDate() + 11);

    weeks.push({
      startIso: toIso(start),
      startDate: toLabel(start),
      endDate: toLabel(end),
      slots: SLOTS.map(s => ({ ...s })),
      isFull: false,
    });

    monday.setDate(monday.getDate() + 7);
  }
  return weeks;
}

// Kayıt formunda gönderilen dönem değeri, örn. "2026-12-14 | 12:30 - 13:30"
export const slotValue = (week: CalendarWeek, slot: TimeSlot) =>
  `${week.startIso} | ${slot.time.replace('–', '-')}`;
