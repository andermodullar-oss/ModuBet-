import { ProviderMeta, ProviderStatus, ProviderCategory } from '../../types/index.js';

export interface ProviderResponse<T> {
  data: T;
  meta: ProviderMeta;
  error?: string;
}

export abstract class BaseProvider {
  protected sourceId: string;
  protected sourceName: string;
  protected category: ProviderCategory;
  protected status: ProviderStatus = 'ACTIVE';
  protected qualityScore: number = 100;
  protected lastUpdate: string = new Date().toISOString();
  protected fallbackHandling: string;

  constructor(sourceId: string, sourceName: string, category: ProviderCategory, fallbackHandling: string) {
    this.sourceId = sourceId;
    this.sourceName = sourceName;
    this.category = category;
    this.fallbackHandling = fallbackHandling;
  }

  public getMeta(responseTimeMs: number = 15): ProviderMeta {
    return {
      sourceId: this.sourceId,
      sourceName: this.sourceName,
      category: this.category,
      status: this.status,
      lastUpdate: this.lastUpdate,
      qualityScore: this.qualityScore,
      responseTimeMs,
      fallbackHandling: this.fallbackHandling
    };
  }

  public setStatus(status: ProviderStatus, qualityScore?: number) {
    this.status = status;
    if (qualityScore !== undefined) {
      this.qualityScore = qualityScore;
    }
    this.lastUpdate = new Date().toISOString();
  }
}
