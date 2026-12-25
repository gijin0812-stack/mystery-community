export interface MysteryCase {
  id: number;
  title: string;
  year: number;
  country: string;
  summary: string;
  occurred_at: string;
  location: string;
  victim: string;
  scene_status: string;
  overview: string;
  mystery_points: string[];
  final_conclusion: string | null;
  created_at: string;
}

export interface Hypothesis {
  id: number;
  case_id: number;
  label: string;
  title: string;
  claim: string;
  evidence: string;
  counterargument: string;
  display_order: number;
  created_at: string;
}

export interface Vote {
  id: number;
  case_id: number;
  hypothesis_id: number;
  voter_token: string;
  created_at: string;
}

export interface CaseComment {
  id: number;
  case_id: number;
  hypothesis_id: number | null;
  nickname: string;
  content: string;
  created_at: string;
}
