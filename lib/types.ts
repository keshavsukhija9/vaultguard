export type VaultStatus = "active" | "expired" | "released";

export type VaultRow = {
  id: string;
  user_id: string;
  title: string;
  encrypted_secret: string;
  iv: string;
  salt: string;
  heartbeat_days: number;
  deadline: string;
  status: VaultStatus;
  trusted_contact_email: string | null;
  created_at: string;
  updated_at: string;
};
