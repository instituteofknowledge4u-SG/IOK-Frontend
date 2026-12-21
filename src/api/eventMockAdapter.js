import { toISODate } from "../util/eventTimeUtils";

const STORAGE_KEY = "iok-event-mock-db-v1";
const SIMULATED_DELAY_MS = 220;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Generates a realistic 24-char hex MongoDB-style ObjectId
const makeObjectId = () => {
  const hex = "0123456789abcdef";
  let out = Math.floor(Date.now() / 1000).toString(16).padStart(8, "0");
  while (out.length < 24) {
    out += hex[Math.floor(Math.random() * 16)];
  }
  return out;
};

const addDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

/* ============================================================================
   REALISTIC SEED DATA (Anchored to Today & Tomorrow so tables populate immediately)
============================================================================ */
const buildSeedDb = () => {
  const today = addDaysISO(0);
  const tomorrow = addDaysISO(1);
  const nowIso = new Date().toISOString();

  const ageGroups = [
    {
      _id: "67a000000000000000000101",
      name: "Sub-Juniors",
      minAge: 6,
      maxAge: 10,
      description: "Primary school learners (Classes 1–5)",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67a000000000000000000102",
      name: "Juniors",
      minAge: 11,
      maxAge: 14,
      description: "Middle school students (Classes 6–9)",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67a000000000000000000103",
      name: "Seniors",
      minAge: 15,
      maxAge: 18,
      description: "Secondary & Higher Secondary (Classes 10–12)",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67a000000000000000000104",
      name: "Open Youth",
      minAge: 19,
      maxAge: 30,
      description: "College & vocational trainees",
      isActive: true,
      createdAt: nowIso,
    },
  ];

  const rooms = [
    {
      _id: "67b000000000000000000201",
      name: "Main Hall",
      description: "Ground floor auditorium · 80 seats",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67b000000000000000000202",
      name: "Computer Lab 1",
      description: "24 desktop workstations with projector",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67b000000000000000000203",
      name: "Seminar Room A",
      description: "First floor · whiteboard & audio setup",
      isActive: true,
      createdAt: nowIso,
    },
    {
      _id: "67b000000000000000000204",
      name: "Craft & Bakery Wing",
      description: "Reserved for practical workshops",
      isActive: false,
      createdAt: nowIso,
    },
  ];

  const slots = [
    // Today — Main Hall
    {
      _id: "67c000000000000000000301",
      room: "67b000000000000000000201",
      date: today,
      startMinute: 600, // 10:00 AM
      endMinute: 720,   // 12:00 PM
      status: "AVAILABLE",
    },
    {
      _id: "67c000000000000000000302",
      room: "67b000000000000000000201",
      date: today,
      startMinute: 720, // 12:00 PM
      endMinute: 840,   // 2:00 PM
      status: "ALLOCATED",
    },
    {
      _id: "67c000000000000000000303",
      room: "67b000000000000000000201",
      date: today,
      startMinute: 900, // 3:00 PM
      endMinute: 990,   // 4:30 PM
      status: "ALLOCATED",
    },

    // Today — Computer Lab 1
    {
      _id: "67c000000000000000000304",
      room: "67b000000000000000000202",
      date: today,
      startMinute: 600, // 10:00 AM
      endMinute: 720,   // 12:00 PM
      status: "ALLOCATED",
    },
    {
      _id: "67c000000000000000000305",
      room: "67b000000000000000000202",
      date: today,
      startMinute: 750, // 12:30 PM
      endMinute: 870,   // 2:30 PM
      status: "AVAILABLE",
    },
    {
      _id: "67c000000000000000000306",
      room: "67b000000000000000000202",
      date: today,
      startMinute: 900, // 3:00 PM
      endMinute: 1020,  // 5:00 PM
      status: "ALLOCATED",
    },

    // Today — Seminar Room A
    {
      _id: "67c000000000000000000307",
      room: "67b000000000000000000203",
      date: today,
      startMinute: 600, // 10:00 AM
      endMinute: 690,   // 11:30 AM
      status: "ALLOCATED",
    },
    {
      _id: "67c000000000000000000308",
      room: "67b000000000000000000203",
      date: today,
      startMinute: 840, // 2:00 PM
      endMinute: 960,   // 4:00 PM
      status: "AVAILABLE",
    },

    // Tomorrow — Available slots ready for creating new events
    {
      _id: "67c000000000000000000309",
      room: "67b000000000000000000201",
      date: tomorrow,
      startMinute: 600,
      endMinute: 720,
      status: "AVAILABLE",
    },
    {
      _id: "67c000000000000000000310",
      room: "67b000000000000000000202",
      date: tomorrow,
      startMinute: 660,
      endMinute: 780,
      status: "AVAILABLE",
    },
  ];

  const events = [
    {
      _id: "67d000000000000000000401",
      name: "Rapid Typing & MS Office Challenge",
      description: "Speed typing + Excel formatting round for Juniors.",
      ageGroup: "67a000000000000000000102",
      roomSlot: "67c000000000000000000304",
      joiningFee: 50,
      fullMarks: 100,
      status: "SCHEDULED",
      createdAt: nowIso,
    },
    {
      _id: "67d000000000000000000402",
      name: "Spoken English Extempore & Debate",
      description: "3-minute impromptu speaking judged on clarity and fluency.",
      ageGroup: "67a000000000000000000103",
      roomSlot: "67c000000000000000000302",
      joiningFee: 30,
      fullMarks: 100,
      status: "SCHEDULED",
      createdAt: nowIso,
    },
    {
      _id: "67d000000000000000000403",
      name: "General Knowledge & Tech Quiz",
      description: "Written MCQ + rapid-fire buzzer finale.",
      ageGroup: "67a000000000000000000102",
      roomSlot: "67c000000000000000000303",
      joiningFee: 20,
      fullMarks: 50,
      status: "SCHEDULED",
      createdAt: nowIso,
    },
    {
      _id: "67d000000000000000000404",
      name: "Web Design Sprint (HTML/CSS)",
      description: "Build a single-page responsive layout within 2 hours.",
      ageGroup: "67a000000000000000000103",
      roomSlot: "67c000000000000000000306",
      joiningFee: 100,
      fullMarks: 100,
      status: "SCHEDULED",
      createdAt: nowIso,
    },
    {
      _id: "67d000000000000000000405",
      name: "Sit & Draw Competition",
      description: "Theme: Future Green Rajarhat.",
      ageGroup: "67a000000000000000000101",
      roomSlot: "67c000000000000000000307",
      joiningFee: 40,
      fullMarks: 50,
      status: "COMPLETED",
      createdAt: nowIso,
    },
  ];

  const participants = [
    {
      _id: "67e000000000000000000501",
      name: "Ananya Mondal",
      fatherName: "Subrata Mondal",
      address: "Lauhati Main Road, Rajarhat, WB 700135",
      school: "Rajarhat Siksha Niketan",
      className: "8A",
      age: 13,
      rollNumber: "IOK-2026-001",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
    {
      _id: "67e000000000000000000502",
      name: "Sayan Chakraborty",
      fatherName: "Dipankar Chakraborty",
      address: "Baidyapara, Near F.P. School, New Town",
      school: "New Town Public School",
      className: "7B",
      age: 12,
      rollNumber: "IOK-2026-002",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
    {
      _id: "67e000000000000000000503",
      name: "Riya Das",
      fatherName: "Tapas Das",
      address: "Action Area II, New Town, Kolkata",
      school: "Baidyapara High School",
      className: "11 Science",
      age: 16,
      rollNumber: "IOK-2026-003",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
    {
      _id: "67e000000000000000000504",
      name: "Arjun Ghosh",
      fatherName: "Pradip Ghosh",
      address: "Chinar Park, Rajarhat, Kolkata",
      school: "Rajarhat Siksha Niketan",
      className: "12 Commerce",
      age: 17,
      rollNumber: "IOK-2026-004",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
    {
      _id: "67e000000000000000000505",
      name: "Priyansh Roy",
      fatherName: "Suman Roy",
      address: "Narayanpur, Rajarhat, WB 700136",
      school: "New Town Primary Academy",
      className: "4A",
      age: 9,
      rollNumber: "IOK-2026-005",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
    {
      _id: "67e000000000000000000506",
      name: "Sneha Paul",
      fatherName: "Bikash Paul",
      address: "Bishnupur, Rajarhat, WB 700135",
      school: "New Town Primary Academy",
      className: "3B",
      age: 8,
      rollNumber: "IOK-2026-006",
      isActive: true,
      photo: null,
      createdAt: nowIso,
    },
  ];

  const registrations = [
    {
      _id: "67f000000000000000000601",
      participant: "67e000000000000000000501",
      event: "67d000000000000000000401",
      joiningFee: 50,
      marks: 91,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      _id: "67f000000000000000000602",
      participant: "67e000000000000000000502",
      event: "67d000000000000000000401",
      joiningFee: 50,
      marks: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      _id: "67f000000000000000000603",
      participant: "67e000000000000000000503",
      event: "67d000000000000000000402",
      joiningFee: 30,
      marks: 86,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      _id: "67f000000000000000000604",
      participant: "67e000000000000000000504",
      event: "67d000000000000000000402",
      joiningFee: 30,
      marks: 94,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      _id: "67f000000000000000000605",
      participant: "67e000000000000000000505",
      event: "67d000000000000000000405",
      joiningFee: 40,
      marks: 47,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      _id: "67f000000000000000000606",
      participant: "67e000000000000000000506",
      event: "67d000000000000000000405",
      joiningFee: 40,
      marks: 44,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return { ageGroups, rooms, slots, events, participants, registrations };
};

/* ============================================================================
   PERSISTENCE HELPERS
============================================================================ */
const loadDb = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to fresh seed if storage is unavailable/corrupted
  }
  const fresh = buildSeedDb();
  saveDb(fresh);
  return fresh;
};

const saveDb = (db) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota overflow (e.g., if a very large photo data URL was uploaded)
  }
};

export const resetEventMockData = () => {
  const fresh = buildSeedDb();
  saveDb(fresh);
  return fresh;
};

/* ============================================================================
   POPULATION & BODY PARSING HELPERS
============================================================================ */
const populateSlot = (db, slot) => {
  if (!slot) return null;
  const room = db.rooms.find((r) => r._id === slot.room) || null;
  return { ...slot, room };
};

const populateEvent = (db, ev) => {
  if (!ev) return null;
  const ageGroup = db.ageGroups.find((g) => g._id === ev.ageGroup) || null;
  const rawSlot = db.slots.find((s) => s._id === ev.roomSlot) || null;
  return {
    ...ev,
    ageGroup,
    roomSlot: populateSlot(db, rawSlot),
  };
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

const parseBody = async (rawData) => {
  if (!rawData) return {};
  if (rawData instanceof FormData) {
    const obj = {};
    for (const [key, val] of rawData.entries()) {
      if (val instanceof File) {
        const url = await fileToDataUrl(val);
        obj[key] = url ? { url, publicId: `mock/${val.name}` } : null;
      } else {
        obj[key] = val;
      }
    }
    if (obj.age !== undefined && obj.age !== "") {
      obj.age = Number(obj.age);
    }
    return obj;
  }
  if (typeof rawData === "string") {
    try {
      return JSON.parse(rawData);
    } catch {
      return {};
    }
  }
  return rawData;
};

const ok = (config, data, status = 200) => ({
  data,
  status,
  statusText: status === 201 ? "Created" : "OK",
  headers: { "x-mock-adapter": "true" },
  config,
});

const fail = (config, status, message) => {
  const err = new Error(message);
  err.isAxiosError = true;
  err.config = config;
  err.response = {
    status,
    statusText: "Error",
    headers: { "x-mock-adapter": "true" },
    config,
    data: { success: false, message },
  };
  return Promise.reject(err);
};

const slotsOverlap = (a, b) =>
  a &&
  b &&
  a.date === b.date &&
  a.startMinute < b.endMinute &&
  b.startMinute < a.endMinute;

/* ============================================================================
   MAIN AXIOS ADAPTER
============================================================================ */
export const eventMockAdapter = async (config) => {
  await sleep(SIMULATED_DELAY_MS);

  const db = loadDb();
  const method = (config.method || "get").toUpperCase();

  // Normalize path & merge URL query string with config.params
  const rawUrl = config.url || "";
  const [pathOnly, queryString] = rawUrl.split("?");
  const path = pathOnly.replace(/\/+$/, "") || "/";
  const params = { ...(config.params || {}) };

  if (queryString) {
    new URLSearchParams(queryString).forEach((value, key) => {
      params[key] = value;
    });
  }

  const body = await parseBody(config.data);

  /* ----------------------- HEALTH ----------------------- */
  if (method === "GET" && path === "/health") {
    return ok(config, {
      success: true,
      status: "ok",
      mode: "mock",
      message: "Running with local Event Management mock data",
    });
  }

  /* ----------------------- AGE GROUPS ----------------------- */
  if (method === "GET" && path === "/age-groups") {
    const sorted = [...db.ageGroups].sort((a, b) => a.minAge - b.minAge);
    return ok(config, { success: true, count: sorted.length, data: sorted });
  }

  if (method === "GET" && path === "/age-groups/active") {
    const active = db.ageGroups
      .filter((g) => g.isActive !== false)
      .sort((a, b) => a.minAge - b.minAge);
    return ok(config, { success: true, count: active.length, data: active });
  }

  if (method === "POST" && path === "/age-groups") {
    const { name, minAge, maxAge, description = "" } = body;
    if (!name?.trim()) return fail(config, 400, "Age group name is required.");
    if (
      !Number.isInteger(minAge) ||
      !Number.isInteger(maxAge) ||
      minAge < 0 ||
      maxAge > 120 ||
      minAge > maxAge
    ) {
      return fail(config, 400, "minAge and maxAge must be integers between 0 and 120 with minAge <= maxAge.");
    }
    const overlaps = db.ageGroups.some(
      (g) => minAge <= g.maxAge && maxAge >= g.minAge
    );
    if (overlaps) {
      return fail(config, 409, "Age range overlaps an existing age group.");
    }

    const created = {
      _id: makeObjectId(),
      name: name.trim(),
      minAge,
      maxAge,
      description: description.trim(),
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.ageGroups.push(created);
    saveDb(db);
    return ok(config, { success: true, data: created }, 201);
  }

  let match = path.match(/^\/age-groups\/([^/]+)$/);
  if (match) {
    const groupId = match[1];
    const idx = db.ageGroups.findIndex((g) => g._id === groupId);
    if (idx === -1) return fail(config, 404, "Age group not found.");

    if (method === "GET") {
      return ok(config, { success: true, data: db.ageGroups[idx] });
    }

    if (method === "PATCH") {
      if (Object.keys(body).length === 0) {
        return fail(config, 400, "Update body cannot be empty.");
      }
      const nextMin = body.minAge ?? db.ageGroups[idx].minAge;
      const nextMax = body.maxAge ?? db.ageGroups[idx].maxAge;
      if (nextMin < 0 || nextMax > 120 || nextMin > nextMax) {
        return fail(config, 400, "Invalid age range.");
      }
      const overlaps = db.ageGroups.some(
        (g) => g._id !== groupId && nextMin <= g.maxAge && nextMax >= g.minAge
      );
      if (overlaps) {
        return fail(config, 409, "Updated age range overlaps another group.");
      }
      db.ageGroups[idx] = { ...db.ageGroups[idx], ...body };
      saveDb(db);
      return ok(config, { success: true, data: db.ageGroups[idx] });
    }

    if (method === "DELETE") {
      const hasEvents = db.events.some((e) => e.ageGroup === groupId);
      if (hasEvents) {
        return fail(config, 409, "Cannot delete an age group referenced by events.");
      }
      db.ageGroups.splice(idx, 1);
      saveDb(db);
      return ok(config, { success: true, data: null });
    }
  }

  /* ----------------------- ROOM SLOTS (DELETE BY SLOT ID) ----------------------- */
  match = path.match(/^\/rooms\/slots\/([^/]+)$/);
  if (match && method === "DELETE") {
    const slotId = match[1];
    const idx = db.slots.findIndex((s) => s._id === slotId);
    if (idx === -1) return fail(config, 404, "Time slot not found.");
    if (db.slots[idx].status === "ALLOCATED") {
      return fail(config, 409, "Cannot delete an allocated time slot.");
    }
    db.slots.splice(idx, 1);
    saveDb(db);
    return ok(config, { success: true, data: null });
  }

  /* ----------------------- ROOM SLOTS (LIST / CREATE) ----------------------- */
  match = path.match(/^\/rooms\/([^/]+)\/slots$/);
  if (match) {
    const roomId = match[1];
    const room = db.rooms.find((r) => r._id === roomId);
    if (!room) return fail(config, 404, "Room not found.");

    if (method === "GET") {
      let list = db.slots.filter((s) => s.room === roomId);
      if (params.date) list = list.filter((s) => s.date === params.date);
      if (params.status) list = list.filter((s) => s.status === params.status);
      list.sort((a, b) =>
        a.date === b.date
          ? a.startMinute - b.startMinute
          : a.date.localeCompare(b.date)
      );
      return ok(config, { success: true, count: list.length, data: list });
    }

    if (method === "POST") {
      if (room.isActive === false) {
        return fail(config, 400, "Cannot add slots to an inactive room.");
      }
      const { date, startMinute, endMinute } = body;
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return fail(config, 400, "Date must be in YYYY-MM-DD format.");
      }
      if (
        !Number.isInteger(startMinute) ||
        !Number.isInteger(endMinute) ||
        startMinute < 0 ||
        endMinute > 1440 ||
        endMinute <= startMinute
      ) {
        return fail(config, 400, "Invalid startMinute / endMinute interval.");
      }
      const overlap = db.slots.some(
        (s) =>
          s.room === roomId &&
          slotsOverlap(s, { date, startMinute, endMinute })
      );
      if (overlap) {
        return fail(config, 409, "This room already has an overlapping slot on that date.");
      }

      const created = {
        _id: makeObjectId(),
        room: roomId,
        date,
        startMinute,
        endMinute,
        status: "AVAILABLE",
      };
      db.slots.push(created);
      saveDb(db);
      return ok(config, { success: true, data: created }, 201);
    }
  }

  /* ----------------------- ROOMS ----------------------- */
  if (method === "GET" && path === "/rooms") {
    return ok(config, { success: true, count: db.rooms.length, data: db.rooms });
  }

  if (method === "POST" && path === "/rooms") {
    if (!body.name?.trim()) return fail(config, 400, "Room name is required.");
    const created = {
      _id: makeObjectId(),
      name: body.name.trim(),
      description: (body.description || "").trim(),
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.rooms.push(created);
    saveDb(db);
    return ok(config, { success: true, data: created }, 201);
  }

  match = path.match(/^\/rooms\/([^/]+)$/);
  if (match) {
    const roomId = match[1];
    const idx = db.rooms.findIndex((r) => r._id === roomId);
    if (idx === -1) return fail(config, 404, "Room not found.");

    if (method === "GET") {
      return ok(config, { success: true, data: db.rooms[idx] });
    }

    if (method === "PATCH") {
      if (Object.keys(body).length === 0) {
        return fail(config, 400, "Update body cannot be empty.");
      }
      db.rooms[idx] = { ...db.rooms[idx], ...body };
      saveDb(db);
      return ok(config, { success: true, data: db.rooms[idx] });
    }

    if (method === "DELETE") {
      const hasSlots = db.slots.some((s) => s.room === roomId);
      if (hasSlots) {
        return fail(config, 409, "Cannot delete a room that has time slots.");
      }
      db.rooms.splice(idx, 1);
      saveDb(db);
      return ok(config, { success: true, data: null });
    }
  }

  /* ----------------------- EVENTS: PARTICIPANTS & RESULTS ----------------------- */
  match = path.match(/^\/events\/([^/]+)\/participants$/);
  if (match && method === "GET") {
    const eventId = match[1];
    const ev = db.events.find((e) => e._id === eventId);
    if (!ev) return fail(config, 404, "Event not found.");

    const populatedEv = populateEvent(db, ev);
    const regs = db.registrations
      .filter((r) => r.event === eventId)
      .map((r) => ({
        ...r,
        participant: db.participants.find((p) => p._id === r.participant) || null,
      }));

    return ok(config, {
      success: true,
      data: {
        event: populatedEv,
        ageGroup: populatedEv.ageGroup,
        registrations: regs,
      },
    });
  }

  match = path.match(/^\/events\/([^/]+)\/results$/);
  if (match && method === "GET") {
    const eventId = match[1];
    const ev = db.events.find((e) => e._id === eventId);
    if (!ev) return fail(config, 404, "Event not found.");

    const populatedEv = populateEvent(db, ev);
    const rows = db.registrations
      .filter((r) => r.event === eventId)
      .map((r) => ({
        _id: r._id,
        registrationId: r._id,
        participant: db.participants.find((p) => p._id === r.participant) || null,
        joiningFee: r.joiningFee ?? ev.joiningFee,
        marks: r.marks,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }))
      .sort((a, b) => {
        if (a.marks == null && b.marks == null) return 0;
        if (a.marks == null) return 1;
        if (b.marks == null) return -1;
        return b.marks - a.marks;
      });

    const awarded = rows.filter((r) => r.marks !== null && r.marks !== undefined).length;
    return ok(config, {
      success: true,
      data: {
        event: populatedEv,
        ageGroup: populatedEv.ageGroup,
        participantCount: rows.length,
        marksAwardedCount: awarded,
        marksPendingCount: rows.length - awarded,
        results: rows,
      },
    });
  }

  /* ----------------------- EVENTS CRUD ----------------------- */
  if (method === "GET" && path === "/events") {
    let list = [...db.events];
    if (params.ageGroup) list = list.filter((e) => e.ageGroup === params.ageGroup);
    if (params.status) list = list.filter((e) => e.status === params.status);
    const populated = list.map((e) => populateEvent(db, e));
    return ok(config, { success: true, count: populated.length, data: populated });
  }

  if (method === "POST" && path === "/events") {
    const { name, description = "", ageGroup, roomSlot, joiningFee, fullMarks } = body;
    if (!name?.trim()) return fail(config, 400, "Event name is required.");

    const group = db.ageGroups.find((g) => g._id === ageGroup);
    if (!group || group.isActive === false) {
      return fail(config, 400, "Selected age group must exist and be active.");
    }

    const slot = db.slots.find((s) => s._id === roomSlot);
    if (!slot || slot.status !== "AVAILABLE") {
      return fail(config, 409, "Selected room slot is not available.");
    }

    const room = db.rooms.find((r) => r._id === slot.room);
    if (!room || room.isActive === false) {
      return fail(config, 400, "Selected room slot must belong to an active room.");
    }

    if (typeof joiningFee !== "number" || joiningFee < 0) {
      return fail(config, 400, "joiningFee must be non-negative.");
    }
    if (typeof fullMarks !== "number" || fullMarks <= 0) {
      return fail(config, 400, "fullMarks must be positive.");
    }

    slot.status = "ALLOCATED";
    const created = {
      _id: makeObjectId(),
      name: name.trim(),
      description: description.trim(),
      ageGroup,
      roomSlot,
      joiningFee,
      fullMarks,
      status: "SCHEDULED",
      createdAt: new Date().toISOString(),
    };
    db.events.unshift(created);
    saveDb(db);
    return ok(config, { success: true, data: populateEvent(db, created) }, 201);
  }

  match = path.match(/^\/events\/([^/]+)$/);
  if (match) {
    const eventId = match[1];
    const idx = db.events.findIndex((e) => e._id === eventId);
    if (idx === -1) return fail(config, 404, "Event not found.");

    if (method === "GET") {
      return ok(config, { success: true, data: populateEvent(db, db.events[idx]) });
    }

    if (method === "PATCH") {
      if (Object.keys(body).length === 0) {
        return fail(config, 400, "Update body cannot be empty.");
      }
      if (
        db.events[idx].status === "COMPLETED" ||
        db.events[idx].status === "CANCELLED"
      ) {
        return fail(config, 400, "Completed or cancelled events cannot be updated.");
      }

      db.events[idx] = { ...db.events[idx], ...body };

      // Release room slot if event is cancelled
      if (body.status === "CANCELLED") {
        const slot = db.slots.find((s) => s._id === db.events[idx].roomSlot);
        if (slot) slot.status = "AVAILABLE";
      }

      saveDb(db);
      return ok(config, { success: true, data: populateEvent(db, db.events[idx]) });
    }

    if (method === "DELETE") {
      const hasRegs = db.registrations.some((r) => r.event === eventId);
      if (hasRegs) {
        return fail(config, 409, "Cannot delete an event that has registrations.");
      }
      const slot = db.slots.find((s) => s._id === db.events[idx].roomSlot);
      if (slot) slot.status = "AVAILABLE";
      db.events.splice(idx, 1);
      saveDb(db);
      return ok(config, { success: true, data: null });
    }
  }

  /* ----------------------- REGISTRATION MARKS ----------------------- */
  match = path.match(/^\/registrations\/([^/]+)\/marks$/);
  if (match && method === "PATCH") {
    const regId = match[1];
    const reg = db.registrations.find((r) => r._id === regId);
    if (!reg) return fail(config, 404, "Registration not found.");

    const ev = db.events.find((e) => e._id === reg.event);
    const marks = Number(body.marks);
    if (Number.isNaN(marks) || marks < 0 || (ev && marks > ev.fullMarks)) {
      return fail(
        config,
        400,
        `Marks must be between 0 and ${ev?.fullMarks ?? "fullMarks"}.`
      );
    }

    reg.marks = marks;
    reg.updatedAt = new Date().toISOString();
    saveDb(db);
    return ok(config, { success: true, data: reg });
  }

  /* ----------------------- PARTICIPANT REGISTRATIONS ----------------------- */
  match = path.match(/^\/participants\/([^/]+)\/available-events$/);
  if (match && method === "GET") {
    const participantId = match[1];
    const p = db.participants.find((x) => x._id === participantId);
    if (!p) return fail(config, 404, "Participant not found.");

    const ageGroup =
      db.ageGroups.find(
        (g) => g.isActive !== false && p.age >= g.minAge && p.age <= g.maxAge
      ) || null;

    const events = ageGroup
      ? db.events
          .filter((e) => e.status === "SCHEDULED" && e.ageGroup === ageGroup._id)
          .map((e) => populateEvent(db, e))
      : [];

    return ok(config, { success: true, data: { ageGroup, events } });
  }

  match = path.match(/^\/participants\/([^/]+)\/registrations$/);
  if (match && method === "GET") {
    const participantId = match[1];
    const regs = db.registrations
      .filter((r) => r.participant === participantId)
      .map((r) => ({
        ...r,
        event: populateEvent(
          db,
          db.events.find((e) => e._id === r.event)
        ),
      }));

    return ok(config, { success: true, count: regs.length, data: regs });
  }

  match = path.match(/^\/participants\/([^/]+)\/register$/);
  if (match && method === "POST") {
    const participantId = match[1];
    const p = db.participants.find((x) => x._id === participantId);
    if (!p) return fail(config, 404, "Participant not found.");

    const eventIds = Array.isArray(body.eventIds) ? body.eventIds : [];
    const uniqueIds = [...new Set(eventIds)];
    if (uniqueIds.length === 0 || uniqueIds.length > 50 || uniqueIds.length !== eventIds.length) {
      return fail(config, 400, "Provide 1–50 unique eventIds.");
    }

    const activeGroup = db.ageGroups.find(
      (g) => g.isActive !== false && p.age >= g.minAge && p.age <= g.maxAge
    );
    if (!activeGroup) {
      return fail(config, 400, "No active age group covers this participant's age.");
    }

    const chosenEvents = [];
    for (const evId of uniqueIds) {
      const ev = db.events.find((e) => e._id === evId);
      if (!ev || ev.status !== "SCHEDULED") {
        return fail(config, 400, "All selected events must be SCHEDULED.");
      }
      if (ev.ageGroup !== activeGroup._id) {
        return fail(config, 400, `Event "${ev.name}" does not match participant's age group.`);
      }
      if (
        db.registrations.some(
          (r) => r.participant === participantId && r.event === evId
        )
      ) {
        return fail(config, 409, `Already registered for "${ev.name}".`);
      }
      chosenEvents.push(ev);
    }

    // Gather existing registered slots + chosen slots to validate time conflicts
    const existingSlots = db.registrations
      .filter((r) => r.participant === participantId)
      .map((r) => {
        const ev = db.events.find((e) => e._id === r.event);
        return {
          name: ev?.name || "existing event",
          slot: db.slots.find((s) => s._id === ev?.roomSlot),
        };
      })
      .filter((x) => x.slot);

    const chosenWithSlots = chosenEvents.map((ev) => ({
      ev,
      slot: db.slots.find((s) => s._id === ev.roomSlot),
    }));

    for (let i = 0; i < chosenWithSlots.length; i++) {
      const curr = chosenWithSlots[i];
      for (const prev of existingSlots) {
        if (slotsOverlap(curr.slot, prev.slot)) {
          return fail(
            config,
            409,
            `Time conflict between "${curr.ev.name}" and "${prev.name}".`
          );
        }
      }
      for (let j = i + 1; j < chosenWithSlots.length; j++) {
        const other = chosenWithSlots[j];
        if (slotsOverlap(curr.slot, other.slot)) {
          return fail(
            config,
            409,
            `Time conflict between "${curr.ev.name}" and "${other.ev.name}".`
          );
        }
      }
    }

    const nowIso = new Date().toISOString();
    const createdRegs = chosenEvents.map((ev) => ({
      _id: makeObjectId(),
      participant: participantId,
      event: ev._id,
      joiningFee: ev.joiningFee,
      marks: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    }));

    db.registrations.push(...createdRegs);
    saveDb(db);

    const totalFee = createdRegs.reduce((sum, r) => sum + Number(r.joiningFee || 0), 0);
    return ok(
      config,
      { success: true, data: { registrations: createdRegs, totalFee } },
      201
    );
  }

  match = path.match(/^\/participants\/([^/]+)\/registrations\/([^/]+)\/cancel$/);
  if (match && method === "PATCH") {
    const [, participantId, regId] = match;
    const idx = db.registrations.findIndex(
      (r) => r._id === regId && r.participant === participantId
    );
    if (idx === -1) return fail(config, 404, "Registration not found.");
    const [removed] = db.registrations.splice(idx, 1);
    saveDb(db);
    return ok(config, { success: true, data: removed });
  }

  /* ----------------------- PARTICIPANTS CRUD ----------------------- */
  if (method === "GET" && path === "/participants") {
    let list = [...db.participants];

    if (params.age !== undefined && params.age !== "") {
      list = list.filter((p) => p.age === Number(params.age));
    }
    if (params.school) {
      const s = String(params.school).toLowerCase();
      list = list.filter((p) => (p.school || "").toLowerCase().includes(s));
    }
    if (params.isActive === "true" || params.isActive === "false") {
      const flag = params.isActive === "true";
      list = list.filter((p) => (p.isActive !== false) === flag);
    }
    if (params.search) {
      const q = String(params.search).toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.fatherName || "").toLowerCase().includes(q) ||
          (p.rollNumber || "").toLowerCase().includes(q)
      );
    }

    return ok(config, { success: true, count: list.length, data: list });
  }

  if (method === "POST" && path === "/participants") {
    const age = Number(body.age);
    if (!body.name?.trim() || !body.rollNumber?.trim()) {
      return fail(config, 400, "Name and roll number are required.");
    }
    if (!Number.isInteger(age) || age < 0 || age > 120) {
      return fail(config, 400, "Age must be an integer between 0 and 120.");
    }

    const created = {
      _id: makeObjectId(),
      name: body.name.trim(),
      fatherName: (body.fatherName || "").trim(),
      address: (body.address || "").trim(),
      school: (body.school || "").trim(),
      className: (body.className || "").trim(),
      age,
      rollNumber: body.rollNumber.trim(),
      isActive: true,
      photo: body.photo || null,
      createdAt: new Date().toISOString(),
    };
    db.participants.unshift(created);
    saveDb(db);
    return ok(config, { success: true, data: created }, 201);
  }

  match = path.match(/^\/participants\/([^/]+)$/);
  if (match) {
    const participantId = match[1];
    const idx = db.participants.findIndex((p) => p._id === participantId);
    if (idx === -1) return fail(config, 404, "Participant not found.");

    if (method === "GET") {
      return ok(config, { success: true, data: db.participants[idx] });
    }

    if (method === "PATCH") {
      if (Object.keys(body).length === 0) {
        return fail(config, 400, "Update body cannot be empty.");
      }
      if (body.age !== undefined) {
        const age = Number(body.age);
        if (!Number.isInteger(age) || age < 0 || age > 120) {
          return fail(config, 400, "Age must be an integer between 0 and 120.");
        }
        body.age = age;
      }
      db.participants[idx] = { ...db.participants[idx], ...body };
      saveDb(db);
      return ok(config, { success: true, data: db.participants[idx] });
    }

    if (method === "DELETE") {
      const hasRegs = db.registrations.some((r) => r.participant === participantId);
      if (hasRegs) {
        return fail(config, 409, "Cannot delete a participant who has registrations.");
      }
      db.participants.splice(idx, 1);
      saveDb(db);
      return ok(config, { success: true, data: null });
    }
  }

  return fail(config, 404, `Mock route not implemented: ${method} ${path}`);
};