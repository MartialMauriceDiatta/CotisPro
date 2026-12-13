export type MemberStatus = "active" | "inactive";
export type ContributionStatus = "valid" | "cancelled";

export interface Member {
  id: number;
  first_name: string;
  last_name: string;
  phone: string | null;
  registered_at: string;
  status: MemberStatus;
  note: string | null;
}

export interface Contribution {
  id: number;
  member_id: number;
  amount: number;
  currency: "XOF";
  payment_date: string;
  reference: string;
  status: ContributionStatus;
  note: string | null;
  created_at: string;
  member_name?: string;
}

export interface DashboardStats {
  total: number;
  activeMembers: number;
  contributors: number;
  contributionCount: number;
  averagePerContributor: number;
}
