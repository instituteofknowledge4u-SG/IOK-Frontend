import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Pencil,
  DoorOpen,
  X,
  Check,
  Loader2,
  Sparkles,
  Lock,
  Power,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import useEventManagementStore from "../../stores/useEventManagementStore";
import { useOnReconnect } from "../../hooks/useOnReconnect";
import {
  toISODate,
  formatDatePretty,
  getDayName,
  time24ToMinutes,
  formatSlotRange,
  formatDurationMinutes,
  buildDiffPayload,
  SLOT_STATUS_STYLES,
} from "../../util/eventTimeUtils";

const QUICK_PRESETS = [
  { label: "9:30 – 10:30", start: "09:30", end: "10:30" },
  { label: "10:00 – 12:00", start: "10:00", end: "12:00" },
  { label: "12:00 – 2:00", start: "12:00", end: "14:00" },
  { label: "3:00 – 5:00", start: "15:00", end: "17:00" },
  { label: "5:00 – 7:00", start: "17:00", end: "19:00" },
];

export const RoomPage = () => {
  const rooms = useEventManagementStore((s) => s.rooms);
  const roomsLoading = useEventManagementStore((s) => s.roomsLoading);
  const slotsByRoomDate = useEventManagementStore((s) => s.slotsByRoomDate);
  const slotsLoading = useEventManagementStore((s) => s.slotsLoading);

  const fetchRooms = useEventManagementStore((s) => s.fetchRooms);
  const fetchSlotsForDate = useEventManagementStore((s) => s.fetchSlotsForDate);
  const createRoom = useEventManagementStore((s) => s.createRoom);
  const updateRoom = useEventManagementStore((s) => s.updateRoom);
  const deleteRoom = useEventManagementStore((s) => s.deleteRoom);
  const createRoomSlot = useEventManagementStore((s) => s.createRoomSlot);
  const deleteRoomSlot = useEventManagementStore((s) => s.deleteRoomSlot);

  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Room Create/Edit Modal
  const [roomModal, setRoomModal] = useState({ open: false, editing: null });
  const [roomForm, setRoomForm] = useState({ name: "", description: "", isActive: true });
  const [roomSaving, setRoomSaving] = useState(false);

  // Add Slot Modal
  const [slotModal, setSlotModal] = useState({ open: false, room: null });
  const [slotForm, setSlotForm] = useState({ start: "10:00", end: "12:00" });
  const [slotSaving, setSlotSaving] = useState(false);

  const loadRoomsAndSlots = useCallback(
    async (force = false) => {
      const list = await fetchRooms({ force });
      if (list?.length) {
        await fetchSlotsForDate(selectedDate, list, { force });
      }
    },
    [fetchRooms, fetchSlotsForDate, selectedDate]
  );

  useEffect(() => {
    loadRoomsAndSlots(false);
  }, [loadRoomsAndSlots]);

  useOnReconnect(() => loadRoomsAndSlots(true));

  // Derive filtered slots per room for selectedDate
  const roomSlotRows = useMemo(() => {
    return rooms.map((room) => {
      const rawSlots = slotsByRoomDate[`${room._id}::${selectedDate}`] || [];
      const filtered =
        statusFilter === "ALL"
          ? rawSlots
          : rawSlots.filter((s) => s.status === statusFilter);
      return { room, slots: filtered, totalCount: rawSlots.length };
    });
  }, [rooms, slotsByRoomDate, selectedDate, statusFilter]);

  const maxColumns = useMemo(() => {
    const maxLen = roomSlotRows.reduce((m, r) => Math.max(m, r.slots.length), 0);
    return Math.max(3, maxLen);
  }, [roomSlotRows]);

  const stats = useMemo(() => {
    let available = 0;
    let allocated = 0;
    rooms.forEach((r) => {
      (slotsByRoomDate[`${r._id}::${selectedDate}`] || []).forEach((s) => {
        if (s.status === "ALLOCATED") allocated += 1;
        else available += 1;
      });
    });
    return {
      totalRooms: rooms.length,
      available,
      allocated,
    };
  }, [rooms, slotsByRoomDate, selectedDate]);

  /* ---------------- ROOM HANDLERS ---------------- */
  const openCreateRoom = () => {
    setRoomForm({ name: "", description: "", isActive: true });
    setRoomModal({ open: true, editing: null });
  };

  const openEditRoom = (room) => {
    setRoomForm({
      name: room.name || "",
      description: room.description || "",
      isActive: room.isActive !== false,
    });
    setRoomModal({ open: true, editing: room });
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = roomForm.name.trim();
    if (!trimmedName) {
      toast.error("Room name is required");
      return;
    }

    setRoomSaving(true);
    try {
      if (roomModal.editing) {
        const diff = buildDiffPayload(
          {
            name: roomModal.editing.name,
            description: roomModal.editing.description || "",
            isActive: roomModal.editing.isActive !== false,
          },
          {
            name: trimmedName,
            description: roomForm.description.trim(),
            isActive: roomForm.isActive,
          }
        );

        if (Object.keys(diff).length === 0) {
          toast("No changes to save");
          setRoomModal({ open: false, editing: null });
          return;
        }

        await updateRoom(roomModal.editing._id, diff);
        toast.success(`Updated ${trimmedName}`);
      } else {
        const created = await createRoom({
          name: trimmedName,
          ...(roomForm.description.trim()
            ? { description: roomForm.description.trim() }
            : {}),
        });
        await fetchSlotsForDate(selectedDate, [created], { force: true });
        toast.success(`Room "${trimmedName}" created`);
      }
      setRoomModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err?.userMessage || "Failed to save room");
    } finally {
      setRoomSaving(false);
    }
  };

  const handleToggleRoomActive = async (room) => {
    try {
      const nextActive = room.isActive === false;
      await updateRoom(room._id, { isActive: nextActive });
      toast.success(`${room.name} marked ${nextActive ? "Active" : "Inactive"}`);
    } catch (err) {
      toast.error(err?.userMessage || "Could not update room status");
    }
  };

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Delete room "${room.name}"? Only rooms with no time slots can be deleted.`)) {
      return;
    }
    try {
      await deleteRoom(room._id);
      toast.success(`Deleted ${room.name}`);
    } catch (err) {
      toast.error(err?.userMessage || "Cannot delete room");
    }
  };

  /* ---------------- SLOT HANDLERS ---------------- */
  const openAddSlot = (room) => {
    if (room.isActive === false) {
      toast.error("Activate this room before adding new time slots.");
      return;
    }
    setSlotForm({ start: "10:00", end: "12:00" });
    setSlotModal({ open: true, room });
  };

  const handleSlotSubmit = async (e) => {
    e.preventDefault();
    const startMinute = time24ToMinutes(slotForm.start);
    const endMinute = time24ToMinutes(slotForm.end, {
      isEnd: true,
      startMinute: startMinute ?? 0,
    });

    if (startMinute === null || endMinute === null) {
      toast.error("Select both start and end times.");
      return;
    }
    if (endMinute <= startMinute || endMinute > 1440) {
      toast.error("End time must be after start time (same date, up to midnight).");
      return;
    }

    setSlotSaving(true);
    try {
      await createRoomSlot(slotModal.room._id, {
        date: selectedDate,
        startMinute,
        endMinute,
      });
      toast.success(
        `Added ${formatSlotRange(startMinute, endMinute)} to ${slotModal.room.name}`
      );
      setSlotModal({ open: false, room: null });
    } catch (err) {
      toast.error(err?.userMessage || "Could not create time slot");
    } finally {
      setSlotSaving(false);
    }
  };

  const handleDeleteSlot = async (slot, room) => {
    if (slot.status === "ALLOCATED") {
      toast.error("Allocated slots cannot be deleted while assigned to an event.");
      return;
    }
    try {
      await deleteRoomSlot(slot._id, room._id, selectedDate);
      toast.success("Time slot removed");
    } catch (err) {
      toast.error(err?.userMessage || "Failed to delete slot");
    }
  };

  const previewStartMin = time24ToMinutes(slotForm.start);
  const previewEndMin = time24ToMinutes(slotForm.end, {
    isEnd: true,
    startMinute: previewStartMin ?? 0,
  });

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider mb-2">
            Step 1 · Rooms &amp; Date-Wise Slots
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Room &amp; Time Slot Matrix
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Select a date to view, add, or remove non-overlapping room slots
            stored in exact minute intervals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadRoomsAndSlots(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:bg-muted/50 text-sm font-medium text-foreground transition-colors cursor-pointer"
          >
            <RefreshCw
              size={15}
              className={roomsLoading || slotsLoading ? "animate-spin" : ""}
            />
            Sync
          </button>
          <button
            type="button"
            onClick={openCreateRoom}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus size={16} />
            New Room
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total Rooms", value: stats.totalRooms, icon: DoorOpen },
          { label: "Available Slots", value: stats.available, icon: Clock },
          { label: "Allocated Slots", value: stats.allocated, icon: Lock },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-card border border-border p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
              <p className="font-display text-xl sm:text-2xl font-semibold text-foreground mt-0.5">
                {stat.value}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <stat.icon size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* Date Toolbar + Matrix Card */}
      <section className="rounded-2xl bg-card border border-border shadow-surface overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border bg-muted/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-primary shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                aria-label="Select schedule date"
                className="px-3 py-1.5 rounded-xl border border-input bg-card text-sm font-mono-meta text-foreground cursor-pointer"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-background border border-border text-xs">
              <span className="font-semibold text-primary">
                {getDayName(selectedDate)}
              </span>
              <span className="text-border">|</span>
              <span className="font-mono-meta text-muted-foreground">
                {formatDatePretty(selectedDate)}
              </span>
            </div>
          </div>

          {/* Slot Status Filter Pills */}
          <div className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border self-start">
            {["ALL", "AVAILABLE", "ALLOCATED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono-meta transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Matrix Grid */}
        {roomsLoading && rooms.length === 0 ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={18} className="animate-spin text-primary" />
            Loading rooms...
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              No rooms created yet. Add your first room to start building time
              slots.
            </p>
            <button
              type="button"
              onClick={openCreateRoom}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
            >
              <Plus size={14} /> Create First Room
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full border-collapse text-left min-w-[720px]">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="sticky left-0 z-10 bg-card/95 backdrop-blur-sm w-56 px-4 py-3.5 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground border-r border-border">
                    Room
                  </th>
                  {Array.from({ length: maxColumns }).map((_, idx) => (
                    <th
                      key={idx}
                      className="px-3.5 py-3.5 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground border-r border-border/60 min-w-[185px]"
                    >
                      Slot {idx + 1}
                    </th>
                  ))}
                  <th className="w-36 px-3.5 py-3.5 text-[11px] font-mono-meta uppercase tracking-wider text-primary text-center">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/80">
                {roomSlotRows.map(({ room, slots }) => {
                  const isActive = room.isActive !== false;
                  return (
                    <tr
                      key={room._id}
                      className={`group/row transition-colors ${
                        isActive ? "hover:bg-muted/15" : "opacity-65 bg-muted/10"
                      }`}
                    >
                      {/* Sticky Room Cell */}
                      <td className="sticky left-0 z-10 bg-card group-hover/row:bg-muted/30 px-4 py-3 border-r border-border align-middle">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  isActive ? "bg-success" : "bg-muted-foreground"
                                }`}
                              />
                              <p className="text-sm font-medium text-foreground truncate">
                                {room.name}
                              </p>
                            </div>
                            {room.description && (
                              <p className="text-[11px] text-muted-foreground truncate mt-0.5 pl-4">
                                {room.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditRoom(room)}
                              title="Edit room"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleRoomActive(room)}
                              title={isActive ? "Deactivate room" : "Activate room"}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                            >
                              <Power size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRoom(room)}
                              title="Delete room"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Slot Cells */}
                      {Array.from({ length: maxColumns }).map((_, colIdx) => {
                        const slot = slots[colIdx];
                        if (slot) {
                          const isAllocated = slot.status === "ALLOCATED";
                          return (
                            <td
                              key={slot._id}
                              className="px-3 py-2.5 border-r border-border/60 align-middle"
                            >
                              <div
                                className={`group/slot rounded-xl border px-3 py-2 flex items-center justify-between gap-2 transition-all ${
                                  isAllocated
                                    ? "bg-warning-bg/60 border-warning-border"
                                    : "bg-primary/[0.06] border-primary/25 hover:border-primary/50"
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="font-mono-meta text-xs font-semibold text-foreground truncate">
                                    {formatSlotRange(
                                      slot.startMinute,
                                      slot.endMinute
                                    )}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <span
                                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono-meta ${
                                        SLOT_STATUS_STYLES[slot.status] || ""
                                      }`}
                                    >
                                      {slot.status}
                                    </span>
                                    <span className="text-[10px] font-mono-meta text-muted-foreground">
                                      {formatDurationMinutes(
                                        slot.startMinute,
                                        slot.endMinute
                                      )}
                                    </span>
                                  </div>
                                </div>

                                {!isAllocated ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSlot(slot, room)}
                                    aria-label="Delete slot"
                                    title="Delete available slot"
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer shrink-0"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                ) : (
                                  <Lock
                                    size={13}
                                    className="text-warning-text shrink-0"
                                    title="Allocated to an event"
                                  />
                                )}
                              </div>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={`empty-${room._id}-${colIdx}`}
                            className="px-3 py-2.5 border-r border-border/60 align-middle"
                          >
                            <button
                              type="button"
                              disabled={!isActive}
                              onClick={() => openAddSlot(room)}
                              className="w-full h-[54px] rounded-xl border border-dashed border-border/80 hover:border-primary/50 hover:bg-primary/[0.04] text-muted-foreground/60 hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
                            >
                              <Plus size={13} />
                              <span>Add time</span>
                            </button>
                          </td>
                        );
                      })}

                      {/* Right Add Slot Button */}
                      <td className="px-3 py-2.5 text-center align-middle">
                        <button
                          type="button"
                          disabled={!isActive}
                          onClick={() => openAddSlot(room)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-muted/60 hover:bg-primary hover:text-primary-foreground disabled:opacity-40 text-xs font-medium text-foreground transition-all cursor-pointer w-full"
                        >
                          <Plus size={14} />
                          Add Slot
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- ROOM CREATE/EDIT MODAL ---------------- */}
      <AnimatePresence>
        {roomModal.open && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRoomModal({ open: false, editing: null })}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20">
                <h3 className="font-display text-base font-semibold">
                  {roomModal.editing ? "Edit Room" : "Create New Room"}
                </h3>
                <button
                  type="button"
                  onClick={() => setRoomModal({ open: false, editing: null })}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>
              <form onSubmit={handleRoomSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Room Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Main Hall, Lab 101"
                    value={roomForm.name}
                    onChange={(e) =>
                      setRoomForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Seating capacity, equipment, floor..."
                    value={roomForm.description}
                    onChange={(e) =>
                      setRoomForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm resize-none"
                  />
                </div>
                {roomModal.editing && (
                  <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={roomForm.isActive}
                      onChange={(e) =>
                        setRoomForm((p) => ({ ...p, isActive: e.target.checked }))
                      }
                      className="rounded accent-primary"
                    />
                    <span>Room is Active (accepts new slots)</span>
                  </label>
                )}
                <div className="pt-2 flex justify-end gap-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setRoomModal({ open: false, editing: null })}
                    className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={roomSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {roomSaving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} />
                    )}
                    {roomModal.editing ? "Save Changes" : "Create Room"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- ADD TIME SLOT MODAL ---------------- */}
      <AnimatePresence>
        {slotModal.open && slotModal.room && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSlotModal({ open: false, room: null })}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20">
                <div>
                  <h3 className="font-display text-base font-semibold">
                    Add Time Slot
                  </h3>
                  <p className="font-mono-meta text-[11px] text-muted-foreground">
                    {slotModal.room.name} · {formatDatePretty(selectedDate)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSlotModal({ open: false, room: null })}
                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleSlotSubmit} className="p-6 space-y-5">
                <div className="rounded-xl bg-primary/[0.06] border border-primary/20 p-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono-meta text-[10px] uppercase tracking-widest text-primary">
                      Slot Preview
                    </span>
                    <p className="font-display text-lg font-semibold text-foreground mt-0.5">
                      {previewStartMin !== null && previewEndMin !== null
                        ? formatSlotRange(previewStartMin, previewEndMin)
                        : "--"}
                    </p>
                    <p className="font-mono-meta text-[11px] text-muted-foreground">
                      API Minutes: {previewStartMin ?? "--"} → {previewEndMin ?? "--"}
                    </p>
                  </div>
                  {previewStartMin !== null &&
                    previewEndMin !== null &&
                    previewEndMin > previewStartMin && (
                      <span className="px-3 py-1 rounded-full bg-card border border-border font-mono-meta text-xs">
                        {formatDurationMinutes(previewStartMin, previewEndMin)}
                      </span>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Start Time
                    </label>
                    <input
                      type="time"
                      required
                      value={slotForm.start}
                      onChange={(e) =>
                        setSlotForm((p) => ({ ...p, start: e.target.value }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      End Time
                    </label>
                    <input
                      type="time"
                      required
                      value={slotForm.end}
                      onChange={(e) =>
                        setSlotForm((p) => ({ ...p, end: e.target.value }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground">
                    <Sparkles size={12} className="text-primary" />
                    Quick Presets
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setSlotForm({ start: preset.start, end: preset.end })
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-meta transition-colors cursor-pointer ${
                          slotForm.start === preset.start &&
                          slotForm.end === preset.end
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-muted/50 border-border hover:border-primary/40"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setSlotModal({ open: false, room: null })}
                    className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={slotSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {slotSaving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} />
                    )}
                    Save Slot
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoomPage;