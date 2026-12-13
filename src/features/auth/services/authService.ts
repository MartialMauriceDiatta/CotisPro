import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { db } from "@/core/database/database";

const LOCKED_KEY = "cotispro.locked";

async function hashPassword(password: string) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `cotispro:${password}:local-v1`,
  );
}

export async function hasManager() {
  return Boolean(
    db.getFirstSync<{ id: number }>("SELECT id FROM MANAGER LIMIT 1"),
  );
}

export async function initializeManager(username: string, password: string) {
  const cleanUsername = username.trim();
  if (cleanUsername.length < 3)
    throw new Error("L’identifiant doit contenir au moins 3 caractères");
  if (password.length < 6)
    throw new Error("Le mot de passe doit contenir au moins 6 caractères");
  if (await hasManager()) throw new Error("Le compte responsable existe déjà");
  const passwordHash = await hashPassword(password);
  db.runSync(
    "INSERT INTO MANAGER(username,password_hash,created_at) VALUES (?,?,?)",
    cleanUsername,
    passwordHash,
    new Date().toISOString(),
  );
  await SecureStore.setItemAsync(LOCKED_KEY, "false");
}

export async function login(username: string, password: string) {
  const passwordHash = await hashPassword(password);
  const manager = db.getFirstSync<{ id: number }>(
    "SELECT id FROM MANAGER WHERE username=? AND password_hash=?",
    username.trim(),
    passwordHash,
  );
  if (!manager) throw new Error("Identifiant ou mot de passe incorrect");
  await SecureStore.setItemAsync(LOCKED_KEY, "false");
  return manager;
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  if (newPassword.length < 6)
    throw new Error(
      "Le nouveau mot de passe doit contenir au moins 6 caractères",
    );
  const manager = db.getFirstSync<{ id: number; username: string }>(
    "SELECT id,username FROM MANAGER LIMIT 1",
  );
  if (!manager) throw new Error("Compte responsable introuvable");
  const currentHash = await hashPassword(currentPassword);
  const valid = db.getFirstSync<{ id: number }>(
    "SELECT id FROM MANAGER WHERE id=? AND password_hash=?",
    manager.id,
    currentHash,
  );
  if (!valid) throw new Error("Mot de passe actuel incorrect");
  const newHash = await hashPassword(newPassword);
  db.runSync(
    "UPDATE MANAGER SET password_hash=? WHERE id=?",
    newHash,
    manager.id,
  );
}

export async function lockApp() {
  await SecureStore.setItemAsync(LOCKED_KEY, "true");
}

export async function isLocked() {
  return (
    (await SecureStore.getItemAsync(LOCKED_KEY)) !== "false" &&
    (await hasManager())
  );
}

export async function logout() {
  await SecureStore.setItemAsync(LOCKED_KEY, "true");
}
