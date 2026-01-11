export type Activity = {
  time: string;
  method: string;
  path: string;
  search: string;
  headers: Record<string, string>;
  ip: string;
};

export type Version = {
  version: string;
  commit: string;
  buildTime: string;
};
