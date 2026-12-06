import type {UUID} from 'crypto';
import type {NotificationLevel} from '../../../shared/shared.d.ts';
import type {
  DataCapabilities,
  MeasuringCapabilities,
} from './capabilities.d.ts';

export interface Measuring {
  Temperature: Temperature;
  Voltage: Voltage;
  Current: ElectricCurrent;
  Resistance: ElectricalResistance;
  EffectiveCapacity: Energy;
  StateOfCharge: Energy;
  State: BatteryState;
  Health: BatteryHealth | number;
}

export interface BatteryData {
  BatteryManufacturer: string;
  Name: string;
  Age: Time;
  Cycles: number;
  Capacity: Energy;
}

export interface UsageRecording {
  Temperature: Record<number, Temperature>;
  Voltage: Record<number, Voltage>;
  Current: Record<number, ElectricCurrent>;
  Resistance: Record<number, ElectricalResistance>;
  EffectiveCapacity: Record<number, Energy>;
  StateOfCharge: Record<number, Energy>;
  State: Record<number, BatteryState>;
  Health: Record<number, BatteryHealth | number>;
  MinimumVoltage: Voltage;
  MaximumVoltage: Voltage;
  MinimumCurrent: ElectricCurrent;
  MaximumCurrent: ElectricCurrent;
  MinimumResistance: ElectricalResistance;
  MaximumResistance: ElectricalResistance;
  DischargeTime: Time;
}

export type Gettable =
  | MeasuringCapabilities
  | DataCapabilities
  | 'Connected'
  | 'UsageRecording'
  | 'Capabilities'
  | 'SupplierInfo'
  | Gettable[];

export type Settable = DataCapabilities;
export type SetRequest = {what: Settable; value: unknown};

type UniqueIdentifier = {uid: UUID};
type ResponseUniqueIdentifier = {respondingToUid: UUID};
type SupplierRequestById = {id: number};

export type SupplierRequest =
  | ({kind: 'Refresh'} & UniqueIdentifier)
  | ({
      kind: 'Get';
      what: Gettable;
    } & SupplierRequestById &
      UniqueIdentifier)
  | ({kind: 'Set'; request: SetRequest[]} & SupplierRequestById &
      UniqueIdentifier)
  | (({kind: 'Reset'} & SupplierRequestById) & UniqueIdentifier);

export type SupplierResponse =
  | ({kind: 'Ok'} & UniqueIdentifier & ResponseUniqueIdentifier)
  | ({kind: 'Response'; value: unknown} & UniqueIdentifier &
      ResponseUniqueIdentifier)
  | ({kind: 'Error'; message: string} & UniqueIdentifier &
      ResponseUniqueIdentifier);

export type SupplierNotify =
  | ({kind: 'BatteryIdentify'; id: number} & UniqueIdentifier &
      ResponseUniqueIdentifier)
  | ({
      kind: 'Message';
      message: string;
      level: NotificationLevel;
    } & UniqueIdentifier &
      ResponseUniqueIdentifier);
