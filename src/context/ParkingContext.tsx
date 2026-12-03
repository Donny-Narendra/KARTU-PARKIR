import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  ActiveTicket,
  EntryGateOption,
  ExitGateOption,
  LastPrintedTicket,
  PaidTransaction,
  ReportGateOption,
  ScreenRoute,
  ValidationBannerState,
  VehicleType,
} from '../types/parking';

const STORAGE_KEY = 'pos_parkir_wisata_state_v1';

interface PersistedState {
  nextTicketCounter: number;
  lastPrinted: LastPrintedTicket;
  activeTickets: Record<string, ActiveTicket>;
  paidTicketNumbers: Record<string, string>; // ticketNumber -> exitTime
  transactions: PaidTransaction[];
  baseMotorCount: number;
  baseMotorRevenue: number;
  baseCarCount: number;
  baseCarRevenue: number;
  entryGate: EntryGateOption;
  exitGate: ExitGateOption;
  reportGate: ReportGateOption;
}

const INITIAL_TRANSACTIONS: PaidTransaction[] = [
  {
    id: 'tx-0127',
    ticketNumber: '0127',
    vehicleType: 'MOBIL',
    entryGateCode: 'IN-2',
    exitGateCode: 'OUT-1',
    exitTime: '20:31 WIB',
    fee: 5000,
    isOvernight: false,
  },
  {
    id: 'tx-0126',
    ticketNumber: '0126',
    vehicleType: 'MOTOR',
    entryGateCode: 'IN-1',
    exitGateCode: 'OUT-1',
    exitTime: '20:28 WIB',
    fee: 3000,
    isOvernight: false,
  },
  {
    id: 'tx-0125',
    ticketNumber: '0125',
    vehicleType: 'MOBIL',
    entryGateCode: 'IN-2',
    exitGateCode: 'OUT-1',
    exitTime: '20:24 WIB',
    fee: 5000,
    isOvernight: false,
  },
  {
    id: 'tx-0124',
    ticketNumber: '0124',
    vehicleType: 'MOTOR',
    entryGateCode: 'IN-1',
    exitGateCode: 'OUT-1',
    exitTime: '20:19 WIB',
    fee: 3000,
    isOvernight: false,
  },
  {
    id: 'tx-0123',
    ticketNumber: '0123',
    vehicleType: 'MOBIL',
    entryGateCode: 'IN-2',
    exitGateCode: 'OUT-1',
    exitTime: '20:14 WIB',
    fee: 5000,
    isOvernight: false,
  },
  {
    id: 'tx-0122',
    ticketNumber: '0122',
    vehicleType: 'MOTOR',
    entryGateCode: 'IN-1',
    exitGateCode: 'OUT-1',
    exitTime: '20:09 WIB',
    fee: 3000,
    isOvernight: false,
  },
];

// Initial 42 vehicles: 18 Motor (Rp 54.000) + 24 Mobil (Rp 120.000) = Rp 174.000
// The 6 displayed rows (#0127..#0122) include 3 Motor (Rp 9.000) and 3 Mobil (Rp 15.000).
// Historical earlier shift vehicles before #0122: 15 Motor (Rp 45.000) and 21 Mobil (Rp 105.000).
const DEFAULT_PERSISTED_STATE: PersistedState = {
  nextTicketCounter: 128,
  lastPrinted: {
    ticketNumber: '0127',
    vehicleType: 'MOBIL',
    time: '20:31',
    entryGateCode: 'IN-2',
  },
  activeTickets: {
    '0128': {
      ticketNumber: '0128',
      vehicleType: 'MOBIL',
      entryGateCode: 'IN-2',
      entryTime: '18:15 WIB',
      entryTimestamp: Date.now() - 1000 * 60 * 138,
    },
  },
  paidTicketNumbers: {
    '0127': '20:31 WIB',
    '0126': '20:28 WIB',
    '0125': '20:24 WIB',
    '0124': '20:19 WIB',
    '0123': '20:14 WIB',
    '0122': '20:09 WIB',
  },
  transactions: INITIAL_TRANSACTIONS,
  baseMotorCount: 15,
  baseMotorRevenue: 45000,
  baseCarCount: 21,
  baseCarRevenue: 105000,
  entryGate: 'POS MASUK 1 (IN-1)',
  exitGate: 'POS KELUAR 1 (OUT-1)',
  reportGate: 'POS KELUAR 1 (OUT-1)',
};

const INITIAL_VALIDATION_BANNER: ValidationBannerState = {
  status: 'valid',
  ticketNumber: '0128',
  vehicleType: 'MOBIL',
  entryGateCode: 'IN-2',
  entryTime: '18:15 WIB',
  fee: 5000,
  isOvernight: false,
};

export function padTicketNumber(n: number | string): string {
  return String(n).padStart(4, '0');
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function extractGateCode(gateName: string): string {
  const match = gateName.match(/\(([^)]+)\)/);
  return match ? match[1] : gateName;
}

export function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

interface ParkingContextValue {
  activeScreen: ScreenRoute;
  setActiveScreen: (screen: ScreenRoute) => void;
  entryGate: EntryGateOption;
  setEntryGate: (gate: EntryGateOption) => void;
  exitGate: ExitGateOption;
  setExitGate: (gate: ExitGateOption) => void;
  reportGate: ReportGateOption;
  setReportGate: (gate: ReportGateOption) => void;
  nextTicketCounter: number;
  lastPrinted: LastPrintedTicket;
  isReprinting: boolean;
  printTicket: (vehicleType: VehicleType) => ActiveTicket;
  triggerReprint: () => void;
  activeTickets: Record<string, ActiveTicket>;
  lastValidation: ValidationBannerState;
  validateAndPayTicket: (rawNumber: string, isOvernight: boolean) => ValidationBannerState;
  transactions: PaidTransaction[];
  motorCount: number;
  motorRevenue: number;
  carCount: number;
  carRevenue: number;
  totalVehicles: number;
  totalRevenue: number;
}

const ParkingContext = createContext<ParkingContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      activeTickets: parsed.activeTickets ?? DEFAULT_PERSISTED_STATE.activeTickets,
      paidTicketNumbers: parsed.paidTicketNumbers ?? DEFAULT_PERSISTED_STATE.paidTicketNumbers,
      transactions: parsed.transactions ?? DEFAULT_PERSISTED_STATE.transactions,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export const ParkingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeScreen, setActiveScreen] = useState<ScreenRoute>('masuk');
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [isReprinting, setIsReprinting] = useState(false);
  const [lastValidation, setLastValidation] = useState<ValidationBannerState>(INITIAL_VALIDATION_BANNER);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setEntryGate = useCallback((entryGate: EntryGateOption) => {
    setState((prev) => ({ ...prev, entryGate }));
  }, []);

  const setExitGate = useCallback((exitGate: ExitGateOption) => {
    setState((prev) => ({ ...prev, exitGate }));
  }, []);

  const setReportGate = useCallback((reportGate: ReportGateOption) => {
    setState((prev) => ({ ...prev, reportGate }));
  }, []);

  const printTicket = useCallback(
    (vehicleType: VehicleType): ActiveTicket => {
      const timeHHMM = getCurrentHHMM();
      const ticketNumber = padTicketNumber(state.nextTicketCounter);
      const entryGateCode = extractGateCode(state.entryGate);

      const createdTicket: ActiveTicket = {
        ticketNumber,
        vehicleType,
        entryGateCode,
        entryTime: `${timeHHMM} WIB`,
        entryTimestamp: Date.now(),
      };

      setState((prev) => {
        const prevNum = padTicketNumber(prev.nextTicketCounter);
        const prevGateCode = extractGateCode(prev.entryGate);
        const ticket: ActiveTicket = {
          ticketNumber: prevNum,
          vehicleType,
          entryGateCode: prevGateCode,
          entryTime: `${timeHHMM} WIB`,
          entryTimestamp: createdTicket.entryTimestamp,
        };

        const nextPaid = { ...prev.paidTicketNumbers };
        delete nextPaid[prevNum];

        return {
          ...prev,
          nextTicketCounter: prev.nextTicketCounter + 1,
          lastPrinted: {
            ticketNumber: prevNum,
            vehicleType,
            time: timeHHMM,
            entryGateCode: prevGateCode,
          },
          activeTickets: {
            ...prev.activeTickets,
            [prevNum]: ticket,
          },
          paidTicketNumbers: nextPaid,
        };
      });

      return createdTicket;
    },
    [state.entryGate, state.nextTicketCounter]
  );

  const triggerReprint = useCallback(() => {
    setIsReprinting(true);
    window.setTimeout(() => {
      setIsReprinting(false);
    }, 1200);
  }, []);

  const validateAndPayTicket = useCallback(
    (rawNumber: string, isOvernight: boolean): ValidationBannerState => {
      const trimmed = rawNumber.trim().replace(/\D/g, '');
      if (!trimmed) {
        const invalidBanner: ValidationBannerState = {
          status: 'invalid',
          ticketNumber: '----',
          message: 'Masukkan nomor tiket terlebih dahulu',
        };
        setLastValidation(invalidBanner);
        return invalidBanner;
      }

      const padded = padTicketNumber(trimmed);
      const paidAt = state.paidTicketNumbers[padded];

      if (paidAt) {
        const duplicateBanner: ValidationBannerState = {
          status: 'already_paid',
          ticketNumber: padded,
          paidTime: paidAt,
          message: `Tiket #${padded} sudah dibayar & keluar pada ${paidAt}`,
        };
        setLastValidation(duplicateBanner);
        return duplicateBanner;
      }

      const active = state.activeTickets[padded];
      const numVal = parseInt(trimmed, 10);
      const vehicleType: VehicleType = active
        ? active.vehicleType
        : Number.isNaN(numVal) || numVal % 2 === 0
          ? 'MOBIL'
          : 'MOTOR';

      const entryGateCode = active
        ? active.entryGateCode
        : vehicleType === 'MOBIL'
          ? 'IN-2'
          : 'IN-1';

      const entryTime = active ? active.entryTime : '18:15 WIB';
      const baseFee = vehicleType === 'MOBIL' ? 5000 : 3000;
      const fee = isOvernight ? baseFee * 2 : baseFee;
      const exitTime = `${getCurrentHHMM()} WIB`;
      const exitGateCode = extractGateCode(state.exitGate);

      const newTx: PaidTransaction = {
        id: `tx-${padded}-${Date.now()}`,
        ticketNumber: padded,
        vehicleType,
        entryGateCode,
        exitGateCode,
        exitTime,
        fee,
        isOvernight,
      };

      setState((prev) => {
        const nextActive = { ...prev.activeTickets };
        delete nextActive[padded];
        return {
          ...prev,
          activeTickets: nextActive,
          paidTicketNumbers: {
            ...prev.paidTicketNumbers,
            [padded]: exitTime,
          },
          transactions: [newTx, ...prev.transactions],
        };
      });

      const validBanner: ValidationBannerState = {
        status: 'valid',
        ticketNumber: padded,
        vehicleType,
        entryGateCode,
        entryTime,
        fee,
        isOvernight,
      };
      setLastValidation(validBanner);
      return validBanner;
    },
    [state.activeTickets, state.exitGate, state.paidTicketNumbers]
  );

  const motorTx = state.transactions.filter((t) => t.vehicleType === 'MOTOR');
  const carTx = state.transactions.filter((t) => t.vehicleType === 'MOBIL');

  const motorCount = state.baseMotorCount + motorTx.length;
  const motorRevenue =
    state.baseMotorRevenue + motorTx.reduce((sum, tx) => sum + tx.fee, 0);
  const carCount = state.baseCarCount + carTx.length;
  const carRevenue =
    state.baseCarRevenue + carTx.reduce((sum, tx) => sum + tx.fee, 0);

  const totalVehicles = motorCount + carCount;
  const totalRevenue = motorRevenue + carRevenue;

  return (
    <ParkingContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        entryGate: state.entryGate,
        setEntryGate,
        exitGate: state.exitGate,
        setExitGate,
        reportGate: state.reportGate,
        setReportGate,
        nextTicketCounter: state.nextTicketCounter,
        lastPrinted: state.lastPrinted,
        isReprinting,
        printTicket,
        triggerReprint,
        activeTickets: state.activeTickets,
        lastValidation,
        validateAndPayTicket,
        transactions: state.transactions,
        motorCount,
        motorRevenue,
        carCount,
        carRevenue,
        totalVehicles,
        totalRevenue,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};

export function useParking(): ParkingContextValue {
  const ctx = useContext(ParkingContext);
  if (!ctx) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return ctx;
}
