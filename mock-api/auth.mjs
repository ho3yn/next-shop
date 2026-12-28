import { randomUUID, randomInt, randomBytes } from "node:crypto";

// Disposable in-memory mock; never use as a production authentication service.
let users = new Map();
const sessions = new Map();
const sessionTtlMs = 24 * 60 * 60 * 1000;
export function initializeAuth(seedUsers) {
  users = new Map(seedUsers.map((user) => [user.mobile, { ...user }]));
}
const cookieName = "next_shop_mock_session";
const sessionCookie = (token, maxAge) =>
  `${cookieName}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
function cookieToken(header = "") {
  const entry = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));
  return entry?.slice(cookieName.length + 1);
}
export function getSession(cookieHeader) {
  const token = cookieToken(cookieHeader);
  const session = token && sessions.get(token);
  if (!session) return { status: 200, body: { user: null } };
  if (session.expires <= Date.now()) {
    sessions.delete(token);
    return { status: 200, body: { user: null }, cookie: sessionCookie("", 0) };
  }
  return { status: 200, body: { user: { mobile: session.mobile } } };
}
export function logoutSession(cookieHeader) {
  const token = cookieToken(cookieHeader);
  if (token) sessions.delete(token);
  return { status: 200, body: { ok: true }, cookie: sessionCookie("", 0) };
}
function createSession(mobile, oldCookie) {
  const old = cookieToken(oldCookie);
  if (old) sessions.delete(old);
  const token = randomBytes(32).toString("hex");
  sessions.set(token, { mobile, expires: Date.now() + sessionTtlMs });
  return {
    status: 200,
    body: { user: { mobile } },
    cookie: sessionCookie(token, sessionTtlMs / 1000),
  };
}
const challenges = new Map();
const cooldowns = new Map();
const mobilePattern = /^09\d{9}$/;
const retryMs = 60_000;
const ttlMs = 5 * 60_000;
const ok = (body) => ({ status: 200, body });
const fail = (status, message) => ({ status, body: { message } });
function cleanup() {
  const now = Date.now();
  for (const [token, session] of sessions)
    if (session.expires <= now) sessions.delete(token);
  for (const [id, c] of challenges) if (c.expires <= now) challenges.delete(id);
  for (const [key, until] of cooldowns) if (until <= now) cooldowns.delete(key);
}
export function handleAuth(path, input, cookieHeader) {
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
    return createSession(account.mobile, cookieHeader);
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
    const code = String(randomInt(0, 100000)).padStart(5, "0");
    challenges.set(challengeId, {
      code,
      mobile,
      mode,
      key,
      expires: Date.now() + ttlMs,
      attempts: 0,
    });
    cooldowns.set(key, Date.now() + retryMs);
    console.log(`[Mock OTP] ${mobile}: ${code}`);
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
    if (code !== challenge.code) {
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
    return createSession(challenge.mobile, cookieHeader);
  }
  return null;
}

// Admin management shares the same mobile-keyed user registry as customer auth.
export function listUsers() {
  return [...users.values()].map(({ mobile }) => ({ mobile }));
}
export function snapshotUsers() {
  return [...users.values()];
}
export function ensureUser(mobile) {
  const user = users.get(mobile);
  if (!user) users.set(mobile, { mobile, password: "test1234" });
}
