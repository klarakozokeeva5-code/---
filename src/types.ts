export type Language = 'ky' | 'ru';

export interface RoomType {
  id: string;
  nameKy: string;
  nameRu: string;
  descriptionKy: string;
  descriptionRu: string;
  basePriceLow: number;  // May, September
  basePriceMid: number;  // June, late August
  basePriceHigh: number; // July, early August
  capacity: number;
  featuresKy: string[];
  featuresRu: string[];
}

export interface MedicalProcedure {
  id: string;
  nameKy: string;
  nameRu: string;
  categoryKy: string;
  categoryRu: string;
  descriptionKy: string;
  descriptionRu: string;
  benefitsKy: string;
  benefitsRu: string;
  isIncluded: boolean; // Is it included in standard package or needs extra payment
}

export interface FAQItem {
  questionKy: string;
  questionRu: string;
  answerKy: string;
  answerRu: string;
}

export interface CampaignParameters {
  audience: string;
  benefits: string;
  tone: string;
  language: Language;
  packageName: string;
  packagePrice: number;
  durationDays: number;
  customNote: string;
}
