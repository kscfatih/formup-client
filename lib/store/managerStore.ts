import { create } from 'zustand';

interface ManagerState {
  selectedSalonId: number | null;
  setSelectedSalonId: (id: number | null) => void;
}

export const useManagerStore = create<ManagerState>((set) => ({
  selectedSalonId: null,
  setSelectedSalonId: (id) => set({ selectedSalonId: id }),
}));

