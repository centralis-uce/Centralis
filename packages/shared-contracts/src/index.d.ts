export interface CentralisRules {
  maxPdfSizeBytes: number;
  maxPdfSizeMb: number;
  defaultUserQuotaBytes: number;
  allowedMimeTypes: string[];
  roles: string[];
  apiVersion: string;
}

export declare const CENTRALIS_RULES: CentralisRules;
