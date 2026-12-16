const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadApi } = require("./helpers/api-harness.cjs");
const json = (value) => JSON.parse(JSON.stringify(value));

test("repeat bootstrap preserves saved name and portrait instead of stale identity claims", async () => {
  const existing = { userId: "qa", role: "client", name: "Saved name", avatarUrl: "https://example.invalid/saved.png", referralCode: "abcdefgh", points: 20, documents: [] };
  const api = loadApi({ send: async command => command.constructor.name === "GetCommand" ? { Item: existing } : {} });
  const event = { body: "{}", requestContext: { authorizer: { jwt: { claims: { sub: "qa", name: "Old identity name", picture: "https://example.invalid/old.png" } } } } };
  const saved = JSON.parse((await api.test.bootstrapUser(event)).body);
  assert.equal(saved.name, existing.name);
  assert.equal(saved.avatarUrl, existing.avatarUrl);
  assert.equal(saved.points, 20);
  const edited = JSON.parse((await api.test.bootstrapUser({ ...event, body: JSON.stringify({ name: "Explicit edit", avatarUrl: "" }) })).body);
  assert.equal(edited.name, "Explicit edit");
  assert.equal(edited.avatarUrl, "");
});

test("cancelled-only consultant relationship cannot issue private document links", async () => {
  let privateProfileRead = false;
  const api = loadApi({ send: async (command) => {
    if (command.constructor.name === "GetCommand") {
      if (command.input.Key.userId === "client") privateProfileRead = true;
      return { Item: { userId: "expert", role: "consultant" } };
    }
    if (command.input.IndexName === "owner-index") return { Items: [{ consultantId: "expert-profile", ownerUserId: "expert", name: "Expert" }] };
    if (command.input.IndexName === "consultant-index") return { Items: [{ bookingId: "cancelled", clientId: "client", status: "cancelled" }] };
    return {};
  } });
  const result = JSON.parse((await api.test.listBookings({ requestContext: { authorizer: { jwt: { claims: { sub: "expert" } } } } })).body);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].clientSharedDocuments, []);
  assert.equal(privateProfileRead, false);
});

test("booking list and personal export include subsequent DynamoDB pages and keep unpaid links locked", async () => {
  const clientId = "83d0ecfb-a510-430b-b976-491470cf4f8e";
  const api = loadApi({ send: async (command) => {
    if (command.constructor.name === "GetCommand") return { Item: { userId: clientId, role: "client" } };
    if (command.constructor.name === "QueryCommand" && command.input.IndexName === "client-index") {
      const second = Boolean(command.input.ExclusiveStartKey);
      return { Items: [{ bookingId: second ? "second" : "first", clientId, paymentStatus: "unpaid", meetingLink: "https://example.com/private" }], ...(second ? {} : { LastEvaluatedKey: { bookingId: "first" } }) };
    }
    if (command.constructor.name === "ScanCommand") return { Items: [{ userId: `system#dsk-uat#${clientId}#ed30e455-53b3-4d9b-9d6c-98528d681d65`, kind: "dsk-uat", ownerId: clientId, checkoutId: "ed30e455-53b3-4d9b-9d6c-98528d681d65", status: "created", amountMinor: 100, currency: "EUR", gatewayOrderId: "private-bank-reference", checkoutUrl: "https://example.invalid/private" }] };
    return {};
  } });
  const request = { requestContext: { authorizer: { jwt: { claims: { sub: clientId } } } } };
  const listed = JSON.parse((await api.test.listBookings(request)).body);
  assert.deepEqual(listed.map((b) => b.bookingId), ["first", "second"]);
  assert.ok(listed.every((b) => !b.meetingLink));
  const exported = JSON.parse((await api.test.exportMyData(request)).body);
  assert.deepEqual(exported.bookingsAsClient.map((b) => b.bookingId), ["first", "second"]);
  assert.ok(exported.bookingsAsClient.every((b) => !b.meetingLink));
  assert.equal(exported.bankSandboxTests.length, 1);
  assert.equal(exported.bankSandboxTests[0].amountMinor, 100);
  assert.ok(!JSON.stringify(exported).includes("private-bank-reference"));
  assert.ok(!JSON.stringify(exported).includes("https://example.invalid/private"));
});
function event(method, path, body, claims) {
  return { rawPath: path, body: body === undefined ? undefined : JSON.stringify(body), headers: {}, requestContext: { http: { method, sourceIp: "192.0.2.1" }, authorizer: claims ? { jwt: { claims } } : undefined } };
}

test("point refunds atomically credit the client and flag the booking, without recreating deleted users", async () => {
  const commands = [];
  const api = loadApi({ send: async (command) => { commands.push(command); return {}; } });
  await api.test.refundFreePointsIfNeeded({ bookingId: "b", clientId: "c", freeViaPoints: true, status: "pending" });
  assert.equal(commands.length, 1);
  assert.equal(commands[0].constructor.name, "TransactWriteCommand");
  assert.equal(commands[0].input.TransactItems.length, 2);
  assert.match(commands[0].input.TransactItems[1].Update.ConditionExpression, /attribute_exists\(userId\)/);
  const failure = loadApi({ send: async () => { throw new Error("storage unavailable"); } });
  await assert.rejects(failure.test.refundFreePointsIfNeeded({ bookingId: "b", clientId: "c", freeViaPoints: true }), /storage unavailable/);
});

test("statistics require a Cognito admin, never a separate shared password", async () => {
  const api = loadApi({ environment: { USER_POOL_ID: "unit-pool" }, send: async (command) => {
    if (command.constructor.name === "AdminGetUserCommand") return { Enabled: true, UserAttributes: [{ Name: "sub", Value: "a" }] };
    if (command.constructor.name === "AdminListGroupsForUserCommand") return { Groups: [{ GroupName: "admin" }] };
    return {};
  } });
  assert.equal((await api.handler(event("GET", "/monitoring/metrics"))).statusCode, 404);
  assert.equal((await api.handler(event("GET", "/admin/metrics"))).statusCode, 401);
  assert.equal((await api.handler(event("GET", "/admin/metrics", undefined, { sub: "a", "cognito:groups": "clients" }))).statusCode, 403);
  assert.equal((await api.handler(event("GET", "/admin/metrics", undefined, { sub: "a", "cognito:groups": "admin" }))).statusCode, 200);
  assert.equal((await api.handler(event("POST", "/monitoring/session", { password: "obsolete" }))).statusCode, 404);
  const spoof = event("GET", "/admin/metrics"); spoof.headers.Authorization = `Bearer ${"a".repeat(43)}`;
  assert.equal((await api.handler(spoof)).statusCode, 401);
});

test("invalid JSON objects return 400, never server errors", async () => {
  const api = loadApi();
  for (const body of [null, [], 5, "string"]) assert.throws(() => api.test.parseBody({ body: JSON.stringify(body) }), (e) => e.statusCode === 400);
  assert.throws(() => api.test.parseBody({ body: "{" }), (e) => e.statusCode === 400);
  assert.deepEqual(json(api.test.parseBody({ body: Buffer.from('{"ok":true}').toString("base64"), isBase64Encoded: true })), { ok: true });
});

test("suspended and deleting accounts cannot mutate using an existing JWT", async () => {
  for (const flags of [{ restricted: true }, { deletionScheduledAt: "2026-09-05" }]) {
    const api = loadApi({ environment: { USER_POOL_ID: "unit-pool" }, send: async (command) => command.constructor.name === "AdminGetUserCommand" ? { Enabled: true, UserAttributes: [{ Name: "sub", Value: "a" }] } : { Item: { userId: "a", ...flags } } });
    const response = await api.handler(event("PUT", "/consultants/me", {}, { sub: "a" }));
    assert.equal(response.statusCode, 403);
  }
});

test("public member profile hides suspended, internal and deleting users", async () => {
  for (const flags of [{ restricted: true }, { deletionScheduledAt: "2026-09-05" }, { deletionEffectiveAt: "2026-09-05" }, { userId: "system#telemetry" }]) {
    const api = loadApi({ send: async () => ({ Item: { userId: "a", name: "Private", ...flags } }) });
    const response = await api.handler({ ...event("GET", "/public/users/a"), pathParameters: { id: "a" } });
    assert.equal(response.statusCode, 404);
    assert.ok(!response.body.includes("Private"));
  }
});

for (const operation of ["scanWithFilter", "queryConsultantsByStatus"]) {
  test(`${operation} paginates 61 matching profiles without gaps`, async () => {
    const rows = Array.from({ length: 61 }, (_, i) => ({ consultantId: String(i), visible: i % 3 !== 0 }));
    const api = loadApi({ send: async ({ input }) => {
      const start = input.ExclusiveStartKey ? Number(input.ExclusiveStartKey.consultantId) + 1 : 0;
      const Items = rows.slice(start, start + input.Limit);
      return { Items, LastEvaluatedKey: start + input.Limit < rows.length ? { consultantId: Items[Items.length - 1].consultantId } : undefined };
    } });
    let startKey; const collected = [];
    do {
      const result = await api.test[operation]({ tableName: "unit-consultants", status: "approved", filter: (r) => r.visible, pageSize: 7, startKey });
      collected.push(...result.items.map((r) => r.consultantId)); startKey = result.lastEvaluatedKey;
    } while (startKey);
    assert.deepEqual(collected, rows.filter((r) => r.visible).map((r) => r.consultantId));
  });
}

test("full scans fail rather than silently report incomplete statistics", async () => {
  const api = loadApi({ send: async () => ({ Items: [{}], LastEvaluatedKey: { userId: "next" } }) });
  await assert.rejects(api.test.scanAllItems("unit-users", { maxPages: 2 }), (e) => e.statusCode === 503);
});

test("metrics exclude internal/example rows and deduplicate experts, without exposing personal data", async () => {
  const tables = {
    "unit-users": [{ userId: "client", role: "client", email: "private@example.invalid" }, { userId: "expert", role: "consultant" }, { userId: "system#monitoring-session#secret" }, { userId: "invite#private@example.invalid" }, { userId: "referral#test" }, { userId: "example-owner-1", isExample: true }],
    "unit-consultants": [{ consultantId: "expert1", ownerUserId: "expert", profileType: "mentor" }, { consultantId: "expert2", ownerUserId: "expert", profileType: "mentor" }, { consultantId: "mock", ownerUserId: "example-owner-1", isExample: true }, { consultantId: "slug-claim#test", ownerUserId: "expert" }],
    "unit-bookings": [{ bookingId: "1", messages: [{ body: "private message" }], messageCount: 201, status: "confirmed" }, { bookingId: "2", messages: [{}, {}] }]
  };
  const api = loadApi({ send: async (command) => ({ Items: tables[command.input.TableName] || [] }) });
  const metrics = await api.test.buildAdminMetrics();
  assert.equal(metrics.users.total, 2);
  assert.equal(metrics.consultants.total, 1);
  assert.equal(metrics.expertTypes.mentors, 1);
  assert.equal(metrics.messages, 203);
  assert.equal(metrics.cognito.available, false);
  assert.ok(!JSON.stringify(metrics).includes("private"));
  assert.ok(!JSON.stringify(metrics).includes("secret"));
});

test("meeting links remain locked in every client serialization until paid/free", () => {
  const api = loadApi();
  const booking = { status: "confirmed", clientId: "client", meetingLink: "https://example.invalid/private-meeting", paymentStatus: "unpaid" };
  assert.equal(api.test.bookingForViewer(booking, "client").meetingLink, "");
  assert.equal(api.test.bookingForViewer(booking, "owner").meetingLink, booking.meetingLink);
  for (const paymentStatus of ["paid", "free"]) {
    const confirmed = api.test.bookingForViewer({ ...booking, paymentStatus }, "client");
    assert.equal(confirmed.meetingLinkLocked, false);
    assert.equal(confirmed.meetingLink, booking.meetingLink);
    for (const status of ["pending", "cancelled", "declined"]) {
      const locked = api.test.bookingForViewer({ ...booking, status, paymentStatus }, "client");
      assert.equal(locked.meetingLinkLocked, true);
      assert.equal(locked.meetingLink, "");
    }
  }
});

test("meeting URLs preserve long provider tokens and reject insecure or malformed input", () => {
  const { normalizeMeetingLink } = loadApi().test;
  const long = "https://meet.example.invalid/session?id=" + "a".repeat(1500);
  assert.equal(normalizeMeetingLink(long), long);
  for (const link of ["http://meet.example.invalid", "https://name:secret@example.invalid", "javascript:void(0)", long + " ".repeat(2) + "x", long.repeat(3)]) {
    assert.equal(normalizeMeetingLink(link), "");
  }
});

test("calendar exports fold by UTF-8 bytes and keep rescheduled booking duration and destination", () => {
  const { buildIcsForBooking } = loadApi().test;
  const name = "Кариерно развитие 🌱".repeat(8);
  const calendar = buildIcsForBooking({
    booking: { bookingId: "session", status: "confirmed", scheduledAt: "2027-01-03T08:30:00Z",
      sessionLengthMinutes: 45, rescheduleCount: 2, note: "Начало\rEND:VEVENT", meetingLink: "https://private.invalid" },
    consultant: { name, sessionLengthMinutes: 90 }
  });
  assert.ok(calendar.split("\r\n").every(line => Buffer.byteLength(line) <= 75));
  const unfolded = calendar.replace(/\r\n /g, "");
  assert.ok(unfolded.includes(name));
  assert.ok(unfolded.includes("SEQUENCE:2\r\nDTSTART:20270103T083000Z\r\nDTEND:20270103T091500Z"));
  assert.ok(unfolded.includes("Начало\\nEND:VEVENT"));
  assert.ok(unfolded.includes("dashboard/#sessions"));
  assert.ok(!unfolded.includes("private.invalid"));
});

test("SES accepted, failed and skipped outcomes count correctly", async () => {
  for (const expected of ["accepted", "failed", "skipped"]) {
    const counters = [];
    const api = loadApi({ environment: { SES_FROM_EMAIL: expected === "skipped" ? "" : "sender@example.invalid" }, send: async (command) => {
      if (command.constructor.name === "SendEmailCommand" && expected === "failed") throw new Error("SES rejected");
      if (command.constructor.name === "TransactWriteCommand") counters.push(command.input.TransactItems[0].Update.ExpressionAttributeNames["#metric"]);
      return {};
    } });
    assert.equal((await api.test.sendEmail({ to: "recipient@example.invalid", subject: "Test", text: "Test" })).status, expected);
    assert.deepEqual(counters, [{ accepted: "emailAccepted", failed: "emailFailed", skipped: "emailSkipped" }[expected]]);
  }
});
