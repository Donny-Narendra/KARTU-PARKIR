import React, { useState } from 'react';
import { formatRupiah, useParking } from '../context/ParkingContext';
import { TopStatusBar } from './TopStatusBar';

type FilterType = 'all' | 'MOTOR' | 'MOBIL';

export const LaporanShiftScreen: React.FC = () => {
  const {
    reportGate,
    transactions,
    motorCount,
    motorRevenue,
    carCount,
    carRevenue,
    totalVehicles,
    totalRevenue,
  } = useParking();

  const [filter, setFilter] = useState<FilterType>('all');
  const [showPrintFeedback, setShowPrintFeedback] = useState(false);

  const handlePrintShift = () => {
    setShowPrintFeedback(true);
    window.setTimeout(() => {
      setShowPrintFeedback(false);
    }, 2500);
  };

  const gateScopedTransactions =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? transactions.filter((tx) => tx.entryGateCode === 'IN-1')
      : transactions;

  const displayedMotorCount =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? gateScopedTransactions.filter((t) => t.vehicleType === 'MOTOR').length
      : motorCount;

  const displayedMotorRevenue =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? gateScopedTransactions
          .filter((t) => t.vehicleType === 'MOTOR')
          .reduce((sum, t) => sum + t.fee, 0)
      : motorRevenue;

  const displayedCarCount =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? gateScopedTransactions.filter((t) => t.vehicleType === 'MOBIL').length
      : carCount;

  const displayedCarRevenue =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? gateScopedTransactions
          .filter((t) => t.vehicleType === 'MOBIL')
          .reduce((sum, t) => sum + t.fee, 0)
      : carRevenue;

  const displayedTotalVehicles =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? gateScopedTransactions.length
      : totalVehicles;

  const displayedTotalRevenue =
    reportGate === 'POS MASUK 1 (IN-1)'
      ? displayedMotorRevenue + displayedCarRevenue
      : totalRevenue;

  const visibleRows = gateScopedTransactions.filter((tx) => {
    if (filter === 'all') return true;
    return tx.vehicleType === filter;
  });

  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto px-page-margin sm:px-gutter-xl py-gutter-lg sm:py-gutter-xl gap-gutter-lg">
      {/* 1. Top Compact Status Bar */}
      <TopStatusBar />

      {/* Main Report Content */}
      <main className="flex-1 flex flex-col gap-gutter-lg">
        {/* 2. Shift Title & Print Action Row */}
        <section
          aria-label="Header Laporan Shift"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Laporan Shift Petugas
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Kamis, 03 Des 2026 • Shift Sore (14:00 – 21:00 WIB)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handlePrintShift}
              className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm bg-action-blue-dark hover:bg-motor-blue-border text-light-on-primary font-headline text-title-md px-gutter-lg py-gutter-sm rounded-md border-b-4 border-motor-blue-border transition-transform duration-state-change ease-state-change active:translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-blue-dark cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                print
              </span>
              <span>Cetak Rekap Shift</span>
            </button>
          </div>
        </section>

        {/* Inline Print Feedback Banner */}
        {showPrintFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="bg-success-tint border border-success-border/40 text-success-text rounded-md px-gutter-lg py-gutter-sm flex items-center gap-gutter-sm"
          >
            <span
              className="material-symbols-outlined text-title-lg text-status-online-dot"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              check_circle
            </span>
            <span className="font-title text-title-md">
              Rekap shift dikirim ke printer thermal pos.
            </span>
          </div>
        )}

        {/* 3. KPI Summary Cards */}
        <section
          aria-label="Ringkasan Pendapatan Shift"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {/* Total Revenue Card */}
          <article className="h-full bg-success-tint border border-success-border/40 border-t-4 border-t-success-border rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md uppercase text-success-text">
                Total Pendapatan
              </span>
              <span
                className="material-symbols-outlined text-headline-md text-status-online-dot"
                aria-hidden="true"
              >
                payments
              </span>
            </div>
            <p className="font-display text-display-input-mobile tabular-nums text-success-text">
              {formatRupiah(displayedTotalRevenue)}
            </p>
            <p className="font-body text-body-md text-success-text tabular-nums">
              {displayedTotalVehicles} kendaraan selesai
            </p>
          </article>

          {/* Motorbike Count Card */}
          <article className="h-full bg-light-surface-container border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Tiket Motor (Rp 3.000)
              </span>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-motor-blue text-light-on-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  two_wheeler
                </span>
              </span>
            </div>
            <p className="font-display text-display-input-mobile tabular-nums text-light-on-surface">
              {displayedMotorCount}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Subtotal: {formatRupiah(displayedMotorRevenue)}
            </p>
          </article>

          {/* Car Count Card */}
          <article className="h-full bg-light-surface-container border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Tiket Mobil (Rp 5.000)
              </span>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-car-emerald text-light-on-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  directions_car
                </span>
              </span>
            </div>
            <p className="font-display text-display-input-mobile tabular-nums text-light-on-surface">
              {displayedCarCount}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Subtotal: {formatRupiah(displayedCarRevenue)}
            </p>
          </article>
        </section>

        {/* 4. Recent Transactions List */}
        <section
          aria-label="Riwayat Transaksi Terakhir"
          className="bg-light-surface-container border border-light-outline-variant rounded-lg shadow-sm overflow-hidden"
        >
          {/* Section Header + Filter Pills */}
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Transaksi Terakhir
            </h2>

            <div
              role="group"
              aria-label="Filter jenis kendaraan"
              className="flex flex-wrap items-center gap-gutter-xs"
            >
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md cursor-pointer transition-colors duration-state-change ${
                  filter === 'all'
                    ? 'bg-light-on-surface text-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Semua ({displayedTotalVehicles})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'MOTOR'}
                onClick={() => setFilter('MOTOR')}
                className={`min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md cursor-pointer transition-colors duration-state-change ${
                  filter === 'MOTOR'
                    ? 'bg-light-on-surface text-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Motor ({displayedMotorCount})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'MOBIL'}
                onClick={() => setFilter('MOBIL')}
                className={`min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md cursor-pointer transition-colors duration-state-change ${
                  filter === 'MOBIL'
                    ? 'bg-light-on-surface text-light-surface-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Mobil ({displayedCarCount})
              </button>
            </div>
          </div>

          {/* Responsive Transaction Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-lg py-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant"
                  >
                    No. Tiket
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant"
                  >
                    Jenis
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant hidden sm:table-cell"
                  >
                    Pos Masuk
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant"
                  >
                    Waktu
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-gutter-sm font-label text-label-md uppercase text-light-on-surface-variant text-right"
                  >
                    Tarif
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      Belum ada transaksi untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((tx) => (
                    <tr key={tx.id} className="hover:bg-light-surface">
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums">
                        #{tx.ticketNumber}
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <span
                          className={`inline-flex items-center gap-gutter-xs text-light-on-primary rounded-sm px-gutter-sm py-gutter-xs font-label text-label-md ${
                            tx.vehicleType === 'MOBIL'
                              ? 'bg-car-emerald-hover'
                              : 'bg-motor-blue'
                          }`}
                        >
                          {tx.vehicleType}
                        </span>
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant hidden sm:table-cell">
                        {tx.entryGateCode}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {tx.exitTime}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        {formatRupiah(tx.fee)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
