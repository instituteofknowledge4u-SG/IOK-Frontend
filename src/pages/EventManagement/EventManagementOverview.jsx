import React, { useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  DoorOpen,
  UsersRound,
  CalendarCheck2,
  UserCheck,
  Activity,
  ArrowUpRight,
  RefreshCw,
  IndianRupee,
  Trophy,
} from "lucide-react";
import useEventManagementStore from "../../stores/useEventManagementStore";
import { useOnReconnect } from "../../hooks/useOnReconnect";
import {
  EVENT_STATUS_STYLES,
  formatDatePretty,
  formatSlotRange,
} from "../../util/eventTimeUtils";

import { IS_EVENT_MOCK_MODE } from "../../api/eventApi";
import { resetEventMockData } from "../../api/eventMockAdapter";

export const EventManagementOverview = () => {
  const health = useEventManagementStore((s) => s.health);
  const rooms = useEventManagementStore((s) => s.rooms);
  const ageGroups = useEventManagementStore((s) => s.ageGroups);
  const events = useEventManagementStore((s) => s.events);
  const participants = useEventManagementStore((s) => s.participants);

  const checkHealth = useEventManagementStore((s) => s.checkHealth);
  const fetchRooms = useEventManagementStore((s) => s.fetchRooms);
  const fetchAgeGroups = useEventManagementStore((s) => s.fetchAgeGroups);
  const fetchEvents = useEventManagementStore((s) => s.fetchEvents);
  const fetchParticipants = useEventManagementStore((s) => s.fetchParticipants);

  const loadAll = useCallback(
    async (force = false) => {
      await Promise.allSettled([
        checkHealth(),
        fetchRooms({ force, silent: true }),
        fetchAgeGroups({ force, silent: true }),
        fetchEvents({}, { force, silent: true }),
        fetchParticipants({}, { silent: true }),
      ]);
    },
    [checkHealth, fetchRooms, fetchAgeGroups, fetchEvents, fetchParticipants],
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  useOnReconnect(() => loadAll(true));

  const scheduledEvents = events.filter((e) => e.status === "SCHEDULED");
  const activeGroups = ageGroups.filter((g) => g.isActive !== false);
  const activeRooms = rooms.filter((r) => r.isActive !== false);

  const workflowCards = [
    {
      step: "Step 01",
      title: "Rooms & Time Slots",
      desc: "Create venues and date-wise non-overlapping time slots.",
      stat: `${activeRooms.length} active / ${rooms.length} total`,
      to: "/eventmanagement/room",
      icon: DoorOpen,
    },
    {
      step: "Step 02",
      title: "Age Groups",
      desc: "Define inclusive, non-overlapping age brackets for eligibility.",
      stat: `${activeGroups.length} active / ${ageGroups.length} total`,
      to: "/eventmanagement/group",
      icon: UsersRound,
    },
    {
      step: "Step 03",
      title: "Events & Results",
      desc: "Allocate slots, manage fees/marks, and publish event leaderboards.",
      stat: `${scheduledEvents.length} scheduled / ${events.length} total`,
      to: "/eventmanagement/event",
      icon: CalendarCheck2,
    },
    {
      step: "Step 04",
      title: "Participants",
      desc: "Enroll students with photos and register them for conflict-free events.",
      stat: `${participants.length} registered profiles`,
      to: "/eventmanagement/participants",
      icon: UserCheck,
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider">
              Event Control Center
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-meta ${
                health.ok === true
                  ? "status-success"
                  : health.ok === false
                    ? "status-destructive"
                    : "bg-muted text-muted-foreground border border-border"
              }`}
            >
              <Activity size={12} />
              {health.ok === true
                ? "API Online"
                : health.ok === false
                  ? "API Offline"
                  : "Checking API..."}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Event Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure rooms, time slots, age groups, events, participant
            registrations, and competition marks from one workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadAll(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-primary/40 text-sm font-medium text-foreground transition-colors cursor-pointer self-start"
        >
          <RefreshCw size={15} />
          Refresh Data
        </button>
      </div>
      
      {/* ForMock data  */}

      {IS_EVENT_MOCK_MODE && (
        <div className="rounded-2xl status-info px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span>
            <strong>Demo Mode Active:</strong> Changes are stored locally in
            your browser. Set{" "}
            <code className="font-mono-meta">VITE_EVENT_USE_MOCK=false</code> in{" "}
            <code className="font-mono-meta">.env</code> to connect to the live
            API.
          </span>
          <button
            type="button"
            onClick={() => {
              resetEventMockData();
              useEventManagementStore.setState({ slotsByRoomDate: {} });
              loadAll(true);
              toast.success("Demo data reset to defaults");
            }}
            className="px-3 py-1.5 rounded-xl bg-background/90 text-foreground border border-border hover:bg-background font-medium shrink-0 cursor-pointer"
          >
            Reset Demo Data
          </button>
        </div>
      )}

      {/* 4-Step Workflow Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {workflowCards.map((card, idx) => (
          <motion.div
            key={card.to}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Link
              to={card.to}
              className="group block h-full rounded-2xl bg-card border border-border hover:border-primary/40 p-5 shadow-surface transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                  <card.icon size={19} />
                </div>
                <span className="font-mono-meta text-[10px] uppercase tracking-widest text-muted-foreground">
                  {card.step}
                </span>
              </div>
              <h2 className="font-display text-base font-semibold text-foreground flex items-center justify-between gap-2 group-hover:text-primary transition-colors">
                <span>{card.title}</span>
                <ArrowUpRight
                  size={16}
                  className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </h2>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                {card.desc}
              </p>
              <div className="mt-4 pt-3 border-t border-border/70 font-mono-meta text-[11px] text-foreground/80">
                {card.stat}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Upcoming / Scheduled Events Snapshot */}
      <section className="rounded-2xl bg-card border border-border shadow-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-muted/20">
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">
              Scheduled Events
            </h3>
            <p className="text-xs text-muted-foreground">
              Active events currently open for participant registration
            </p>
          </div>
          <Link
            to="/eventmanagement/event"
            className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
          >
            Manage All
            <ArrowUpRight size={13} />
          </Link>
        </div>

        {scheduledEvents.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No scheduled events yet. Create rooms, slots, and age groups first,
            then publish your first event.
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {scheduledEvents.slice(0, 6).map((ev) => {
              const slot = typeof ev.roomSlot === "object" ? ev.roomSlot : null;
              const room =
                slot && typeof slot.room === "object" ? slot.room : null;
              const group =
                typeof ev.ageGroup === "object" ? ev.ageGroup : null;

              return (
                <div
                  key={ev._id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/20 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <p className="font-display text-sm font-semibold text-foreground truncate">
                        {ev.name}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono-meta ${
                          EVENT_STATUS_STYLES[ev.status] || ""
                        }`}
                      >
                        {ev.status}
                      </span>
                      {group?.name && (
                        <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px]">
                          {group.name} ({group.minAge}–{group.maxAge}y)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 font-mono-meta">
                      {room?.name ? `${room.name} · ` : ""}
                      {slot?.date ? formatDatePretty(slot.date) : "Date TBD"}
                      {slot
                        ? ` · ${formatSlotRange(slot.startMinute, slot.endMinute)}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono-meta shrink-0">
                    <span className="inline-flex items-center gap-1 text-foreground">
                      <IndianRupee size={12} className="text-primary" />
                      {ev.joiningFee}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Trophy size={12} className="text-primary" />
                      {ev.fullMarks} marks
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default EventManagementOverview;
