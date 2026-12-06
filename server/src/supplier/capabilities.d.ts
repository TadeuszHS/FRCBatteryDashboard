import type {BatteryData, Measuring} from './ipc.d.ts';

export type MeasuringCapabilities = keyof Measuring;

export type DataCapabilities = keyof BatteryData;

export type UsageRecordingCapabilities =
  | MeasuringCapabilities
  | 'MinimumVoltage'
  | 'MaximumVoltage'
  | 'MinimumCurrent'
  | 'MaximumCurrent'
  | 'MinimumResistance'
  | 'MaximumResistance'
  | 'DischargeTime';

export interface BatterySupplierCapabilities {
  measurers: MeasuringCapabilities[];
  data: {capability: DataCapabilities; configurable: boolean}[];
  usage: UsageRecordingCapabilities[];
  connection: boolean;
  tracker: boolean;
  resetter: boolean;
}
