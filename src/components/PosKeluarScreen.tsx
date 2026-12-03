import React, { useState, useRef } from 'react';
import { formatRupiah, useParking } from '../context/ParkingContext';
import { TopStatusBar } from './TopStatusBar';

export const PosKeluarScreen: React.FC = () => {
  const {
    lastValidation,
    validateAndPayTicket,
    totalVehicles,
    totalRevenue,
    setActiveScreen,
  } = useParking();

  const [ticketInput, setTicketInput] = useState('0128');
  const [isOvernight, setIsOvernight] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleClear = () => {
    setTicketInput('');
    inputRef.current?.focus();
  };

  const handleValidate = () => {
    validateAndPayTicket(ticketInput, isOvernight);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setTicketInput(digitsOnly);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleValidate();
    }
  };

  const isSuccess = lastValidation.status === 'valid';

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-4xl mx-auto px-page-margin sm:px-gutter-xl py-gutter-lg sm:py-gutter-xl gap-gutter-lg">
      {/* 1. Top Compact Status Bar */}
      <TopStatusBar />

      {/* Centered Cashier Workspace (max-w-xl / 576px on desktop, full width on mobile) */}
      <main className="flex-1 flex flex-col justify-center w-full max-w-xl mx-auto gap-gutter-lg">
        {/* 2. Primary Input Card (Ticket Number Entry) */}
        <section aria-label="Input Nomor Tiket Keluar" className="w-full">
          <article className="bg-light-surface-container border border-light-outline-variant rounded-lg p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            {/* Top Row: Segmented Toggle Pill for Entry Date */}
            <div
              role="group"
              aria-label="Tanggal Masuk Tiket"
              className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-low p-gutter-xs rounded-md border border-light-outline-variant"
            >
              <button
                type="button"
                aria-pressed={!isOvernight}
                onClick={() => setIsOvernight(false)}
                className={`min-h-[48px] px-gutter-sm sm:px-gutter-md py-gutter-sm rounded-sm font-title text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                  !isOvernight
                    ? 'bg-light-on-surface text-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span>Hari Ini (Normal)</span>
              </button>
              <button
                type="button"
                aria-pressed={isOvernight}
                onClick={() => setIsOvernight(true)}
                className={`min-h-[48px] px-gutter-sm sm:px-gutter-md py-gutter-sm rounded-sm font-title text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                  isOvernight
                    ? 'bg-light-on-surface text-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span>Kemarin (Menginap)</span>
              </button>
            </div>

            {/* Center Input Field: Massive Numeric Input + Clear Button */}
            <div className="relative w-full">
              <label htmlFor="ticket-number-input" className="sr-only">
                Nomor Tiket Parkir
              </label>
              <input
                ref={inputRef}
                id="ticket-number-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={ticketInput}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="0128"
                autoComplete="off"
                className="w-full min-h-[84px] bg-light-surface text-light-on-surface placeholder:text-light-outline font-display text-display-input-mobile sm:text-display-input tabular-nums text-center border-2 border-light-outline rounded-md px-14 py-gutter-md focus:border-light-primary focus:ring-4 focus:ring-light-primary/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClear}
                aria-label="Hapus nomor tiket"
                title="Clear"
                className="absolute right-3 top-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Primary Submit Button */}
            <button
              type="button"
              onClick={handleValidate}
              className="w-full min-h-[56px] inline-flex items-center justify-center gap-gutter-sm bg-action-blue-dark hover:bg-motor-blue-border text-light-on-primary font-headline text-title-lg px-gutter-xl py-gutter-md rounded-md border-b-4 border-motor-blue-border shadow-sm transition-transform duration-state-change ease-state-change active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-blue-dark cursor-pointer"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                payments
              </span>
              <span>VALIDASI &amp; BAYAR [ENTER]</span>
            </button>
          </article>
        </section>

        {/* 3. Live Payment Result & Gate Action Banner (Focal Point) */}
        <section aria-label="Hasil Validasi Pembayaran" aria-live="polite" className="w-full">
          {isSuccess ? (
            <article className="bg-success-tint border border-success-border/40 border-t-4 border-t-success-border rounded-lg p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-md">
              {/* Header Badge */}
              <div className="inline-flex items-center gap-gutter-xs bg-status-online-bg text-success-text rounded-full px-gutter-md py-gutter-xs border border-success-border/30">
                <span
                  className="material-symbols-outlined text-title-lg text-status-online-dot"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span className="font-label text-label-lg uppercase">
                  TIKET VALID • BUKA PALANG
                </span>
              </div>

              {/* Ticket Details Row */}
              <p className="font-title text-title-md text-success-text tabular-nums text-pretty">
                Nomor Tiket: #{lastValidation.ticketNumber} • {lastValidation.vehicleType} (Masuk:{' '}
                {lastValidation.entryGateCode} • {lastValidation.entryTime}
                {lastValidation.isOvernight ? ' • Kemarin' : ''})
              </p>

              {/* Huge Fee Display */}
              <div className="pt-gutter-xs">
                <p className="font-display text-display-fee-mobile sm:text-display-fee text-success-text tabular-nums">
                  {lastValidation.isOvernight ? 'TARIF MENGINAP: ' : 'TARIF FLAT: '}
                  {formatRupiah(lastValidation.fee ?? 5000)}
                </p>
              </div>
            </article>
          ) : (
            <article className="bg-error-tint border border-error-border/40 border-t-4 border-t-error-border rounded-lg p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-xs bg-light-error/10 text-error-text rounded-full px-gutter-md py-gutter-xs border border-error-border/30">
                <span
                  className="material-symbols-outlined text-title-lg text-light-error"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  error
                </span>
                <span className="font-label text-label-lg uppercase">
                  {lastValidation.status === 'already_paid'
                    ? 'TIKET SUDAH KELUAR • PALANG DITAHAN'
                    : 'NOMOR TIKET TIDAK VALID'}
                </span>
              </div>

              <p className="font-title text-title-md text-error-text tabular-nums text-pretty">
                {lastValidation.message}
              </p>

              <div className="pt-gutter-xs">
                <p className="font-display text-display-fee-mobile sm:text-display-fee text-error-text tabular-nums">
                  PERIKSA TIKET
                </p>
              </div>
            </article>
          )}
        </section>
      </main>

      {/* 4. Bottom Compact Shift Summary Strip */}
      <footer className="w-full max-w-xl mx-auto">
        <article className="bg-light-surface-container border border-light-outline-variant rounded-lg px-gutter-lg py-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-title-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              analytics
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              Shift Ini: {totalVehicles} Kendaraan • Total: {formatRupiah(totalRevenue)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveScreen('laporan')}
            className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-sm text-action-blue-dark hover:text-motor-blue-border font-title text-title-md rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
          >
            <span>Lihat Rekap</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </article>
      </footer>
    </div>
  );
};
