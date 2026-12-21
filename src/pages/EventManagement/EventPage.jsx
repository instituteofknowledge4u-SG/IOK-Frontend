import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck2,
  Plus,
  Pencil,
  Trash2,
  Trophy,
  IndianRupee,
  X,
  Check,
  Loader2,
  RefreshCw,
  Clock,
  Award,
  Save,
  DoorOpen,
  UsersRound,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import useEventManagementStore from "../../stores/useEventManagementStore";
import { useOnReconnect } from "../../hooks/useOnReconnect";
import {
  toISODate,
  formatDatePretty,
  formatSlotRange,
  getId,
  buildDiffPayload,
  EVENT_STATUS_STYLES,
} from "../../util/eventTimeUtils";

const EVENT_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED"];

export const EventPage = () => {
  const events = useEventManagementStore((s) => s.events);
  const eventsLoading = useEventManagementStore((s) => s.eventsLoading);
  const activeAgeGroups = useEventManagementStore((s) => s.activeAgeGroups);
  const ageGroups = useEventManagementStore((s) => s.ageGroups);
  const rooms = useEventManagementStore((s) => s.rooms);

  const fetchEvents = useEventManagementStore((s) => s.fetchEvents);
  const fetchAgeGroups = useEventManagementStore((s) => s.fetchAgeGroups);
  const fetchActiveAgeGroups = useEventManagementStore((s) => s.fetchActiveAgeGroups);
  const fetchRooms = useEventManagementStore((s) => s.fetchRooms);
  const fetchAvailableSlotsForRoom = useEventManagementStore(
    (s) => s.fetchAvailableSlotsForRoom
  );
  const createEvent = useEventManagementStore((s) => s.createEvent);
  const updateEvent = useEventManagementStore((s) => s.updateEvent);
  const deleteEvent = useEventManagementStore((s) => s.deleteEvent);
  const fetchEventResults = useEventManagementStore((s) => s.fetchEventResults);
  const assignRegistrationMarks = useEventManagementStore(
    (s) => s.assignRegistrationMarks
  );

  // Filters
  const [filters, setFilters] = useState({ ageGroup: "", status: "" });

  // Create / Edit Modal
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({
    name: "",
    description: "",
    ageGroup: "",
    roomId: "",
    slotDate: toISODate(new Date()),
    roomSlot: "",
    joiningFee: "0",
    fullMarks: "100",
    status: "SCHEDULED",
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);

  // Results & Marks Drawer
  const [resultsDrawer, setResultsDrawer] = useState({
    open: false,
    event: null,
    data: null,
    loading: false,
  });
  const [marksDraft, setMarksDraft] = useState({});
  const [savingMarkId, setSavingMarkId] = useState(null);

  const activeRooms = useMemo(
    () => rooms.filter((r) => r.isActive !== false),
    [rooms]
  );

  const loadAll = useCallback(
    async (force = false) => {
      await Promise.allSettled([
        fetchEvents(filters, { force }),
        fetchAgeGroups({ force, silent: true }),
        fetchActiveAgeGroups({ force }),
        fetchRooms({ force, silent: true }),
      ]);
    },
    [fetchEvents, fetchAgeGroups, fetchActiveAgeGroups, fetchRooms, filters]
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  useOnReconnect(() => loadAll(true));

  // Fetch available slots whenever roomId or slotDate changes inside Create Modal
  useEffect(() => {
    if (!modal.open || modal.editing || !form.roomId || !form.slotDate) {
      setAvailableSlots([]);
      return;
    }

    let cancelled = false;
    const loadSlots = async () => {
      setLoadingSlots(true);
      try {
        const list = await fetchAvailableSlotsForRoom(form.roomId, form.slotDate);
        if (!cancelled) {
          setAvailableSlots(list);
          setForm((prev) => ({
            ...prev,
            roomSlot: list.some((s) => s._id === prev.roomSlot)
              ? prev.roomSlot
              : list[0]?._id || "",
          }));
        }
      } catch (err) {
        if (!cancelled) {
          setAvailableSlots([]);
          toast.error(err?.userMessage || "Could not load room slots");
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };

    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [modal.open, modal.editing, form.roomId, form.slotDate, fetchAvailableSlotsForRoom]);

  const openCreateModal = () => {
    setForm({
      name: "",
      description: "",
      ageGroup: activeAgeGroups[0]?._id || "",
      roomId: activeRooms[0]?._id || "",
      slotDate: toISODate(new Date()),
      roomSlot: "",
      joiningFee: "0",
      fullMarks: "100",
      status: "SCHEDULED",
    });
    setModal({ open: true, editing: null });
  };

  const openEditModal = (ev) => {
    if (ev.status === "COMPLETED" || ev.status === "CANCELLED") {
      toast.error(`${ev.status} events cannot be modified.`);
      return;
    }
    setForm({
      name: ev.name || "",
      description: ev.description || "",
      ageGroup: getId(ev.ageGroup),
      roomId: "",
      slotDate: "",
      roomSlot: getId(ev.roomSlot),
      joiningFee: String(ev.joiningFee ?? 0),
      fullMarks: String(ev.fullMarks ?? 100),
      status: ev.status || "SCHEDULED",
    });
    setModal({ open: true, editing: ev });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const joiningFee = Number(form.joiningFee);
    const fullMarks = Number(form.fullMarks);

    if (!name) return toast.error("Event name is required");
    if (Number.isNaN(joiningFee) || joiningFee < 0) {
      return toast.error("Joining fee must be 0 or higher");
    }
    if (Number.isNaN(fullMarks) || fullMarks <= 0) {
      return toast.error("Full marks must be greater than 0");
    }

    setSaving(true);
    try {
      if (modal.editing) {
        const diff = buildDiffPayload(
          {
            name: modal.editing.name,
            description: modal.editing.description || "",
            joiningFee: modal.editing.joiningFee,
            fullMarks: modal.editing.fullMarks,
            status: modal.editing.status,
          },
          {
            name,
            description: form.description.trim(),
            joiningFee,
            fullMarks,
            status: form.status,
          }
        );

        if (Object.keys(diff).length === 0) {
          toast("No changes to save");
          setModal({ open: false, editing: null });
          return;
        }

        await updateEvent(modal.editing._id, diff);
        toast.success(`Updated "${name}"`);
      } else {
        if (!form.ageGroup) {
          toast.error("Select an active age group");
          return;
        }
        if (!form.roomSlot) {
          toast.error("Select an available room time slot");
          return;
        }

        await createEvent({
          name,
          ...(form.description.trim() ? { description: form.description.trim() } : {}),
          ageGroup: form.ageGroup,
          roomSlot: form.roomSlot,
          joiningFee,
          fullMarks,
        });
        toast.success(`Event "${name}" scheduled & slot allocated`);
      }

      setModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err?.userMessage || "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev) => {
    if (
      !window.confirm(
        `Delete "${ev.name}"? This releases its room slot and only works if there are no registrations.`
      )
    ) {
      return;
    }
    try {
      await deleteEvent(ev._id);
      toast.success(`Deleted "${ev.name}"`);
    } catch (err) {
      toast.error(err?.userMessage || "Cannot delete event");
    }
  };

  /* ---------------- RESULTS & MARKS DRAWER ---------------- */
  const openResultsDrawer = async (ev) => {
    setResultsDrawer({ open: true, event: ev, data: null, loading: true });
    try {
      const resultData = await fetchEventResults(ev._id);
      const rows = resultData?.results || resultData?.rows || [];
      const draft = {};
      rows.forEach((row) => {
        const regId = row.registrationId || row._id;
        draft[regId] =
          row.marks !== null && row.marks !== undefined ? String(row.marks) : "";
      });
      setMarksDraft(draft);
      setResultsDrawer({ open: true, event: ev, data: resultData, loading: false });
    } catch (err) {
      toast.error(err?.userMessage || "Failed to load event results");
      setResultsDrawer((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleSaveMarks = async (regId, fullMarks) => {
    const raw = marksDraft[regId];
    if (raw === "" || raw === undefined) {
      toast.error("Enter a marks value first");
      return;
    }
    const numericMarks = Number(raw);
    if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > fullMarks) {
      toast.error(`Marks must be between 0 and ${fullMarks}`);
      return;
    }

    setSavingMarkId(regId);
    try {
      await assignRegistrationMarks(regId, numericMarks);
      toast.success("Marks updated");
      // Refresh leaderboard order from backend
      if (resultsDrawer.event) {
        const refreshed = await fetchEventResults(resultsDrawer.event._id);
        setResultsDrawer((prev) => ({ ...prev, data: refreshed }));
      }
    } catch (err) {
      toast.error(err?.userMessage || "Failed to save marks");
    } finally {
      setSavingMarkId(null);
    }
  };

  const resultRows =
    resultsDrawer.data?.results || resultsDrawer.data?.rows || [];
  const drawerFullMarks =
    resultsDrawer.data?.event?.fullMarks ?? resultsDrawer.event?.fullMarks ?? 100;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider mb-2">
            Step 3 · Competitions &amp; Leaderboard
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Events &amp; Results
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schedule events onto available room slots, manage fees &amp; full
            marks, and award participant scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadAll(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:bg-muted/50 text-sm font-medium cursor-pointer"
          >
            <RefreshCw size={15} className={eventsLoading ? "animate-spin" : ""} />
            Sync
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium shadow-xs hover:opacity-95 cursor-pointer"
          >
            <Plus size={16} />
            Create Event
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-card border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filters.ageGroup}
            onChange={(e) =>
              setFilters((p) => ({ ...p, ageGroup: e.target.value }))
            }
            aria-label="Filter by age group"
            className="px-3.5 py-2 rounded-xl border border-input bg-background text-xs font-medium cursor-pointer"
          >
            <option value="">All Age Groups</option>
            {ageGroups.map((g) => (
              <option key={g._id} value={g._id}>
                {g.name} ({g.minAge}–{g.maxAge}y)
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border">
            {["", ...EVENT_STATUSES].map((st) => (
              <button
                key={st || "ALL"}
                type="button"
                onClick={() => setFilters((p) => ({ ...p, status: st }))}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono-meta transition-all cursor-pointer ${
                  filters.status === st
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {st || "ALL"}
              </button>
            ))}
          </div>
        </div>

        <span className="font-mono-meta text-xs text-muted-foreground">
          {events.length} event{events.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Events List */}
      {eventsLoading && events.length === 0 ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 size={18} className="animate-spin text-primary" />
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border p-12 text-center space-y-3">
          <CalendarCheck2 size={28} className="mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No events match the current filters.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
          >
            <Plus size={14} /> Schedule Event
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {events.map((ev) => {
            const slot = typeof ev.roomSlot === "object" ? ev.roomSlot : null;
            const room = slot && typeof slot.room === "object" ? slot.room : null;
            const group =
              typeof ev.ageGroup === "object"
                ? ev.ageGroup
                : ageGroups.find((g) => g._id === ev.ageGroup);
            const isLocked =
              ev.status === "COMPLETED" || ev.status === "CANCELLED";

            return (
              <motion.div
                key={ev._id}
                layout
                className="rounded-2xl bg-card border border-border p-5 shadow-surface flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-foreground truncate">
                        {ev.name}
                      </h2>
                      {ev.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {ev.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-mono-meta shrink-0 ${
                        EVENT_STATUS_STYLES[ev.status] || ""
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>

                  {/* Metadata Chips */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="rounded-xl bg-muted/40 border border-border/70 px-3 py-2 flex items-center gap-2 min-w-0">
                      <UsersRound size={14} className="text-primary shrink-0" />
                      <span className="truncate">
                        {group
                          ? `${group.name} (${group.minAge}–${group.maxAge}y)`
                          : "Age Group"}
                      </span>
                    </div>

                    <div className="rounded-xl bg-muted/40 border border-border/70 px-3 py-2 flex items-center gap-2 min-w-0">
                      <DoorOpen size={14} className="text-primary shrink-0" />
                      <span className="truncate">
                        {room?.name || "Allocated Room"}
                      </span>
                    </div>

                    <div className="rounded-xl bg-muted/40 border border-border/70 px-3 py-2 flex items-center gap-2 col-span-2 min-w-0">
                      <Clock size={14} className="text-primary shrink-0" />
                      <span className="font-mono-meta truncate">
                        {slot?.date ? formatDatePretty(slot.date) : "Date"}
                        {slot
                          ? ` · ${formatSlotRange(slot.startMinute, slot.endMinute)}`
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Metrics & Actions */}
                <div className="pt-3 border-t border-border/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs font-mono-meta">
                    <span className="inline-flex items-center gap-1 text-foreground">
                      <IndianRupee size={13} className="text-primary" />
                      {ev.joiningFee}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Trophy size={13} className="text-primary" />
                      {ev.fullMarks} marks
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openResultsDrawer(ev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Award size={14} />
                      Results &amp; Marks
                    </button>

                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => openEditModal(ev)}
                      title={
                        isLocked
                          ? "Completed/cancelled events cannot be edited"
                          : "Edit event"
                      }
                      className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(ev)}
                      title="Delete event (if no registrations)"
                      className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ---------------- CREATE / EDIT EVENT MODAL ---------------- */}
      <AnimatePresence>
        {modal.open && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModal({ open: false, editing: null })}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl bg-card border border-border shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20 sticky top-0 z-10 backdrop-blur-md">
                <h3 className="font-display text-base font-semibold">
                  {modal.editing ? "Edit Event" : "Create & Schedule Event"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModal({ open: false, editing: null })}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Event Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 100m Sprint, Coding Quiz"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm resize-none"
                  />
                </div>

                {/* Slot & Age Group Allocation (Create Only) */}
                {!modal.editing ? (
                  <>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        Active Age Group *
                      </label>
                      <select
                        required
                        value={form.ageGroup}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, ageGroup: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm"
                      >
                        <option value="">Select age group</option>
                        {activeAgeGroups.map((g) => (
                          <option key={g._id} value={g._id}>
                            {g.name} ({g.minAge}–{g.maxAge} yrs)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-xl bg-muted/30 border border-border p-4 space-y-3">
                      <p className="font-mono-meta text-[11px] uppercase tracking-wider text-muted-foreground">
                        Room Slot Allocation
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Active Room
                          </label>
                          <select
                            required
                            value={form.roomId}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, roomId: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-xs"
                          >
                            <option value="">Select room</option>
                            {activeRooms.map((r) => (
                              <option key={r._id} value={r._id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Slot Date
                          </label>
                          <input
                            type="date"
                            required
                            value={form.slotDate}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, slotDate: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-xs font-mono-meta"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Available Time Slot *
                        </label>
                        {loadingSlots ? (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                            <Loader2 size={14} className="animate-spin text-primary" />
                            Checking available slots...
                          </div>
                        ) : availableSlots.length === 0 ? (
                          <p className="text-xs text-warning-text flex items-center gap-1.5 py-1.5">
                            <AlertCircle size={13} />
                            No AVAILABLE slots for this room on {formatDatePretty(form.slotDate)}.
                          </p>
                        ) : (
                          <select
                            required
                            value={form.roomSlot}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, roomSlot: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-xs font-mono-meta"
                          >
                            {availableSlots.map((sl) => (
                              <option key={sl._id} value={sl._id}>
                                {formatSlotRange(sl.startMinute, sl.endMinute)}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Event Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, status: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    >
                      {EVENT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Note: Once marked COMPLETED or CANCELLED, an event can no
                      longer be edited.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Joining Fee (₹) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      required
                      value={form.joiningFee}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, joiningFee: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Full Marks *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="any"
                      required
                      value={form.fullMarks}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, fullMarks: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setModal({ open: false, editing: null })}
                    className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || (!modal.editing && !form.roomSlot)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} />
                    )}
                    {modal.editing ? "Save Changes" : "Create Event"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- RESULTS & MARKS DRAWER ---------------- */}
      <AnimatePresence>
        {resultsDrawer.open && (
          <div className="fixed inset-0 z-[120] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() =>
                setResultsDrawer({ open: false, event: null, data: null, loading: false })
              }
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="relative w-full max-w-2xl h-full bg-card border-l border-border shadow-2xl flex flex-col"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {resultsDrawer.event?.name} — Results &amp; Marks
                  </h3>
                  <p className="font-mono-meta text-xs text-muted-foreground">
                    Full Marks: {drawerFullMarks} · Sorted highest score first
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setResultsDrawer({
                      open: false,
                      event: null,
                      data: null,
                      loading: false,
                    })
                  }
                  className="p-2 rounded-xl hover:bg-muted text-muted-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Stats Banner */}
              {resultsDrawer.data && (
                <div className="grid grid-cols-3 gap-3 px-6 py-4 border-b border-border bg-muted/10 shrink-0">
                  <div className="rounded-xl bg-background border border-border p-3">
                    <p className="text-[10px] font-mono-meta uppercase text-muted-foreground">
                      Participants
                    </p>
                    <p className="font-display text-lg font-semibold">
                      {resultsDrawer.data.participantCount ?? resultRows.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-background border border-border p-3">
                    <p className="text-[10px] font-mono-meta uppercase text-muted-foreground">
                      Marks Awarded
                    </p>
                    <p className="font-display text-lg font-semibold text-success">
                      {resultsDrawer.data.marksAwardedCount ??
                        resultsDrawer.data.awardedCount ??
                        resultRows.filter((r) => r.marks !== null && r.marks !== undefined).length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-background border border-border p-3">
                    <p className="text-[10px] font-mono-meta uppercase text-muted-foreground">
                      Pending
                    </p>
                    <p className="font-display text-lg font-semibold text-warning">
                      {resultsDrawer.data.marksPendingCount ??
                        resultsDrawer.data.pendingCount ??
                        resultRows.filter((r) => r.marks === null || r.marks === undefined).length}
                    </p>
                  </div>
                </div>
              )}

              {/* Results Table */}
              <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
                {resultsDrawer.loading ? (
                  <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 size={18} className="animate-spin text-primary" />
                    Loading leaderboard...
                  </div>
                ) : resultRows.length === 0 ? (
                  <div className="py-16 text-center text-sm text-muted-foreground">
                    No participants registered for this event yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {resultRows.map((row, idx) => {
                      const regId = row.registrationId || row._id;
                      const participant = row.participant || row;
                      const isSaving = savingMarkId === regId;

                      return (
                        <div
                          key={regId}
                          className="rounded-xl bg-background border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg font-mono-meta text-xs font-semibold flex items-center justify-center shrink-0 ${
                                idx === 0 && row.marks != null
                                  ? "bg-warning-bg text-warning-text border border-warning-border"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              #{idx + 1}
                            </span>

                            {participant?.photo?.url || participant?.photoUrl ? (
                              <img
                                src={participant?.photo?.url || participant?.photoUrl}
                                alt={participant?.name}
                                className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
                                {(participant?.name || "P").charAt(0).toUpperCase()}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {participant?.name || "Participant"}
                              </p>
                              <p className="font-mono-meta text-[11px] text-muted-foreground truncate">
                                Roll: {participant?.rollNumber || "--"} ·{" "}
                                {participant?.school || "--"}
                              </p>
                            </div>
                          </div>

                          {/* Inline Marks Input */}
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="relative">
                              <input
                                type="number"
                                min={0}
                                max={drawerFullMarks}
                                step="any"
                                placeholder="Marks"
                                value={marksDraft[regId] ?? ""}
                                onChange={(e) =>
                                  setMarksDraft((prev) => ({
                                    ...prev,
                                    [regId]: e.target.value,
                                  }))
                                }
                                className="w-24 px-3 py-1.5 rounded-xl border border-input bg-card text-sm font-mono-meta text-right"
                              />
                            </div>
                            <span className="font-mono-meta text-xs text-muted-foreground">
                              / {drawerFullMarks}
                            </span>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleSaveMarks(regId, drawerFullMarks)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-medium disabled:opacity-50 cursor-pointer"
                            >
                              {isSaving ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Save size={13} />
                              )}
                              Save
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EventPage;