import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import {
  db,
  getContributions,
  getMembers,
  monthBounds,
} from "@/core/database/database";
import { formatFCFA, formatDate } from "@/core/utils/format";

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>'"]/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        char
      ] ?? char,
  );
}

export async function generateReport(start: string, end: string) {
  if (start > end) throw new Error("Période incorrecte");
  const contributions = getContributions(start, end);
  const members = getMembers();
  const contributingIds = new Set(contributions.map((item) => item.member_id));
  const contributors = members.filter((member) =>
    contributingIds.has(member.id),
  );
  const nonContributors = members.filter(
    (member) => !contributingIds.has(member.id),
  );
  const total = contributions.reduce((sum, item) => sum + item.amount, 0);
  const generatedAt = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date());

  const rows = contributions
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.member_name ?? "")}</td><td>${formatDate(item.payment_date)}</td><td>${escapeHtml(item.reference)}</td><td style="text-align:right">${formatFCFA(item.amount)}</td></tr>`,
    )
    .join("");
  const memberRows =
    contributors
      .map(
        (member) =>
          `<tr><td>${escapeHtml(`${member.first_name} ${member.last_name}`)}</td></tr>`,
      )
      .join("") || "<tr><td>Aucun membre contributeur</td></tr>";
  const missingRows =
    nonContributors
      .map(
        (member) =>
          `<tr><td>${escapeHtml(`${member.first_name} ${member.last_name}`)}</td></tr>`,
      )
      .join("") || "<tr><td>Tous les membres ont contribué</td></tr>";

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:20mm}body{font-family:sans-serif;color:#172B3A}header{background:#102B3F;color:white;padding:18px}h1{margin:0}table{width:100%;border-collapse:collapse;margin:10px 0}th{background:#126B58;color:white;text-align:left}th,td{border:1px solid #DDE5E8;padding:8px;font-size:11px}.summary{display:flex;gap:12px}.summary div{border:1px solid #DDE5E8;border-radius:8px;padding:12px;flex:1}</style></head><body><header><h1>CotisPro</h1><p>Rapport général - ${escapeHtml(start)} au ${escapeHtml(end)}</p></header><p>Généré le ${escapeHtml(generatedAt)}</p><section class="summary"><div><strong>Total collecté</strong><br>${formatFCFA(total)}</div><div><strong>Contributeurs</strong><br>${contributors.length}</div><div><strong>Versements</strong><br>${contributions.length}</div></section><h2>Détail des versements</h2><table><thead><tr><th>Membre</th><th>Date</th><th>Référence</th><th>Montant</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Aucun versement sur la période</td></tr>'}</tbody></table><h2>Membres ayant contribué</h2><table><tbody>${memberRows}</tbody></table><h2>Membres sans versement</h2><table><tbody>${missingRows}</tbody></table></body></html>`;

  const file = await Print.printToFileAsync({ html, base64: false });
  return file.uri;
}

export async function shareReport(uri: string) {
  if (!(await Sharing.isAvailableAsync()))
    throw new Error("Le partage n’est pas disponible sur cet appareil");
  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    dialogTitle: "Partager le rapport CotisPro",
  });
}

export async function printReport(uri: string) {
  await Print.printAsync({ uri });
}
