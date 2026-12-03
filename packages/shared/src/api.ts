import type { ValidationStatus } from "./types";

export type Lang = "fr" | "mo" | "di";
export type LangMap = { fr: string; mo?: string; di?: string };
export interface SourceDTO { name: string; url: string; lastCheckedAt: string | null }
export interface ProcedureSummary { id: string; slug: string; category: string; icon?: string | null; isPrimary: boolean; name: LangMap; summary?: LangMap | null }
export interface QuestionDTO { key: string; type: "single" | "sector" | "text"; prompt: LangMap; options?: { value: string; label: LangMap }[] | null; required: boolean }
export interface DocDTO { name: LangMap; description?: string | null; mandatory: boolean; official: boolean; status: ValidationStatus; source?: SourceDTO | null }
export interface FeeDTO { description: string; amount: string | null; currency: string; official: boolean; status: ValidationStatus; source?: SourceDTO | null }
export interface ContentDTO { slot: string; bodyHtml: string; status: ValidationStatus }
export interface ProcedureDetail extends ProcedureSummary { questions: QuestionDTO[]; documents: DocDTO[]; fees: FeeDTO[]; content: ContentDTO[] }
export interface AdminDTO { id: string; name: string; type: string; address: string | null; phone: string | null; email: string | null; website: string | null; openingHours: string | null; latitude: number | null; longitude: number | null; status: ValidationStatus; lastVerifiedAt: string | null; arrondissement: number | null }
export interface OrientationResult {
  confirmed: boolean; reason: string | null; generatedAt: string;
  administration: AdminDTO | null;
  documents: DocDTO[]; fees: FeeDTO[];
  steps: { html: string; official: boolean } | null;
  answers: Record<string, string | number>;
}
