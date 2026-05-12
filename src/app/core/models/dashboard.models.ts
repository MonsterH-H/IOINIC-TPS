export type TpStatus = 'disponible' | 'en-cours' | 'a-venir';

export interface TpItem {
  id: string;
  title: string;
  module: string;
  description: string;
  route?: string;
  queryParams?: Record<string, string>;
  status: TpStatus;
  progress: number;
  dueLabel: string;
  duration: string;
  tags: string[];
  accent: string;
}

export interface DashboardMetric {
  label: string;
  value: string;
  detail: string;
  icon: string;
}

export interface ModuleSummary {
  name: string;
  count: number;
  icon: string;
  accent: string;
}

export interface ModuleSummary {
  name: string;
  count: number;
  icon: string;
  accent: string;
}
