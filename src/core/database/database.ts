import * as SQLite from "expo-sqlite";
import type { Contribution, DashboardStats, Member } from "@/types";

export const db = SQLite.openDatabaseSync("cotispro.db");

export function initializeDatabase() {
  db.execSync(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS MEMBERS (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT,
      registered_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
      note TEXT
    );

    CREATE TABLE IF NOT EXISTS CONTRIBUTIONS (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL,
      amount INTEGER NOT NULL CHECK(amount > 0),
      currency TEXT NOT NULL DEFAULT 'XOF' CHECK(currency = 'XOF'),
      payment_date TEXT NOT NULL,
      reference TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'valid' CHECK(status IN ('valid','cancelled')),
      note TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(member_id) REFERENCES MEMBERS(id)
    );

    CREATE TABLE IF NOT EXISTS AUDIT_LOGS (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_id INTEGER,
      details TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contributions_member ON CONTRIBUTIONS(member_id);
    CREATE INDEX IF NOT EXISTS idx_contributions_payment_date ON CONTRIBUTIONS(payment_date);
    CREATE INDEX IF NOT EXISTS idx_members_status ON MEMBERS(status);
  `);
}

export function validateDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function monthBounds(month: string) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw new Error("Mois invalide");
  const [year, monthNumber] = month.split("-").map(Number);
  const end = new Date(Date.UTC(year, monthNumber, 0))
    .toISOString()
    .slice(0, 10);
  return { start: `${month}-01`, end };
}

export function createMember(input: Omit<Member, "id">) {
  if (!input.first_name.trim() || !input.last_name.trim())
    throw new Error("Nom et prénom requis");
  if (!validateDate(input.registered_at))
    throw new Error("Date d’inscription invalide");
  const result = db.runSync(
    "INSERT INTO MEMBERS (first_name,last_name,phone,registered_at,status,note) VALUES (?,?,?,?,?,?)",
    input.first_name.trim(),
    input.last_name.trim(),
    input.phone?.trim() || null,
    input.registered_at,
    input.status,
    input.note?.trim() || null,
  );
  db.runSync(
    "INSERT INTO AUDIT_LOGS(action,entity_id,details,created_at) VALUES ('MEMBER_CREATED',?,?,'" +
      new Date().toISOString() +
      "')",
    result.lastInsertRowId,
    JSON.stringify(input),
  );
  return result.lastInsertRowId;
}

export function updateMember(id: number, input: Partial<Omit<Member, "id">>) {
  const existing = db.getFirstSync<Member>(
    "SELECT * FROM MEMBERS WHERE id = ?",
    id,
  );
  if (!existing) throw new Error("Membre introuvable");
  const next = { ...existing, ...input };
  db.runSync(
    "UPDATE MEMBERS SET first_name=?,last_name=?,phone=?,registered_at=?,status=?,note=? WHERE id=?",
    next.first_name.trim(),
    next.last_name.trim(),
    next.phone?.trim() || null,
    next.registered_at,
    next.status,
    next.note?.trim() || null,
    id,
  );
  db.runSync(
    "INSERT INTO AUDIT_LOGS(action,entity_id,details,created_at) VALUES ('MEMBER_UPDATED',?,?,?)",
    id,
    JSON.stringify(next),
    new Date().toISOString(),
  );
}

export function getMembers(): Member[] {
  return db.getAllSync<Member>(
    "SELECT * FROM MEMBERS ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE",
  );
}

export function getMember(id: number) {
  return db.getFirstSync<Member>("SELECT * FROM MEMBERS WHERE id = ?", id);
}

export function generateReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CP-${stamp}-${random}`;
}

export function createContribution(
  memberId: number,
  amount: number,
  paymentDate: string,
  note?: string,
): { id: number; reference: string } {
  if (!Number.isInteger(amount) || amount <= 0)
    throw new Error("Le montant doit être un entier strictement positif");
  if (!validateDate(paymentDate)) throw new Error("Date de versement invalide");
  if (!db.getFirstSync("SELECT id FROM MEMBERS WHERE id = ?", memberId))
    throw new Error("Membre inexistant");

  let created: { id: number; reference: string } | null = null;
  db.withTransactionSync(() => {
    const reference = generateReference();
    const createdAt = new Date().toISOString();
    const result = db.runSync(
      "INSERT INTO CONTRIBUTIONS(member_id,amount,currency,payment_date,reference,status,note,created_at) VALUES (?,?,?,?,?,?,?,?)",
      memberId,
      amount,
      "XOF",
      paymentDate,
      reference,
      "valid",
      note?.trim() || null,
      createdAt,
    );
    db.runSync(
      "INSERT INTO AUDIT_LOGS(action,entity_id,details,created_at) VALUES (?,?,?,?)",
      "CONTRIBUTION_CREATED",
      result.lastInsertRowId,
      JSON.stringify({ memberId, amount, paymentDate, reference }),
      createdAt,
    );
    created = { id: result.lastInsertRowId, reference };
  });
  if (!created) throw new Error("Versement non enregistré");
  return created;
}

export function cancelContribution(id: number, reason: string) {
  if (!reason.trim()) throw new Error("Motif d’annulation obligatoire");
  return db.withTransactionSync(() => {
    const contribution = db.getFirstSync<Contribution>(
      "SELECT * FROM CONTRIBUTIONS WHERE id = ?",
      id,
    );
    if (!contribution) throw new Error("Versement introuvable");
    if (contribution.status === "cancelled")
      throw new Error("Versement déjà annulé");
    const cancelledAt = new Date().toISOString();
    db.runSync(
      "UPDATE CONTRIBUTIONS SET status = ? WHERE id = ?",
      "cancelled",
      id,
    );
    db.runSync(
      "INSERT INTO AUDIT_LOGS(action,entity_id,details,created_at) VALUES (?,?,?,?)",
      "CONTRIBUTION_CANCELLED",
      id,
      JSON.stringify({ reason: reason.trim(), cancelledAt }),
      cancelledAt,
    );
  });
}

export function getAllTimeCollected() {
  return (
    db.getFirstSync<{ total: number }>(
      "SELECT COALESCE(SUM(amount),0) AS total FROM CONTRIBUTIONS WHERE status='valid'",
    )?.total ?? 0
  );
}

export function getDashboardStats(month: string): DashboardStats {
  const { start, end } = monthBounds(month);
  const total =
    db.getFirstSync<{ total: number }>(
      "SELECT COALESCE(SUM(amount),0) AS total FROM CONTRIBUTIONS WHERE status='valid' AND payment_date BETWEEN ? AND ?",
      start,
      end,
    )?.total ?? 0;
  const activeMembers =
    db.getFirstSync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM MEMBERS WHERE status='active'",
    )?.count ?? 0;
  const contributors =
    db.getFirstSync<{ count: number }>(
      "SELECT COUNT(DISTINCT member_id) AS count FROM CONTRIBUTIONS WHERE status='valid' AND payment_date BETWEEN ? AND ?",
      start,
      end,
    )?.count ?? 0;
  const contributionCount =
    db.getFirstSync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM CONTRIBUTIONS WHERE status='valid' AND payment_date BETWEEN ? AND ?",
      start,
      end,
    )?.count ?? 0;
  return {
    total,
    activeMembers,
    contributors,
    contributionCount,
    averagePerContributor: contributors ? Math.round(total / contributors) : 0,
  };
}

export function getLatestContributions(limit = 10): Contribution[] {
  return db.getAllSync<Contribution>(
    `SELECT c.*, m.first_name || ' ' || m.last_name AS member_name
    FROM CONTRIBUTIONS c JOIN MEMBERS m ON m.id=c.member_id
    WHERE c.status='valid' ORDER BY c.payment_date DESC, c.created_at DESC LIMIT ?`,
    limit,
  );
}

export function getContributions(start?: string, end?: string): Contribution[] {
  if (start && end) {
    if (!validateDate(start) || !validateDate(end) || start > end)
      throw new Error("Période incorrecte");
    return db.getAllSync<Contribution>(
      `SELECT c.*, m.first_name || ' ' || m.last_name AS member_name
      FROM CONTRIBUTIONS c JOIN MEMBERS m ON m.id=c.member_id
      WHERE c.status='valid' AND c.payment_date BETWEEN ? AND ? ORDER BY c.payment_date DESC, c.created_at DESC`,
      start,
      end,
    );
  }
  return db.getAllSync<Contribution>(`SELECT c.*, m.first_name || ' ' || m.last_name AS member_name
    FROM CONTRIBUTIONS c JOIN MEMBERS m ON m.id=c.member_id
    WHERE c.status='valid' ORDER BY c.payment_date DESC, c.created_at DESC`);
}

export function getMemberContributions(
  memberId: number,
  start?: string,
  end?: string,
) {
  if (start && end) {
    return db.getAllSync<Contribution>(
      "SELECT c.*, m.first_name || ' ' || m.last_name AS member_name FROM CONTRIBUTIONS c JOIN MEMBERS m ON m.id=c.member_id WHERE c.member_id=? AND c.status='valid' AND c.payment_date BETWEEN ? AND ? ORDER BY c.payment_date DESC",
      memberId,
      start,
      end,
    );
  }
  return db.getAllSync<Contribution>(
    "SELECT c.*, m.first_name || ' ' || m.last_name AS member_name FROM CONTRIBUTIONS c JOIN MEMBERS m ON m.id=c.member_id WHERE c.member_id=? AND c.status='valid' ORDER BY c.payment_date DESC",
    memberId,
  );
}
