import React, { useState, useRef, useEffect } from 'react';
import { useParking } from '../context/ParkingContext';
import type {
  EntryGateOption,
  ExitGateOption,
  ReportGateOption,
  ScreenRoute,
} from '../types/parking';

interface NavMenuItem {
  route: ScreenRoute;
  icon: string;
  label: string;
}

export const TopStatusBar: React.FC = () => {
  const {
    activeScreen,
    setActiveScreen,
    entryGate,
    setEntryGate,
    exitGate,
    setExitGate,
    reportGate,
    setReportGate,
  } = useParking();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        btnRef.current &&
        !btnRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const staffName = activeScreen === 'masuk' ? 'Budi' : 'Siti';

  const navItems: NavMenuItem[] =
    activeScreen === 'masuk'
      ? [
          { route: 'keluar', icon: 'logout', label: 'Pos Keluar (OUT-1)' },
          { route: 'laporan', icon: 'receipt_long', label: 'Laporan Shift' },
        ]
      : activeScreen === 'keluar'
        ? [
            { route: 'masuk', icon: 'login', label: 'Pos Masuk (IN-1)' },
            { route: 'laporan', icon: 'receipt_long', label: 'Laporan Shift' },
          ]
        : [
            { route: 'masuk', icon: 'login', label: 'Pos Masuk (IN-1)' },
            { route: 'keluar', icon: 'logout', label: 'Pos Keluar (OUT-1)' },
          ];

  const handleNavigate = (route: ScreenRoute) => {
    setMenuOpen(false);
    setActiveScreen(route);
  };

  return (
    <header className="w-full bg-light-surface-container border border-light-outline-variant rounded-lg px-gutter-lg py-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md no-print">
      {/* Left: Gate Selector & Staff Name */}
      <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
        <label className="inline-flex items-center">
          <span className="sr-only font-label text-label-md">
            {activeScreen === 'masuk'
              ? 'Pilih Pos Masuk'
              : activeScreen === 'keluar'
                ? 'Pilih Pos Keluar'
                : 'Pilih Pos'}
          </span>
          {activeScreen === 'masuk' && (
            <select
              aria-label="Pilih Pos Masuk"
              value={entryGate}
              onChange={(e) => setEntryGate(e.target.value as EntryGateOption)}
              className="bg-light-surface-container-low text-light-on-surface font-title text-title-md border border-light-outline rounded-md px-gutter-md py-gutter-xs pr-8 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
            >
              <option value="POS MASUK 1 (IN-1)">POS MASUK 1 (IN-1)</option>
              <option value="POS MASUK 2 (IN-2)">POS MASUK 2 (IN-2)</option>
              <option value="POS BUS & VIP (IN-3)">POS BUS &amp; VIP (IN-3)</option>
            </select>
          )}
          {activeScreen === 'keluar' && (
            <select
              aria-label="Pilih Pos Keluar"
              value={exitGate}
              onChange={(e) => setExitGate(e.target.value as ExitGateOption)}
              className="bg-light-surface-container-low text-light-on-surface font-title text-title-md border border-light-outline rounded-md px-gutter-md py-gutter-xs pr-8 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
            >
              <option value="POS KELUAR 1 (OUT-1)">POS KELUAR 1 (OUT-1)</option>
              <option value="POS KELUAR 2 (OUT-2)">POS KELUAR 2 (OUT-2)</option>
              <option value="POS KELUAR BUS (OUT-3)">POS KELUAR BUS (OUT-3)</option>
            </select>
          )}
          {activeScreen === 'laporan' && (
            <select
              aria-label="Pilih Pos"
              value={reportGate}
              onChange={(e) => setReportGate(e.target.value as ReportGateOption)}
              className="bg-light-surface-container-low text-light-on-surface font-title text-title-md border border-light-outline rounded-md px-gutter-md py-gutter-xs pr-8 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
            >
              <option value="POS KELUAR 1 (OUT-1)">POS KELUAR 1 (OUT-1)</option>
              <option value="POS MASUK 1 (IN-1)">POS MASUK 1 (IN-1)</option>
              <option value="SEMUA POS">SEMUA POS</option>
            </select>
          )}
        </label>

        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-full px-gutter-md py-gutter-xs"
        >
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant"
            aria-hidden="true"
          >
            person
          </span>
          <span className="font-label text-label-md">Petugas: {staffName}</span>
        </span>
      </div>

      {/* Right: Live Online Pill & Navigation Icon */}
      <div className="flex items-center gap-gutter-sm relative">
        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs bg-status-online-bg text-status-online-text rounded-full px-gutter-md py-gutter-xs"
        >
          <span className="w-2 h-2 rounded-full bg-status-online-dot" aria-hidden="true" />
          <span className="font-label text-label-md">ONLINE</span>
        </span>

        <button
          ref={btnRef}
          type="button"
          aria-label="Pindah ke Pos Masuk, Pos Keluar, atau Laporan Shift"
          aria-expanded={menuOpen}
          aria-controls="nav-switch-menu"
          title="Pindah Pos / Laporan Shift"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center w-9 h-9 bg-light-surface-container hover:bg-light-surface-container-low text-light-on-surface border border-light-outline rounded-md transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            swap_horiz
          </span>
        </button>

        {menuOpen && (
          <nav
            ref={menuRef}
            id="nav-switch-menu"
            aria-label="Navigasi Pos dan Laporan"
            className="absolute right-0 top-12 z-20 w-56 bg-light-surface-container border border-light-outline rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs"
          >
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNavigate(item.route)}
                className="flex items-center gap-gutter-sm w-full text-left px-gutter-md py-gutter-sm rounded-sm hover:bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-lg text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-title text-title-md">{item.label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};
