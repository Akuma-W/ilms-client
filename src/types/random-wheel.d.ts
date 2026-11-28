export interface RandomWheelItem {
  id: string;
  label: string;
  weight: number;
}

export interface RandomSpinRecord {
  id: string;
  winner: string;
  spunAt: string;
  removedAfterSpin: boolean;
}

export type RandomRosterFormat = 'name' | 'name_code';

export interface RandomWheelState {
  items: RandomWheelItem[];
  backupItems: RandomWheelItem[];
  history: RandomSpinRecord[];
  removeWinnerAfterSpin: boolean;
  soundEnabled: boolean;
  weightModeEnabled: boolean;
  expiresAt: number;
}
