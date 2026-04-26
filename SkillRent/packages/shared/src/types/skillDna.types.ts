export interface SkillDNADimension {
  key: string;
  label: string;
  value: number;
  color: string;
  missionsCount: number;
  avgRating: number;
  certifications: number;
}

export interface SkillDNAFull {
  dimensions: SkillDNADimension[];
  dominantCategory: string;
  dominantColor: string;
  totalMissions: number;
  generatedAt: string;
  version: number;
  svgExportUrl?: string;
}

export interface SkillDNAComparison {
  userA: { userId: string; dna: SkillDNAFull };
  userB: { userId: string; dna: SkillDNAFull };
  complementarityScore: number;
  missingCategories: string[];
  overlapCategories: string[];
}
