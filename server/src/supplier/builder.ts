import {
  ElectricalResistance,
  ElectricCurrent,
  Energy,
  Temperature,
  Time,
  Voltage,
} from 'safe-units';
import type {BatteryHealth, BatteryState} from '../../../shared/shared.d.ts';
import type {
  BatterySupplierCapabilities,
  DataCapabilities,
  MeasuringCapabilities,
  UsageRecordingCapabilities,
} from './capabilities.d.ts';
import type {BatteryData, Measuring, UsageRecording} from './ipc.d.ts';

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

export interface BatterySupplier {
  refresher: () => Promise<void>;
  measurers: {
    [K in MeasuringCapabilities]?: GetterById<Measuring[K]>;
  };
  data: {
    [K in DataCapabilities]?: Accessor<BatteryData[K]>;
  };
  usage?: {
    recorded: ReadonlySet<UsageRecordingCapabilities>;
    getter: GetterById<Partial<UsageRecording>>;
  };
  connectionSubscriber?: ConnectionSubscriber;
  tracker?: GetterById<string | undefined>;
  resseter?: CallerById;
}

export class BatterySupplierBuilder {
  private readonly refresher: () => Promise<void>;

  private readonly measurers: {
    [K in MeasuringCapabilities]?: GetterById<Measuring[K]>;
  };
  private readonly data: {
    [K in DataCapabilities]?: Accessor<BatteryData[K]>;
  };

  private usage?: {
    recorded: ReadonlySet<UsageRecordingCapabilities>;
    getter: GetterById<Partial<UsageRecording>>;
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
    getter: GetterById<Partial<UsageRecording>>,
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
