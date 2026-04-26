export type AppDef = { name: 'angular' | 'react' | 'solid'; port: number };

export const APPS: AppDef[] = [
  { name: 'angular', port: 4200 },
  { name: 'react', port: 4201 },
  { name: 'solid', port: 4202 },
];
