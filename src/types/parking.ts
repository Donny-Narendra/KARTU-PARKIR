export type ScreenRoute = 'masuk' | 'keluar' | 'laporan';

export type VehicleType = 'MOTOR' | 'MOBIL';

export type EntryGateOption =
  | 'POS MASUK 1 (IN-1)'
  | 'POS MASUK 2 (IN-2)'
  | 'POS BUS & VIP (IN-3)';

export type ExitGateOption =
  | 'POS KELUAR 1 (OUT-1)'
  | 'POS KELUAR 2 (OUT-2)'
  | 'POS KELUAR BUS (OUT-3)';

export type ReportGateOption =
  | 'POS KELUAR 1 (OUT-1)'
  | 'POS MASUK 1 (IN-1)'
  | 'SEMUA POS';

export interface ActiveTicket {
  ticketNumber: string; // e.g. '0128'
  vehicleType: VehicleType;
  entryGateCode: string; // e.g. 'IN-1', 'IN-2', 'IN-3'
  entryTime: string; // e.g. '18:15 WIB'
  entryTimestamp: number;
}

export interface PaidTransaction {
  id: string;
  ticketNumber: string; // e.g. '0127'
  vehicleType: VehicleType;
  entryGateCode: string; // e.g. 'IN-2'
  exitGateCode: string; // e.g. 'OUT-1'
  exitTime: string; // e.g. '20:31 WIB'
  fee: number;
  isOvernight: boolean;
}

export interface ValidationBannerState {
  status: 'valid' | 'already_paid' | 'invalid';
  ticketNumber: string;
  vehicleType?: VehicleType;
  entryGateCode?: string;
  entryTime?: string;
  paidTime?: string;
  fee?: number;
  isOvernight?: boolean;
  message?: string;
}

export interface LastPrintedTicket {
  ticketNumber: string;
  vehicleType: VehicleType;
  time: string;
  entryGateCode: string;
}
