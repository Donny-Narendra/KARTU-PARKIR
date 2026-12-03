/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { ParkingProvider, useParking } from './context/ParkingContext';
import { PosMasukScreen } from './components/PosMasukScreen';
import { PosKeluarScreen } from './components/PosKeluarScreen';
import { LaporanShiftScreen } from './components/LaporanShiftScreen';

const SCREEN_TITLES: Record<'masuk' | 'keluar' | 'laporan', string> = {
  masuk: 'Pos Masuk Parkir Wisata — Ticket Dispenser',
  keluar: 'Pos Keluar Parkir Wisata — Kasir Gerbang Keluar',
  laporan: 'Laporan Shift Petugas — Pos Parkir Wisata',
};

const PosShell: React.FC = () => {
  const { activeScreen } = useParking();

  useEffect(() => {
    document.title = SCREEN_TITLES[activeScreen];
  }, [activeScreen]);

  if (activeScreen === 'keluar') {
    return <PosKeluarScreen />;
  }
  if (activeScreen === 'laporan') {
    return <LaporanShiftScreen />;
  }
  return <PosMasukScreen />;
};

export default function App() {
  return (
    <ParkingProvider>
      <PosShell />
    </ParkingProvider>
  );
}
