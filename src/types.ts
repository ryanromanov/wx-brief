export interface BriefOptions {
  office: string;
  product?: string;
  version?: number;
}

export type SectionPriority = 'primary' | 'secondary';

export interface Section {
  name: string;
  content: string;
  priority: SectionPriority;
}

export interface ParsedDiscussion {
  raw: string;
  office: string;
  issuedAt: string;
  sections: Section[];
}

export interface WeatherBrief {
  office: string;
  issuedAt: string;
  sections: Section[];
  summary: string;
}
