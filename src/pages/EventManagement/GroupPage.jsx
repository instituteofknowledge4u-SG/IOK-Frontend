import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UsersRound,
  Plus,
  Pencil,
  Trash2,
  Power,
  X,
  Check,
  Loader2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import useEventManagementStore from "../../stores/useEventManagementStore";
import { useOnReconnect } from "../../hooks/useOnReconnect";
import { buildDiffPayload } from "../../util/eventTimeUtils";

export const GroupPage = () => {
  const ageGroups = useEventManagementStore((s) => s.ageGroups);
  const loading = useEventManagementStore((s) => s.ageGroupsLoading);
  const fetchAgeGroups = useEventManagementStore((s) => s.fetchAgeGroups);
  const createAgeGroup = useEventManagementStore((s) => s.createAgeGroup);
  const updateAgeGroup = useEventManagementStore((s) => s.updateAgeGroup);
  const deleteAgeGroup = useEventManagementStore((s) => s.deleteAgeGroup);

  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({
    name: "",
    minAge: "",
    maxAge: "",
    description: "",
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    (force = false) => fetchAgeGroups({ force }),
    [fetchAgeGroups]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  useOnReconnect(() => load(true));

  const openCreate = () => {
    setForm({ name: "", minAge: "", maxAge: "", description: "", isActive: true });
    setModal({ open: true, editing: null });
  };

  const openEdit = (group) => {
    setForm({
      name: group.name || "",
      minAge: String(group.minAge ?? ""),
      maxAge: String(group.maxAge ?? ""),
      description: group.description || "",
      isActive: group.isActive !== false,
    });
    setModal({ open: true, editing: group });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const minAge = parseInt(form.minAge, 10);
    const maxAge = parseInt(form.maxAge, 10);

    if (!form.name.trim()) {
      toast.error("Group name is required");
      return;
    }
    if (Number.isNaN(minAge) || Number.isNaN(maxAge)) {
      toast.error("Enter valid integer ages (0–120)");
      return;
    }
    if (minAge < 0 || maxAge > 120 || minAge > maxAge) {
      toast.error("Age range must be between 0 and 120 with Min <= Max");
      return;
    }

    setSaving(true);
    try {
      if (modal.editing) {
        const diff = buildDiffPayload(
          {
            name: modal.editing.name,
            minAge: modal.editing.minAge,
            maxAge: modal.editing.maxAge,
            description: modal.editing.description || "",
            isActive: modal.editing.isActive !== false,
          },
          {
            name: form.name.trim(),
            minAge,
            maxAge,
            description: form.description.trim(),
            isActive: form.isActive,
          }
        );

        if (Object.keys(diff).length === 0) {
          toast("No changes to save");
          setModal({ open: false, editing: null });
          return;
        }
        await updateAgeGroup(modal.editing._id, diff);
        toast.success(`Updated "${form.name.trim()}"`);
      } else {
        await createAgeGroup({
          name: form.name.trim(),
          minAge,
          maxAge,
          ...(form.description.trim()
            ? { description: form.description.trim() }
            : {}),
        });
        toast.success(`Created age group "${form.name.trim()}"`);
      }
      setModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err?.userMessage || "Failed to save age group");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (group) => {
    try {
      const next = group.isActive === false;
      await updateAgeGroup(group._id, { isActive: next });
      toast.success(`${group.name} is now ${next ? "Active" : "Inactive"}`);
    } catch (err) {
      toast.error(err?.userMessage || "Failed to toggle status");
    }
  };

  const handleDelete = async (group) => {
    if (!window.confirm(`Delete age group "${group.name}"?`)) return;
    try {
      await deleteAgeGroup(group._id);
      toast.success(`Deleted "${group.name}"`);
    } catch (err) {
      toast.error(err?.userMessage || "Cannot delete age group in use");
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider mb-2">
            Step 2 · Eligibility Brackets
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Age Groups
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inclusive, non-overlapping age ranges used to match participants
            with eligible events automatically.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => load(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:bg-muted/50 text-sm font-medium cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Sync
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium shadow-xs hover:opacity-95 cursor-pointer"
          >
            <Plus size={16} />
            New Age Group
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {loading && ageGroups.length === 0 ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 size={18} className="animate-spin text-primary" />
          Loading age groups...
        </div>
      ) : ageGroups.length === 0 ? (
        <div className="rounded-2xl bg-card border border-border p-12 text-center space-y-3">
          <UsersRound size={28} className="mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No age groups defined yet (e.g., Juniors 8–12, Seniors 13–17).
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
          >
            <Plus size={14} /> Add Age Group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ageGroups.map((group) => {
            const isActive = group.isActive !== false;
            return (
              <motion.div
                key={group._id}
                layout
                className={`rounded-2xl bg-card border border-border p-5 shadow-surface flex flex-col justify-between gap-4 transition-opacity ${
                  isActive ? "" : "opacity-65"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-foreground">
                        {group.name}
                      </h2>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono-meta ${
                          isActive ? "status-success" : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </div>

                    <div className="px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary font-mono-meta text-sm font-semibold">
                      {group.minAge} – {group.maxAge} yrs
                    </div>
                  </div>

                  {group.description && (
                    <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                      {group.description}
                    </p>
                  )}

                  {/* Age Span Visual Bar */}
                  <div className="mt-4">
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden relative">
                      <div
                        style={{
                          left: `${Math.min(100, (group.minAge / 60) * 100)}%`,
                          width: `${Math.max(
                            8,
                            Math.min(100, ((group.maxAge - group.minAge + 1) / 60) * 100)
                          )}%`,
                        }}
                        className="absolute top-0 bottom-0 bg-primary rounded-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/80 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(group)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    <Power size={13} />
                    {isActive ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(group)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(group)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal */}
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
              className="relative w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20">
                <h3 className="font-display text-base font-semibold">
                  {modal.editing ? "Edit Age Group" : "Create Age Group"}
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
                    Group Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Juniors, Sub-Juniors, Open"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Min Age (0–120) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      required
                      value={form.minAge}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, minAge: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      Max Age (0–120) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      required
                      value={form.maxAge}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, maxAge: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm font-mono-meta"
                    />
                  </div>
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
                {modal.editing && (
                  <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, isActive: e.target.checked }))
                      }
                      className="rounded accent-primary"
                    />
                    <span>Active (available for new events &amp; registrations)</span>
                  </label>
                )}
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
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} />
                    )}
                    {modal.editing ? "Save Changes" : "Create Group"}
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

export default GroupPage;