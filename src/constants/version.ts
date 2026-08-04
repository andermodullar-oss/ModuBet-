export const PROJECT_VERSION = '10.1.0';
export const ARCHITECTURE_VERSION = '2026.08.04-P10';
export const ARCHITECTURE_CODENAME = 'ModuBet IA Mobile-First & Governance Edition';

export interface ArchitectureIntegrityReport {
  timestamp: string;
  projectVersion: string;
  architectureVersion: string;
  integrityStatus: 'HEALTHY' | 'DEGRADED' | 'CRITICAL_REGRESSION';
  modulesAudited: {
    name: string;
    status: 'ACTIVE' | 'MISSING';
    type: 'CORE_ENGINE' | 'DATA_SERVICE' | 'UI_MODULE' | 'PIPELINE';
  }[];
  providersAudited: {
    name: string;
    status: 'ACTIVE' | 'INACTIVE';
  }[];
  fixturePipeline: {
    providerMode: string;
    realFixturesCount: number;
    demoFixturesCount: number;
    activeSource: string;
    demoIsolationVerified: boolean;
  };
  checksPassed: number;
  checksFailed: number;
  regressionDetected: boolean;
}
