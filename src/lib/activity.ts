const VERB: Record<string, string> = { create: "menambah", insert: "menambah", update: "mengubah", delete: "menghapus", unlock: "membuka" };

const ENTITY: Record<string, string> = {
  transactions: "transaksi",
  wallets: "dompet",
  budgets: "anggaran",
  savings_goals: "quest tabungan",
  goal_deposits: "setoran quest",
  categories: "kategori",
  challenges: "tantangan",
  challenge_claims: "klaim tantangan",
  achievements: "achievement",
  user_achievements: "achievement",
  roles: "role",
  role_permissions: "izin role",
  profiles: "profil",
};

/** Kalimat ramah untuk log aktivitas, mis. "menambah transaksi". Kombinasi tak dikenal jatuh ke teks aslinya. */
export function describeActivity(action: string, entity: string): string {
  const verb = VERB[action.toLowerCase()];
  const noun = ENTITY[entity];
  if (verb && noun) return `${verb} ${noun}`;
  return `${verb ?? action} ${noun ?? entity.replace(/_/g, " ")}`;
}
