import {
  ElectricalResistance,
  ElectricCurrent,
  Energy,
  Temperature,
  Time,
  Voltage,
} from 'safe-units';
import type {BatteryHealth, BatteryState} from '../../../shared/battery.d.ts';
import type {UUID} from 'crypto';

interface MeasuringTypes {
  Temperature: Temperature;
  Voltage: Voltage;
  Current: ElectricCurrent;
  Resistance: ElectricalResistance;
  EffectiveCapacity: Energy;
  StateOfCharge: Energy;
  State: BatteryState;
  Health: BatteryHealth | number;
}

export type MeasuringCapabilities = keyof MeasuringTypes;

interface BatteryDataTypes {
  BatteryManufacturer: string;
  Name: string;
  Age: Time;
  Cycles: number;
  Capacity: Energy;
}

export type DataCapabilities = keyof BatteryDataTypes;

export type UsageRecordingCapabilities =
  | MeasuringCapabilities
  | 'MinimumVoltage'
  | 'MaximumVoltage'
  | 'MinimumCurrent'
  | 'MaximumCurrent'
  | 'MinimumResistance'
  | 'MaximumResistance'
  | 'DischargeTime';

export interface UsageRecording {
  temperature?: Record<number, Temperature>;
  voltage?: Record<number, Voltage>;
  current?: Record<number, ElectricCurrent>;
  resistance?: Record<number, ElectricalResistance>;
  effectiveCapacity?: Record<number, Energy>;
  stateOfCharge?: Record<number, Energy>;
  state?: Record<number, BatteryState>;
  health?: Record<number, BatteryHealth | number>;
  minimumVoltage?: Voltage;
  maximumVoltage?: Voltage;
  minimumCurrent?: ElectricCurrent;
  maximumCurrent?: ElectricCurrent;
  minimumResistance?: ElectricalResistance;
  maximumResistance?: ElectricalResistance;
  dischargeTime?: Time;
}

type Promisable<T> = T | PromiseLike<T>;
export type GetterById<T> = (id: number) => Promisable<T>;
export type CallerById = (id: number) => Promisable<void>;
export type SetterById<T> = (id: number, value: T) => Promisable<void>;
export type ConnectionSubscriber = (listener: ConnectionListener) => void;
export type ConnectionListener = (
  id: number,
  connected: boolean,
) => Promisable<void>;
export type Accessor<T> = {
  getter: GetterById<T>;
  setter?: SetterById<T>;
};

export class BatterySupplierBuilder {
  private readonly refresher: () => Promise<void>;

  private readonly measurers: {
    [K in MeasuringCapabilities]?: GetterById<MeasuringTypes[K]>;
  };
  private readonly data: {
    [K in DataCapabilities]?: Accessor<BatteryDataTypes[K]>;
  };

  private usage?: {
    recorded: ReadonlySet<UsageRecordingCapabilities>;
    getter: GetterById<UsageRecording>;
  };
  private connectionSubscriber?: ConnectionSubscriber;
  private tracker?: GetterById<string | undefined>;
  private resetter?: CallerById;

  public constructor(refresher: () => Promise<void>) {
    this.refresher = refresher;
    this.measurers = {};
    this.data = {};
  }

  public temperature(getter: GetterById<Temperature>): this {
    this.measurers.Temperature = getter;

    return this;
  }

  public voltage(getter: GetterById<Voltage>): this {
    this.measurers.Voltage = getter;

    return this;
  }

  public current(getter: GetterById<ElectricCurrent>): this {
    this.measurers.Current = getter;

    return this;
  }

  public resistance(getter: GetterById<ElectricalResistance>): this {
    this.measurers.Resistance = getter;

    return this;
  }

  public effectiveCapacity(getter: GetterById<Energy>): this {
    this.measurers.EffectiveCapacity = getter;

    return this;
  }

  public stateOfCharge(getter: GetterById<Energy>): this {
    this.measurers.StateOfCharge = getter;

    return this;
  }

  public state(getter: GetterById<BatteryState>): this {
    this.measurers.State = getter;

    return this;
  }

  public health(getter: GetterById<BatteryHealth | number>): this {
    this.measurers.Health = getter;

    return this;
  }

  public connection(subscriber: ConnectionSubscriber): this {
    this.connectionSubscriber = subscriber;

    return this;
  }

  public tracking(getter: GetterById<string | undefined>): this {
    this.tracker = getter;

    return this;
  }

  public batteryManufacturer(
    getter: GetterById<string>,
    setter?: SetterById<string>,
  ): this {
    this.data.BatteryManufacturer = {getter, setter};

    return this;
  }

  public name(getter: GetterById<string>, setter?: SetterById<string>): this {
    this.data.Name = {getter, setter};

    return this;
  }

  public age(getter: GetterById<Time>, setter?: SetterById<Time>): this {
    this.data.Age = {getter, setter};

    return this;
  }

  public cycles(getter: GetterById<number>, setter?: SetterById<number>): this {
    this.data.Cycles = {getter, setter};

    return this;
  }

  public capacity(
    getter: GetterById<Energy>,
    setter?: SetterById<Energy>,
  ): this {
    this.data.Capacity = {getter, setter};

    return this;
  }

  public reset(caller: CallerById): this {
    this.resetter = caller;

    return this;
  }

  public usageRecording(
    recorded: ReadonlySet<UsageRecordingCapabilities>,
    getter: GetterById<UsageRecording>,
  ): this {
    this.usage = {recorded, getter};

    return this;
  }

  public build(): [BatterySupplier, BatterySupplierCapabilities] {
    return [
      {
        refresher: this.refresher,
        measurers: {...this.measurers},
        data: {...this.data},
        usage: this.usage,
        connectionSubscriber: this.connectionSubscriber,
        tracker: this.tracker,
        resseter: this.resetter,
      },
      {
        measurers: Object.keys(this.measurers) as MeasuringCapabilities[],
        data: (Object.keys(this.data) as DataCapabilities[]).map(
          capability => ({
            capability,
            configurable: this.data[capability]?.setter !== undefined,
          }),
        ),
        usage: [...(this.usage?.recorded ?? [])],
        connection: this.connectionSubscriber !== undefined,
        tracker: this.tracker !== undefined,
        resetter: this.resetter !== undefined,
      },
    ];
  }
}

export interface BatterySupplier {
  refresher: () => Promise<void>;
  measurers: {
    [K in MeasuringCapabilities]?: GetterById<MeasuringTypes[K]>;
  };
  data: {
    [K in DataCapabilities]?: Accessor<BatteryDataTypes[K]>;
  };
  usage?: {
    recorded: ReadonlySet<UsageRecordingCapabilities>;
    getter: GetterById<UsageRecording>;
  };
  connectionSubscriber?: ConnectionSubscriber;
  tracker?: GetterById<string | undefined>;
  resseter?: CallerById;
}

export interface BatterySupplierCapabilities {
  measurers: MeasuringCapabilities[];
  data: {capability: DataCapabilities; configurable: boolean}[];
  usage: UsageRecordingCapabilities[];
  connection: boolean;
  tracker: boolean;
  resetter: boolean;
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

export type NotificationLevel = 'Info' | 'Warning' | 'Error';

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
