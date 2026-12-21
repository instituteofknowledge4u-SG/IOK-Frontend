import { create } from "zustand";
import { eventApi } from "../api/eventApi";

const CACHE_TTL_MS = 60_000; // 1 minute fresh window for tab switches

const isFresh = (timestamp) =>
  Boolean(timestamp && Date.now() - timestamp < CACHE_TTL_MS);

const useEventManagementStore = create((set, get) => ({
  // Health
  health: { ok: null, checkedAt: null },

  // Age Groups
  ageGroups: [],
  activeAgeGroups: [],
  ageGroupsLoadedAt: null,
  ageGroupsLoading: false,

  // Rooms & Slots
  rooms: [],
  roomsLoadedAt: null,
  roomsLoading: false,
  slotsByRoomDate: {}, // key: `${roomId}::${date}` -> Slot[]
  slotsLoading: false,

  // Events
  events: [],
  eventsLoadedAt: null,
  eventsLoading: false,

  // Participants
  participants: [],
  participantsLoading: false,

  /* ======================= HEALTH ======================= */
  checkHealth: async () => {
    try {
      const { data } = await eventApi.get("/health", {
        silentError: true,
        noRetry: true,
      });
      set({ health: { ok: true, checkedAt: Date.now(), details: data } });
      return true;
    } catch {
      set({ health: { ok: false, checkedAt: Date.now() } });
      return false;
    }
  },

  /* ======================= AGE GROUPS ======================= */
  fetchAgeGroups: async ({ force = false, silent = false } = {}) => {
    if (!force && isFresh(get().ageGroupsLoadedAt) && get().ageGroups.length > 0) {
      return get().ageGroups;
    }
    set({ ageGroupsLoading: true });
    try {
      const { data } = await eventApi.get("/age-groups", { silentError: silent });
      const list = data?.data || [];
      set({
        ageGroups: list,
        activeAgeGroups: list.filter((g) => g.isActive !== false),
        ageGroupsLoadedAt: Date.now(),
      });
      return list;
    } finally {
      set({ ageGroupsLoading: false });
    }
  },

  fetchActiveAgeGroups: async ({ force = false } = {}) => {
    if (!force && get().activeAgeGroups.length > 0 && isFresh(get().ageGroupsLoadedAt)) {
      return get().activeAgeGroups;
    }
    const { data } = await eventApi.get("/age-groups/active", { silentError: true });
    const list = data?.data || [];
    set({ activeAgeGroups: list });
    return list;
  },

  createAgeGroup: async (payload) => {
    const { data } = await eventApi.post("/age-groups", payload);
    const created = data?.data;
    set((state) => {
      const next = [...state.ageGroups, created].sort((a, b) => a.minAge - b.minAge);
      return {
        ageGroups: next,
        activeAgeGroups: next.filter((g) => g.isActive !== false),
        ageGroupsLoadedAt: Date.now(),
      };
    });
    return created;
  },

  updateAgeGroup: async (groupId, payload) => {
    const { data } = await eventApi.patch(`/age-groups/${groupId}`, payload);
    const updated = data?.data;
    set((state) => {
      const next = state.ageGroups
        .map((g) => (g._id === groupId ? updated : g))
        .sort((a, b) => a.minAge - b.minAge);
      return {
        ageGroups: next,
        activeAgeGroups: next.filter((g) => g.isActive !== false),
      };
    });
    return updated;
  },

  deleteAgeGroup: async (groupId) => {
    await eventApi.delete(`/age-groups/${groupId}`);
    set((state) => {
      const next = state.ageGroups.filter((g) => g._id !== groupId);
      return {
        ageGroups: next,
        activeAgeGroups: next.filter((g) => g.isActive !== false),
      };
    });
  },

  /* ======================= ROOMS & SLOTS ======================= */
  fetchRooms: async ({ force = false, silent = false } = {}) => {
    if (!force && isFresh(get().roomsLoadedAt) && get().rooms.length > 0) {
      return get().rooms;
    }
    set({ roomsLoading: true });
    try {
      const { data } = await eventApi.get("/rooms", { silentError: silent });
      const list = data?.data || [];
      set({ rooms: list, roomsLoadedAt: Date.now() });
      return list;
    } finally {
      set({ roomsLoading: false });
    }
  },

  createRoom: async (payload) => {
    const { data } = await eventApi.post("/rooms", payload);
    const created = data?.data;
    set((state) => ({
      rooms: [...state.rooms, created],
      roomsLoadedAt: Date.now(),
    }));
    return created;
  },

  updateRoom: async (roomId, payload) => {
    const { data } = await eventApi.patch(`/rooms/${roomId}`, payload);
    const updated = data?.data;
    set((state) => ({
      rooms: state.rooms.map((r) => (r._id === roomId ? updated : r)),
    }));
    return updated;
  },

  deleteRoom: async (roomId) => {
    await eventApi.delete(`/rooms/${roomId}`);
    set((state) => ({
      rooms: state.rooms.filter((r) => r._id !== roomId),
    }));
  },

  fetchSlotsForDate: async (date, roomsList = null, { force = false } = {}) => {
    const rooms = roomsList || get().rooms;
    if (!rooms.length) return {};

    const cache = get().slotsByRoomDate;
    const roomsToFetch = force
      ? rooms
      : rooms.filter((r) => !cache[`${r._id}::${date}`]);

    if (!roomsToFetch.length) return cache;

    set({ slotsLoading: true });
    try {
      const results = await Promise.all(
        roomsToFetch.map(async (room) => {
          const { data } = await eventApi.get(`/rooms/${room._id}/slots`, {
            params: { date },
            silentError: true,
          });
          const sorted = (data?.data || []).sort(
            (a, b) => a.startMinute - b.startMinute
          );
          return [`${room._id}::${date}`, sorted];
        })
      );

      set((state) => ({
        slotsByRoomDate: {
          ...state.slotsByRoomDate,
          ...Object.fromEntries(results),
        },
      }));
      return get().slotsByRoomDate;
    } finally {
      set({ slotsLoading: false });
    }
  },

  fetchAvailableSlotsForRoom: async (roomId, date) => {
    const { data } = await eventApi.get(`/rooms/${roomId}/slots`, {
      params: { date, status: "AVAILABLE" },
    });
    return (data?.data || []).sort((a, b) => a.startMinute - b.startMinute);
  },

  createRoomSlot: async (roomId, payload) => {
    const { data } = await eventApi.post(`/rooms/${roomId}/slots`, payload);
    const created = data?.data;
    const key = `${roomId}::${payload.date}`;
    set((state) => {
      const existing = state.slotsByRoomDate[key] || [];
      const next = [...existing, created].sort(
        (a, b) => a.startMinute - b.startMinute
      );
      return {
        slotsByRoomDate: { ...state.slotsByRoomDate, [key]: next },
      };
    });
    return created;
  },

  deleteRoomSlot: async (slotId, roomId, date) => {
    await eventApi.delete(`/rooms/slots/${slotId}`);
    const key = `${roomId}::${date}`;
    set((state) => ({
      slotsByRoomDate: {
        ...state.slotsByRoomDate,
        [key]: (state.slotsByRoomDate[key] || []).filter((s) => s._id !== slotId),
      },
    }));
  },

  /* ======================= EVENTS ======================= */
  fetchEvents: async (filters = {}, { force = false, silent = false } = {}) => {
    const hasFilters = Boolean(filters.ageGroup || filters.status);
    if (!force && !hasFilters && isFresh(get().eventsLoadedAt) && get().events.length > 0) {
      return get().events;
    }
    set({ eventsLoading: true });
    try {
      const params = {};
      if (filters.ageGroup) params.ageGroup = filters.ageGroup;
      if (filters.status) params.status = filters.status;

      const { data } = await eventApi.get("/events", { params, silentError: silent });
      const list = data?.data || [];
      set({
        events: list,
        ...(!hasFilters ? { eventsLoadedAt: Date.now() } : {}),
      });
      return list;
    } finally {
      set({ eventsLoading: false });
    }
  },

  createEvent: async (payload) => {
    const { data } = await eventApi.post("/events", payload);
    const created = data?.data;
    // Clear cached slot maps because one slot just moved from AVAILABLE -> ALLOCATED
    set((state) => ({
      events: [created, ...state.events],
      slotsByRoomDate: {},
    }));
    return created;
  },

  updateEvent: async (eventId, payload) => {
    const { data } = await eventApi.patch(`/events/${eventId}`, payload);
    const updated = data?.data;
    set((state) => ({
      events: state.events.map((ev) => (ev._id === eventId ? updated : ev)),
      ...(payload.status === "CANCELLED" ? { slotsByRoomDate: {} } : {}),
    }));
    return updated;
  },

  deleteEvent: async (eventId) => {
    await eventApi.delete(`/events/${eventId}`);
    set((state) => ({
      events: state.events.filter((ev) => ev._id !== eventId),
      slotsByRoomDate: {}, // Slot released back to AVAILABLE
    }));
  },

  fetchEventParticipants: async (eventId) => {
    const { data } = await eventApi.get(`/events/${eventId}/participants`);
    return data?.data;
  },

  fetchEventResults: async (eventId) => {
    const { data } = await eventApi.get(`/events/${eventId}/results`);
    return data?.data;
  },

  assignRegistrationMarks: async (registrationId, marks) => {
    const { data } = await eventApi.patch(`/registrations/${registrationId}/marks`, {
      marks: Number(marks),
    });
    return data?.data;
  },

  /* ======================= PARTICIPANTS & REGISTRATIONS ======================= */
  fetchParticipants: async (filters = {}, { silent = false } = {}) => {
    set({ participantsLoading: true });
    try {
      const params = {};
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.school?.trim()) params.school = filters.school.trim();
      if (filters.age !== "" && filters.age !== undefined) params.age = Number(filters.age);
      if (filters.isActive === "true" || filters.isActive === "false") {
        params.isActive = filters.isActive;
      }

      const { data } = await eventApi.get("/participants", {
        params,
        silentError: silent,
      });
      const list = data?.data || [];
      set({ participants: list });
      return list;
    } finally {
      set({ participantsLoading: false });
    }
  },

  createParticipant: async (payloadOrFormData) => {
    const { data } = await eventApi.post("/participants", payloadOrFormData);
    const created = data?.data;
    set((state) => ({ participants: [created, ...state.participants] }));
    return created;
  },

  updateParticipant: async (participantId, payloadOrFormData) => {
    const { data } = await eventApi.patch(
      `/participants/${participantId}`,
      payloadOrFormData
    );
    const updated = data?.data;
    set((state) => ({
      participants: state.participants.map((p) =>
        p._id === participantId ? updated : p
      ),
    }));
    return updated;
  },

  deleteParticipant: async (participantId) => {
    await eventApi.delete(`/participants/${participantId}`);
    set((state) => ({
      participants: state.participants.filter((p) => p._id !== participantId),
    }));
  },

  fetchAvailableEventsForParticipant: async (participantId) => {
    const { data } = await eventApi.get(
      `/participants/${participantId}/available-events`
    );
    return data?.data; // { ageGroup, events }
  },

  fetchParticipantRegistrations: async (participantId) => {
    const { data } = await eventApi.get(
      `/participants/${participantId}/registrations`
    );
    return data?.data || [];
  },

  registerParticipantForEvents: async (participantId, eventIds) => {
    const { data } = await eventApi.post(
      `/participants/${participantId}/register`,
      { eventIds }
    );
    return data?.data; // includes created registrations & totalFee
  },

  cancelParticipantRegistration: async (participantId, registrationId) => {
    const { data } = await eventApi.patch(
      `/participants/${participantId}/registrations/${registrationId}/cancel`
    );
    return data?.data;
  },
}));

export default useEventManagementStore;