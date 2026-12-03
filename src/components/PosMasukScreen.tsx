import React, { useState, useEffect } from 'react';
import { padTicketNumber, useParking } from '../context/ParkingContext';
import { TopStatusBar } from './TopStatusBar';

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatLiveDateTime(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS_ID[date.getMonth()];
  const year = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} • ${hh}:${mm} WIB`;
}

export const PosMasukScreen: React.FC = () => {
  const {
    nextTicketCounter,
    lastPrinted,
    isReprinting,
    printTicket,
    triggerReprint,
  } = useParking();

  const [now, setNow] = useState<Date>(() => new Date());
  const [pulseSide, setPulseSide] = useState<'MOTOR' | 'MOBIL' | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const handlePrint = React.useCallback(
    (type: 'MOTOR' | 'MOBIL') => {
      printTicket(type);
      setPulseSide(type);
      window.setTimeout(() => setPulseSide(null), 180);
    },
    [printTicket]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        handlePrint('MOTOR');
      } else if (e.key === 'F2') {
        e.preventDefault();
        handlePrint('MOBIL');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrint]);

  const nextTicketText = padTicketNumber(nextTicketCounter);
  const lastPrintedText = isReprinting
    ? `Mencetak ulang #${lastPrinted.ticketNumber}...`
    : `#${lastPrinted.ticketNumber} (${lastPrinted.vehicleType}) - ${lastPrinted.time}`;

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-4xl mx-auto px-page-margin sm:px-gutter-xl py-gutter-lg sm:py-gutter-xl gap-gutter-lg">
      {/* 1. Top Compact Status Bar */}
      <TopStatusBar />

      {/* Main Operational Workspace */}
      <main className="flex-1 flex flex-col justify-center gap-gutter-lg sm:gap-gutter-xl">
        {/* 2. Center Focal Point: Live Ticket Number Preview Card */}
        <section aria-label="Pratinjau Nomor Tiket Berikutnya" className="w-full">
          <article className="bg-light-surface-container border border-light-outline-variant rounded-lg px-gutter-xl py-gutter-xl sm:py-section shadow-sm text-center flex flex-col items-center justify-center gap-gutter-sm">
            <header>
              <h1 className="font-label text-label-lg uppercase text-light-on-surface-variant">
                NOMOR TIKET BERIKUTNYA
              </h1>
            </header>

            <div className="my-gutter-xs">
              <p className="font-display text-display-ticket tabular-nums text-light-on-surface select-none">
                {nextTicketText}
              </p>
            </div>

            <footer className="flex items-center justify-center gap-gutter-xs text-light-on-surface-variant">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                schedule
              </span>
              <p className="font-body text-body-md tabular-nums">
                {formatLiveDateTime(now)}
              </p>
            </footer>
          </article>
        </section>

        {/* 3. Primary Action Area: Giant Touch-Friendly Buttons */}
        <section
          aria-label="Cetak Tiket Kendaraan"
          className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg"
        >
          {/* Button 1: Motorbike */}
          <button
            type="button"
            onClick={() => handlePrint('MOTOR')}
            className={`relative bg-motor-blue hover:bg-motor-blue-hover text-light-on-primary rounded-lg border-b-4 border-motor-blue-border px-gutter-xl py-gutter-xl min-h-[168px] sm:min-h-[248px] shadow-md flex flex-col items-center justify-center gap-gutter-sm text-center transition-transform duration-state-change ease-state-change active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-motor-blue cursor-pointer ${
              pulseSide === 'MOTOR' ? 'translate-y-0.5' : ''
            }`}
          >
            <span className="hidden sm:inline-flex items-center justify-center absolute top-4 right-4 bg-motor-blue-border text-light-on-primary rounded-sm px-gutter-sm py-gutter-xs">
              <span className="font-mono text-mono-md">[F1]</span>
            </span>

            <span
              className="material-symbols-outlined text-display-ticket-mobile"
              aria-hidden="true"
            >
              two_wheeler
            </span>
            <span className="font-headline text-headline-lg text-balance">
              CETAK TIKET MOTOR
            </span>
            <span className="font-headline text-headline-md text-light-on-primary">
              Tarif Flat Rp 3.000
            </span>
          </button>

          {/* Button 2: Car */}
          <button
            type="button"
            onClick={() => handlePrint('MOBIL')}
            className={`relative bg-car-emerald hover:bg-car-emerald-hover text-light-on-primary rounded-lg border-b-4 border-car-emerald-border px-gutter-xl py-gutter-xl min-h-[168px] sm:min-h-[248px] shadow-md flex flex-col items-center justify-center gap-gutter-sm text-center transition-transform duration-state-change ease-state-change active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-car-emerald cursor-pointer ${
              pulseSide === 'MOBIL' ? 'translate-y-0.5' : ''
            }`}
          >
            <span className="hidden sm:inline-flex items-center justify-center absolute top-4 right-4 bg-car-emerald-border text-light-on-primary rounded-sm px-gutter-sm py-gutter-xs">
              <span className="font-mono text-mono-md">[F2]</span>
            </span>

            <span
              className="material-symbols-outlined text-display-ticket-mobile"
              aria-hidden="true"
            >
              directions_car
            </span>
            <span className="font-headline text-headline-lg text-balance">
              CETAK TIKET MOBIL
            </span>
            <span className="font-headline text-headline-md text-light-on-primary">
              Tarif Flat Rp 5.000
            </span>
          </button>
        </section>
      </main>

      {/* 4. Bottom Quick Feedback & Reprint Strip */}
      <footer className="w-full">
        <article className="bg-light-surface-container border border-light-outline-variant rounded-lg px-gutter-lg sm:px-gutter-xl py-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div
            className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm"
            aria-live="polite"
          >
            <span
              className="material-symbols-outlined text-title-lg text-status-online-dot"
              aria-hidden="true"
            >
              check_circle
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Terakhir Dicetak:
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {lastPrintedText}
            </span>
          </div>

          <button
            type="button"
            onClick={triggerReprint}
            className="inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container hover:bg-light-surface-container-low text-light-on-surface border border-light-outline rounded-md px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              print
            </span>
            <span className="font-title text-title-md">Cetak Ulang</span>
          </button>
        </article>
      </footer>
    </div>
  );
};
