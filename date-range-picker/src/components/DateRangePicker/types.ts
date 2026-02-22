export type UTCDateTime = number; // milliseconds since epoch

export interface DateRange {
  start: UTCDateTime | null;
  end: UTCDateTime | null;
}

export type Timezone = string;