import { randomUUID } from "node:crypto";

// Demonstration data only. This module is not a production authentication service.
const users = new Map([
  ["09120000000", { mobile: "09120000000", password: "Test1234" }],
]);
const challenges = new Map();
const cooldowns = new Map();
const mobilePattern = /^09\d{9}$/;
const retryMs = 60_000;
const ttlMs = 5 * 60_000;
const ok = (body) => ({ status: 200, body });
const fail = (status, message) => ({ status, body: { message } });
function cleanup() {
  const now = Date.now();
  for (const [id, c] of challenges) if (c.expires <= now) challenges.delete(id);
  for (const [key, until] of cooldowns) if (until <= now) cooldowns.delete(key);
}
export function handleAuth(path, input) {
  cleanup();
  if (!input || typeof input !== "object" || Array.isArray(input))
    return fail(400, "Invalid input");
  if (path === "/api/auth/login") {
    const { mobile, password } = input;
    if (
      typeof mobile !== "string" ||
      !mobilePattern.test(mobile) ||
      typeof password !== "string" ||
      password.length > 100
    )
      return fail(400, "Invalid input");
    const account = users.get(mobile);
    if (!account || !account.password || account.password !== password)
      return fail(401, "Invalid credentials");
    return ok({ user: { mobile: account.mobile } });
  }
  if (path === "/api/auth/otp/request") {
    const { mobile, mode } = input;
    if (
      typeof mobile !== "string" ||
      !mobilePattern.test(mobile) ||
      !["login", "register"].includes(mode)
    )
      return fail(400, "Invalid input");
    if (mode === "register" && users.has(mobile))
      return fail(409, "Already registered");
    if (mode === "login" && !users.has(mobile))
      return fail(404, "Account not found");
    const key = `${mode}:${mobile}`;
    if ((cooldowns.get(key) || 0) > Date.now())
      return fail(429, "Please wait before retrying");
    if (challenges.size >= 1000 || cooldowns.size >= 1000)
      return fail(503, "Service busy");
    for (const [id, c] of challenges) if (c.key === key) challenges.delete(id);
    const challengeId = randomUUID();
    challenges.set(challengeId, {
      mobile,
      mode,
      key,
      expires: Date.now() + ttlMs,
      attempts: 0,
    });
    cooldowns.set(key, Date.now() + retryMs);
    return ok({ challengeId, retryAfterSeconds: 60 });
  }
  if (path === "/api/auth/otp/verify") {
    const { challengeId, code } = input;
    if (
      typeof challengeId !== "string" ||
      challengeId.length > 100 ||
      typeof code !== "string" ||
      !/^\d{5}$/.test(code)
    )
      return fail(400, "Invalid input");
    const challenge = challenges.get(challengeId);
    if (!challenge) return fail(410, "Challenge expired");
    if (code !== "11111") {
      challenge.attempts++;
      if (challenge.attempts >= 5) challenges.delete(challengeId);
      return fail(401, "Incorrect code");
    }
    challenges.delete(challengeId);
    if (challenge.mode === "register") {
      if (users.has(challenge.mobile)) return fail(409, "Already registered");
      if (users.size >= 1000) return fail(503, "Service busy");
      users.set(challenge.mobile, { mobile: challenge.mobile });
    } else if (!users.has(challenge.mobile))
      return fail(404, "Account not found");
    return ok({ user: { mobile: challenge.mobile } });
  }
  return null;
}
