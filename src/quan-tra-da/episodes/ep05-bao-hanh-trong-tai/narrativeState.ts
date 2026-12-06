import type { WarrantyScreenState } from './Props';

export interface NarrativeState {
  notebook: 'pocket' | 'open' | 'table' | 'offered';
  phone: 'hidden' | 'held' | 'ending' | 'table';
  glass: 'intact' | 'falling' | 'breaking' | 'broken';
  call: WarrantyScreenState;
  seeds: boolean;
  lucGlass: 'table' | 'drinking' | 'withdrawing';
  fan: 'held' | 'counter';
  ledger: 'closed' | 'open';
}

export const initialState: NarrativeState = {
  notebook: 'pocket', phone: 'hidden', glass: 'intact', call: 'idle',
  seeds: true, lucGlass: 'table', fan: 'held', ledger: 'closed',
};
const warrantyCall: NarrativeState = { ...initialState, notebook: 'table', phone: 'held', call: 'connected', seeds: false };

export function narrativeState(shotId: string): NarrativeState {
  if (shotId === 'H01' || shotId === 'H02') return warrantyCall;
  if (shotId === 'H03') return initialState;

  const shot = Number(shotId.slice(1));
  return {
    notebook: shot < 25 ? 'pocket' : shot < 36 ? 'open' : shot < 57 ? 'table' : 'offered',
    phone: shot < 36 ? 'hidden' : shot < 46 ? 'held' : shot === 46 ? 'ending' : 'table',
    glass: shot < 49 ? 'intact' : shot === 49 ? 'falling' : shot === 50 ? 'breaking' : 'broken',
    call: shot < 36 ? 'idle' : shot < 38 ? 'dialing' : shot === 38 ? 'connected' : shot <= 45 ? 'speaker_on' : 'ended',
    seeds: shot <= 17,
    // S30 keeps Lực's glass on the table; drinking is reserved for the Scene 4 tea-spit setup.
    lucGlass: shot === 43 ? 'withdrawing' : shot >= 41 && shot <= 42 ? 'drinking' : 'table',
    fan: shot <= 50 ? 'held' : 'counter',
    ledger: shot >= 54 ? 'open' : 'closed',
  };
}
