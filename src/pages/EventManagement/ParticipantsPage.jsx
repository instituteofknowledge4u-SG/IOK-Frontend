// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   UserCheck,
//   Plus,
//   Search,
//   Pencil,
//   Trash2,
//   X,
//   Check,
//   Loader2,
//   RefreshCw,
//   Upload,
//   CalendarPlus,
//   IndianRupee,
//   Clock,
//   AlertCircle,
//   XCircle,
//   School,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import useEventManagementStore from "../../stores/useEventManagementStore";
// import { useOnReconnect } from "../../hooks/useOnReconnect";
// import {
//   formatDatePretty,
//   formatSlotRange,
//   buildDiffPayload,
//   getId,
// } from "../../util/eventTimeUtils";

// const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
// const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

// const EMPTY_FORM = {
//   name: "",
//   fatherName: "",
//   address: "",
//   school: "",
//   className: "",
//   age: "",
//   rollNumber: "",
// };

// const getPhotoSrc = (participant) =>
//   participant?.photo?.url ||
//   (typeof participant?.photo === "string" ? participant.photo : "") ||
//   participant?.photoUrl ||
//   "";

// export const ParticipantsPage = () => {
//   const participants = useEventManagementStore((s) => s.participants);
//   const loading = useEventManagementStore((s) => s.participantsLoading);
//   const fetchParticipants = useEventManagementStore((s) => s.fetchParticipants);
//   const createParticipant = useEventManagementStore((s) => s.createParticipant);
//   const updateParticipant = useEventManagementStore((s) => s.updateParticipant);
//   const deleteParticipant = useEventManagementStore((s) => s.deleteParticipant);
//   const fetchAvailableEventsForParticipant = useEventManagementStore(
//     (s) => s.fetchAvailableEventsForParticipant
//   );
//   const fetchParticipantRegistrations = useEventManagementStore(
//     (s) => s.fetchParticipantRegistrations
//   );
//   const registerParticipantForEvents = useEventManagementStore(
//     (s) => s.registerParticipantForEvents
//   );
//   const cancelParticipantRegistration = useEventManagementStore(
//     (s) => s.cancelParticipantRegistration
//   );

//   // Filters (debounced search)
//   const [filters, setFilters] = useState({
//     search: "",
//     school: "",
//     age: "",
//     isActive: "",
//   });

//   // Create/Edit Modal
//   const [modal, setModal] = useState({ open: false, editing: null });
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [photoFile, setPhotoFile] = useState(null);
//   const [photoPreview, setPhotoPreview] = useState("");
//   const [saving, setSaving] = useState(false);

//   // Registrations & Eligible Events Drawer
//   const [regDrawer, setRegDrawer] = useState({
//     open: false,
//     participant: null,
//     ageGroup: null,
//     availableEvents: [],
//     registrations: [],
//     loading: false,
//   });
//   const [selectedEventIds, setSelectedEventIds] = useState([]);
//   const [registering, setRegistering] = useState(false);
//   const [cancellingId, setCancellingId] = useState(null);

//   const loadParticipants = useCallback(
//     () => fetchParticipants(filters),
//     [fetchParticipants, filters]
//   );

//   // Debounce text queries by 300ms so typing doesn't spam GET /participants
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       loadParticipants();
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [loadParticipants]);

//   useOnReconnect(loadParticipants);

//   // Cleanup local object URL preview
//   useEffect(() => {
//     return () => {
//       if (photoPreview.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
//     };
//   }, [photoPreview]);

//   /* ---------------- PARTICIPANT FORM HANDLERS ---------------- */
//   const openCreate = () => {
//     setForm(EMPTY_FORM);
//     setPhotoFile(null);
//     setPhotoPreview("");
//     setModal({ open: true, editing: null });
//   };

//   const openEdit = (p) => {
//     setForm({
//       name: p.name || "",
//       fatherName: p.fatherName || "",
//       address: p.address || "",
//       school: p.school || "",
//       className: p.className || "",
//       age: String(p.age ?? ""),
//       rollNumber: p.rollNumber || "",
//     });
//     setPhotoFile(null);
//     setPhotoPreview(getPhotoSrc(p));
//     setModal({ open: true, editing: p });
//   };

//   const handlePhotoChange = (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
//       toast.error("Only JPEG, PNG, or WEBP images are accepted.");
//       return;
//     }
//     if (file.size > MAX_IMAGE_BYTES) {
//       toast.error("Photo must be 5 MB or smaller.");
//       return;
//     }
//     if (photoPreview.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
//     setPhotoFile(file);
//     setPhotoPreview(URL.createObjectURL(file));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const ageNum = parseInt(form.age, 10);
//     if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
//       return toast.error("Age must be an integer between 0 and 120.");
//     }

//     const cleaned = {
//       name: form.name.trim(),
//       fatherName: form.fatherName.trim(),
//       address: form.address.trim(),
//       school: form.school.trim(),
//       className: form.className.trim(),
//       age: ageNum,
//       rollNumber: form.rollNumber.trim(),
//     };

//     setSaving(true);
//     try {
//       if (modal.editing) {
//         const diff = buildDiffPayload(
//           {
//             name: modal.editing.name,
//             fatherName: modal.editing.fatherName,
//             address: modal.editing.address,
//             school: modal.editing.school,
//             className: modal.editing.className,
//             age: modal.editing.age,
//             rollNumber: modal.editing.rollNumber,
//           },
//           cleaned
//         );

//         if (Object.keys(diff).length === 0 && !photoFile) {
//           toast("No changes to save");
//           setModal({ open: false, editing: null });
//           return;
//         }

//         let payload = diff;
//         if (photoFile) {
//           const fd = new FormData();
//           Object.entries(diff).forEach(([k, v]) => fd.append(k, String(v)));
//           fd.append("photo", photoFile);
//           payload = fd;
//         }

//         await updateParticipant(modal.editing._id, payload);
//         toast.success(`Updated ${cleaned.name}`);
//       } else {
//         let payload = cleaned;
//         if (photoFile) {
//           const fd = new FormData();
//           Object.entries(cleaned).forEach(([k, v]) => fd.append(k, String(v)));
//           fd.append("photo", photoFile);
//           payload = fd;
//         }

//         await createParticipant(payload);
//         toast.success(`Participant "${cleaned.name}" created`);
//       }

//       setModal({ open: false, editing: null });
//     } catch (err) {
//       toast.error(err?.userMessage || "Failed to save participant");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleDelete = async (p) => {
//     if (
//       !window.confirm(
//         `Delete participant "${p.name}"? Only participants without registrations can be deleted.`
//       )
//     ) {
//       return;
//     }
//     try {
//       await deleteParticipant(p._id);
//       toast.success(`Deleted ${p.name}`);
//     } catch (err) {
//       toast.error(err?.userMessage || "Cannot delete participant");
//     }
//   };

//   /* ---------------- REGISTRATION DRAWER HANDLERS ---------------- */
//   const refreshDrawerData = useCallback(
//     async (participant) => {
//       setRegDrawer((prev) => ({ ...prev, loading: true }));
//       try {
//         const [availRes, regsRes] = await Promise.all([
//           fetchAvailableEventsForParticipant(participant._id),
//           fetchParticipantRegistrations(participant._id),
//         ]);

//         setRegDrawer({
//           open: true,
//           participant,
//           ageGroup: availRes?.ageGroup ?? null,
//           availableEvents: availRes?.events || [],
//           registrations: regsRes || [],
//           loading: false,
//         });
//         setSelectedEventIds([]);
//       } catch (err) {
//         toast.error(err?.userMessage || "Failed to load registration info");
//         setRegDrawer((prev) => ({ ...prev, loading: false }));
//       }
//     },
//     [fetchAvailableEventsForParticipant, fetchParticipantRegistrations]
//   );

//   const openRegDrawer = (participant) => {
//     setRegDrawer({
//       open: true,
//       participant,
//       ageGroup: null,
//       availableEvents: [],
//       registrations: [],
//       loading: true,
//     });
//     refreshDrawerData(participant);
//   };

//   const registeredEventIdSet = useMemo(
//     () => new Set(regDrawer.registrations.map((r) => getId(r.event))),
//     [regDrawer.registrations]
//   );

//   const toggleSelectEvent = (eventId) => {
//     setSelectedEventIds((prev) =>
//       prev.includes(eventId)
//         ? prev.filter((id) => id !== eventId)
//         : [...prev, eventId]
//     );
//   };

//   const estimatedFee = useMemo(() => {
//     return regDrawer.availableEvents
//       .filter((ev) => selectedEventIds.includes(ev._id))
//       .reduce((sum, ev) => sum + Number(ev.joiningFee || 0), 0);
//   }, [regDrawer.availableEvents, selectedEventIds]);

//   const handleRegisterSelected = async () => {
//     if (!selectedEventIds.length || !regDrawer.participant) return;
//     setRegistering(true);
//     try {
//       const res = await registerParticipantForEvents(
//         regDrawer.participant._id,
//         selectedEventIds
//       );
//       toast.success(
//         `Registered for ${selectedEventIds.length} event(s) · Total Fee: ₹${
//           res?.totalFee ?? estimatedFee
//         }`
//       );
//       await refreshDrawerData(regDrawer.participant);
//     } catch (err) {
//       toast.error(
//         err?.userMessage || "Registration failed (check time conflicts or eligibility)"
//       );
//     } finally {
//       setRegistering(false);
//     }
//   };

//   const handleCancelRegistration = async (regId) => {
//     if (!regDrawer.participant) return;
//     if (!window.confirm("Cancel this event registration?")) return;

//     setCancellingId(regId);
//     try {
//       await cancelParticipantRegistration(regDrawer.participant._id, regId);
//       toast.success("Registration cancelled");
//       await refreshDrawerData(regDrawer.participant);
//     } catch (err) {
//       toast.error(err?.userMessage || "Could not cancel registration");
//     } finally {
//       setCancellingId(null);
//     }
//   };

//   return (
//     <div className="space-y-6 pb-8">
//       {/* Header */}
//       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
//         <div>
//           <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider mb-2">
//             Step 4 · Enrollment &amp; Event Entry
//           </span>
//           <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
//             Participants
//           </h1>
//           <p className="text-sm text-muted-foreground mt-1">
//             Manage participant profiles, upload photos, and register students
//             into conflict-free, age-matched events.
//           </p>
//         </div>

//         <div className="flex items-center gap-2.5">
//           <button
//             type="button"
//             onClick={loadParticipants}
//             className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:bg-muted/50 text-sm font-medium cursor-pointer"
//           >
//             <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
//             Sync
//           </button>
//           <button
//             type="button"
//             onClick={openCreate}
//             className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium shadow-xs hover:opacity-95 cursor-pointer"
//           >
//             <Plus size={16} />
//             Add Participant
//           </button>
//         </div>
//       </div>

//       {/* Filters Toolbar */}
//       <div className="rounded-2xl bg-card border border-border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
//         <div className="relative">
//           <Search
//             size={15}
//             className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
//           />
//           <input
//             type="text"
//             placeholder="Search name, father, roll..."
//             value={filters.search}
//             onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
//             className="w-full pl-9 pr-3 py-2 rounded-xl border border-input bg-background text-xs"
//           />
//         </div>

//         <div className="relative">
//           <School
//             size={15}
//             className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
//           />
//           <input
//             type="text"
//             placeholder="Filter by school..."
//             value={filters.school}
//             onChange={(e) => setFilters((p) => ({ ...p, school: e.target.value }))}
//             className="w-full pl-9 pr-3 py-2 rounded-xl border border-input bg-background text-xs"
//           />
//         </div>

//         <input
//           type="number"
//           min={0}
//           max={120}
//           placeholder="Exact age..."
//           value={filters.age}
//           onChange={(e) => setFilters((p) => ({ ...p, age: e.target.value }))}
//           className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-xs font-mono-meta"
//         />

//         <select
//           value={filters.isActive}
//           onChange={(e) => setFilters((p) => ({ ...p, isActive: e.target.value }))}
//           className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-xs cursor-pointer"
//         >
//           <option value="">All Statuses</option>
//           <option value="true">Active Only</option>
//           <option value="false">Inactive Only</option>
//         </select>
//       </div>

//       {/* Participants Table */}
//       <section className="rounded-2xl bg-card border border-border shadow-surface overflow-hidden">
//         {loading && participants.length === 0 ? (
//           <div className="p-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
//             <Loader2 size={18} className="animate-spin text-primary" />
//             Loading participants...
//           </div>
//         ) : participants.length === 0 ? (
//           <div className="p-12 text-center space-y-3">
//             <UserCheck size={28} className="mx-auto text-muted-foreground" />
//             <p className="text-sm text-muted-foreground">
//               No participants found matching your filters.
//             </p>
//             <button
//               type="button"
//               onClick={openCreate}
//               className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
//             >
//               <Plus size={14} /> Add First Participant
//             </button>
//           </div>
//         ) : (
//           <div className="overflow-x-auto custom-scrollbar">
//             <table className="w-full border-collapse text-left min-w-[760px]">
//               <thead>
//                 <tr className="border-b border-border bg-muted/30 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground">
//                   <th className="px-5 py-3.5">Participant</th>
//                   <th className="px-4 py-3.5">Roll No.</th>
//                   <th className="px-4 py-3.5">School &amp; Class</th>
//                   <th className="px-4 py-3.5">Age</th>
//                   <th className="px-5 py-3.5 text-right">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-border/75 text-sm">
//                 {participants.map((p) => {
//                   const photo = getPhotoSrc(p);
//                   return (
//                     <tr
//                       key={p._id}
//                       className="hover:bg-muted/20 transition-colors"
//                     >
//                       <td className="px-5 py-3.5">
//                         <div className="flex items-center gap-3">
//                           {photo ? (
//                             <img
//                               src={photo}
//                               alt={p.name}
//                               className="w-10 h-10 rounded-full object-cover border border-border shrink-0"
//                             />
//                           ) : (
//                             <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
//                               {(p.name || "P").charAt(0).toUpperCase()}
//                             </div>
//                           )}
//                           <div className="min-w-0">
//                             <p className="font-medium text-foreground truncate">
//                               {p.name}
//                             </p>
//                             <p className="text-xs text-muted-foreground truncate">
//                               S/D of {p.fatherName}
//                             </p>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="px-4 py-3.5 font-mono-meta text-xs text-foreground">
//                         {p.rollNumber}
//                       </td>

//                       <td className="px-4 py-3.5">
//                         <p className="text-xs font-medium text-foreground">
//                           {p.school}
//                         </p>
//                         <p className="text-[11px] text-muted-foreground">
//                           Class {p.className}
//                         </p>
//                       </td>

//                       <td className="px-4 py-3.5">
//                         <span className="px-2.5 py-1 rounded-lg bg-muted font-mono-meta text-xs">
//                           {p.age} yrs
//                         </span>
//                       </td>

//                       <td className="px-5 py-3.5">
//                         <div className="flex items-center justify-end gap-1.5">
//                           <button
//                             type="button"
//                             onClick={() => openRegDrawer(p)}
//                             className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors cursor-pointer"
//                           >
//                             <CalendarPlus size={14} />
//                             Events
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => openEdit(p)}
//                             title="Edit participant"
//                             className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
//                           >
//                             <Pencil size={14} />
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => handleDelete(p)}
//                             title="Delete participant"
//                             className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
//                           >
//                             <Trash2 size={14} />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       {/* ---------------- CREATE / EDIT PARTICIPANT MODAL ---------------- */}
//       <AnimatePresence>
//         {modal.open && (
//           <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={() => setModal({ open: false, editing: null })}
//               className="absolute inset-0 bg-background/80 backdrop-blur-sm"
//             />
//             <motion.div
//               initial={{ opacity: 0, scale: 0.96, y: 12 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               exit={{ opacity: 0, scale: 0.96, y: 12 }}
//               className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl bg-card border border-border shadow-2xl"
//             >
//               <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20 sticky top-0 z-10 backdrop-blur-md">
//                 <h3 className="font-display text-base font-semibold">
//                   {modal.editing ? "Edit Participant" : "New Participant"}
//                 </h3>
//                 <button
//                   type="button"
//                   onClick={() => setModal({ open: false, editing: null })}
//                   className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
//                 >
//                   <X size={17} />
//                 </button>
//               </div>

//               <form onSubmit={handleSubmit} className="p-6 space-y-4">
//                 {/* Optional Photo Upload */}
//                 <div className="flex items-center gap-4">
//                   {photoPreview ? (
//                     <img
//                       src={photoPreview}
//                       alt="Participant preview"
//                       className="w-16 h-16 rounded-2xl object-cover border border-border shrink-0"
//                     />
//                   ) : (
//                     <div className="w-16 h-16 rounded-2xl bg-muted border border-dashed border-border flex items-center justify-center text-muted-foreground shrink-0">
//                       <Upload size={18} />
//                     </div>
//                   )}
//                   <div className="space-y-1">
//                     <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/80 text-xs font-medium cursor-pointer transition-colors">
//                       <Upload size={13} />
//                       {photoPreview ? "Replace Photo" : "Upload Photo (Optional)"}
//                       <input
//                         type="file"
//                         accept="image/jpeg,image/png,image/webp"
//                         onChange={handlePhotoChange}
//                         className="hidden"
//                       />
//                     </label>
//                     <p className="text-[11px] text-muted-foreground">
//                       JPEG, PNG, or WEBP · Max 5 MB
//                     </p>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       Full Name *
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       value={form.name}
//                       onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       Father&apos;s Name *
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       value={form.fatherName}
//                       onChange={(e) =>
//                         setForm((p) => ({ ...p, fatherName: e.target.value }))
//                       }
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       Roll Number *
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       value={form.rollNumber}
//                       onChange={(e) =>
//                         setForm((p) => ({ ...p, rollNumber: e.target.value }))
//                       }
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm font-mono-meta"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       Age (0–120) *
//                     </label>
//                     <input
//                       type="number"
//                       min={0}
//                       max={120}
//                       required
//                       value={form.age}
//                       onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm font-mono-meta"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       School *
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       value={form.school}
//                       onChange={(e) =>
//                         setForm((p) => ({ ...p, school: e.target.value }))
//                       }
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs font-medium mb-1">
//                       Class *
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="e.g., 8A, X"
//                       value={form.className}
//                       onChange={(e) =>
//                         setForm((p) => ({ ...p, className: e.target.value }))
//                       }
//                       className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-xs font-medium mb-1">
//                     Address *
//                   </label>
//                   <textarea
//                     rows={2}
//                     required
//                     value={form.address}
//                     onChange={(e) =>
//                       setForm((p) => ({ ...p, address: e.target.value }))
//                     }
//                     className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm resize-none"
//                   />
//                 </div>

//                 <div className="pt-2 flex justify-end gap-2 border-t border-border">
//                   <button
//                     type="button"
//                     onClick={() => setModal({ open: false, editing: null })}
//                     className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={saving}
//                     className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50 cursor-pointer"
//                   >
//                     {saving ? (
//                       <Loader2 size={14} className="animate-spin" />
//                     ) : (
//                       <Check size={14} />
//                     )}
//                     {modal.editing ? "Save Changes" : "Create Participant"}
//                   </button>
//                 </div>
//               </form>
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* ---------------- PARTICIPANT REGISTRATIONS DRAWER ---------------- */}
//       <AnimatePresence>
//         {regDrawer.open && regDrawer.participant && (
//           <div className="fixed inset-0 z-[120] flex justify-end">
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={() =>
//                 setRegDrawer((p) => ({ ...p, open: false, participant: null }))
//               }
//               className="absolute inset-0 bg-background/80 backdrop-blur-sm"
//             />
//             <motion.aside
//               initial={{ x: "100%" }}
//               animate={{ x: 0 }}
//               exit={{ x: "100%" }}
//               transition={{ type: "spring", damping: 28, stiffness: 260 }}
//               className="relative w-full max-w-2xl h-full bg-card border-l border-border shadow-2xl flex flex-col"
//             >
//               {/* Drawer Header */}
//               <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
//                 <div>
//                   <h3 className="font-display text-lg font-semibold text-foreground">
//                     {regDrawer.participant.name}
//                   </h3>
//                   <p className="font-mono-meta text-xs text-muted-foreground">
//                     Roll {regDrawer.participant.rollNumber} · Age{" "}
//                     {regDrawer.participant.age} ·{" "}
//                     {regDrawer.ageGroup
//                       ? `Matched Group: ${regDrawer.ageGroup.name} (${regDrawer.ageGroup.minAge}–${regDrawer.ageGroup.maxAge}y)`
//                       : "No matching active age group"}
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() =>
//                     setRegDrawer((p) => ({ ...p, open: false, participant: null }))
//                   }
//                   className="p-2 rounded-xl hover:bg-muted text-muted-foreground cursor-pointer"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>

//               <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
//                 {regDrawer.loading ? (
//                   <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
//                     <Loader2 size={18} className="animate-spin text-primary" />
//                     Loading eligible events &amp; registrations...
//                   </div>
//                 ) : (
//                   <>
//                     {/* Current Registrations */}
//                     <div className="space-y-3">
//                       <h4 className="font-mono-meta text-xs uppercase tracking-wider text-muted-foreground">
//                         Registered Events ({regDrawer.registrations.length})
//                       </h4>

//                       {regDrawer.registrations.length === 0 ? (
//                         <p className="text-xs text-muted-foreground rounded-xl border border-dashed border-border p-4 text-center">
//                           Not registered for any events yet.
//                         </p>
//                       ) : (
//                         <div className="space-y-2">
//                           {regDrawer.registrations.map((reg) => {
//                             const ev = typeof reg.event === "object" ? reg.event : null;
//                             const slot =
//                               ev && typeof ev.roomSlot === "object" ? ev.roomSlot : null;
//                             const isCancelling = cancellingId === reg._id;

//                             return (
//                               <div
//                                 key={reg._id}
//                                 className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3"
//                               >
//                                 <div className="min-w-0">
//                                   <p className="text-sm font-medium text-foreground truncate">
//                                     {ev?.name || "Registered Event"}
//                                   </p>
//                                   <p className="font-mono-meta text-[11px] text-muted-foreground mt-0.5">
//                                     {slot?.date ? formatDatePretty(slot.date) : ""}
//                                     {slot
//                                       ? ` · ${formatSlotRange(
//                                           slot.startMinute,
//                                           slot.endMinute
//                                         )}`
//                                       : ""}
//                                     {reg.marks !== null && reg.marks !== undefined
//                                       ? ` · Marks: ${reg.marks}/${ev?.fullMarks ?? "--"}`
//                                       : ""}
//                                   </p>
//                                 </div>

//                                 <button
//                                   type="button"
//                                   disabled={isCancelling}
//                                   onClick={() => handleCancelRegistration(reg._id)}
//                                   className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
//                                 >
//                                   {isCancelling ? (
//                                     <Loader2 size={13} className="animate-spin" />
//                                   ) : (
//                                     <XCircle size={13} />
//                                   )}
//                                   Cancel
//                                 </button>
//                               </div>
//                             );
//                           })}
//                         </div>
//                       )}
//                     </div>

//                     {/* Eligible Scheduled Events */}
//                     <div className="space-y-3">
//                       <h4 className="font-mono-meta text-xs uppercase tracking-wider text-muted-foreground">
//                         Available Events for Age {regDrawer.participant.age}
//                       </h4>

//                       {!regDrawer.ageGroup ? (
//                         <div className="rounded-xl status-warning p-4 flex items-start gap-2.5 text-xs">
//                           <AlertCircle size={16} className="shrink-0 mt-0.5" />
//                           <span>
//                             No active age group currently covers age{" "}
//                             <strong>{regDrawer.participant.age}</strong>. Create
//                             or activate an age group first.
//                           </span>
//                         </div>
//                       ) : regDrawer.availableEvents.length === 0 ? (
//                         <p className="text-xs text-muted-foreground rounded-xl border border-dashed border-border p-4 text-center">
//                           No scheduled events currently available for{" "}
//                           {regDrawer.ageGroup.name}.
//                         </p>
//                       ) : (
//                         <div className="space-y-2">
//                           {regDrawer.availableEvents.map((ev) => {
//                             const alreadyIn = registeredEventIdSet.has(ev._id);
//                             const checked = selectedEventIds.includes(ev._id);
//                             const slot =
//                               typeof ev.roomSlot === "object" ? ev.roomSlot : null;
//                             const room =
//                               slot && typeof slot.room === "object"
//                                 ? slot.room
//                                 : null;

//                             return (
//                               <label
//                                 key={ev._id}
//                                 className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
//                                   alreadyIn
//                                     ? "bg-muted/30 border-border opacity-60 cursor-not-allowed"
//                                     : checked
//                                     ? "bg-primary/[0.07] border-primary cursor-pointer"
//                                     : "bg-background border-border hover:border-primary/40 cursor-pointer"
//                                 }`}
//                               >
//                                 <div className="flex items-start gap-3 min-w-0">
//                                   <input
//                                     type="checkbox"
//                                     disabled={alreadyIn}
//                                     checked={alreadyIn || checked}
//                                     onChange={() => toggleSelectEvent(ev._id)}
//                                     className="mt-1 accent-primary rounded"
//                                   />
//                                   <div className="min-w-0">
//                                     <div className="flex items-center gap-2">
//                                       <p className="text-sm font-medium text-foreground truncate">
//                                         {ev.name}
//                                       </p>
//                                       {alreadyIn && (
//                                         <span className="px-2 py-0.5 rounded-full status-success text-[10px] font-mono-meta">
//                                           Enrolled
//                                         </span>
//                                       )}
//                                     </div>
//                                     <p className="font-mono-meta text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
//                                       <Clock size={11} />
//                                       {room?.name ? `${room.name} · ` : ""}
//                                       {slot?.date ? formatDatePretty(slot.date) : ""}
//                                       {slot
//                                         ? ` · ${formatSlotRange(
//                                             slot.startMinute,
//                                             slot.endMinute
//                                           )}`
//                                         : ""}
//                                     </p>
//                                   </div>
//                                 </div>

//                                 <span className="font-mono-meta text-xs font-semibold text-foreground inline-flex items-center gap-0.5 shrink-0">
//                                   <IndianRupee size={12} className="text-primary" />
//                                   {ev.joiningFee}
//                                 </span>
//                               </label>
//                             );
//                           })}
//                         </div>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>

//               {/* Sticky Registration Submit Footer */}
//               {selectedEventIds.length > 0 && (
//                 <div className="px-6 py-4 border-t border-border bg-muted/25 flex items-center justify-between gap-4 shrink-0">
//                   <div>
//                     <p className="text-xs text-muted-foreground">
//                       Selected: <strong>{selectedEventIds.length}</strong>{" "}
//                       event(s)
//                     </p>
//                     <p className="font-display text-base font-semibold text-foreground">
//                       Total Fee: ₹{estimatedFee}
//                     </p>
//                   </div>
//                   <button
//                     type="button"
//                     disabled={registering}
//                     onClick={handleRegisterSelected}
//                     className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
//                   >
//                     {registering ? (
//                       <Loader2 size={14} className="animate-spin" />
//                     ) : (
//                       <Check size={14} />
//                     )}
//                     Confirm Registration
//                   </button>
//                 </div>
//               )}
//             </motion.aside>
//           </div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default ParticipantsPage;

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  RefreshCw,
  Upload,
  CalendarPlus,
  IndianRupee,
  Clock,
  AlertCircle,
  XCircle,
  School,
  ArrowRight,
  ExternalLink,
  DoorOpen,
  UsersRound,
} from "lucide-react";
import toast from "react-hot-toast";
import useEventManagementStore from "../../stores/useEventManagementStore";
import { useOnReconnect } from "../../hooks/useOnReconnect";
import { generateSlug } from "../../util/generateSlug";
import {
  formatDatePretty,
  formatSlotRange,
  buildDiffPayload,
  getId,
} from "../../util/eventTimeUtils";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EMPTY_FORM = {
  name: "",
  fatherName: "",
  address: "",
  school: "",
  className: "",
  age: "",
  rollNumber: "",
};

const getPhotoSrc = (participant) =>
  participant?.photo?.url ||
  (typeof participant?.photo === "string" ? participant.photo : "") ||
  participant?.photoUrl ||
  "";

export const ParticipantsPage = () => {
  const navigate = useNavigate();

  const participants = useEventManagementStore((s) => s.participants);
  const loading = useEventManagementStore((s) => s.participantsLoading);
  const fetchParticipants = useEventManagementStore((s) => s.fetchParticipants);
  const createParticipant = useEventManagementStore((s) => s.createParticipant);
  const updateParticipant = useEventManagementStore((s) => s.updateParticipant);
  const deleteParticipant = useEventManagementStore((s) => s.deleteParticipant);
  const fetchAvailableEventsForParticipant = useEventManagementStore(
    (s) => s.fetchAvailableEventsForParticipant,
  );
  const fetchParticipantRegistrations = useEventManagementStore(
    (s) => s.fetchParticipantRegistrations,
  );
  const registerParticipantForEvents = useEventManagementStore(
    (s) => s.registerParticipantForEvents,
  );
  const cancelParticipantRegistration = useEventManagementStore(
    (s) => s.cancelParticipantRegistration,
  );

  // Filters
  const [filters, setFilters] = useState({
    search: "",
    school: "",
    age: "",
    isActive: "",
  });

  // 2-Step Create / Edit Modal
  const [modal, setModal] = useState({
    open: false,
    editing: null,
    step: 1, // 1 = Participant Form, 2 = Select Age-Matched Events (post-create)
    createdParticipant: null,
    matchedAgeGroup: null,
    stepTwoEvents: [],
    loadingStepTwo: false,
  });
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving] = useState(false);

  // Step 2 Multi-Event Selection State
  const [wizardEventIds, setWizardEventIds] = useState([]);
  const [wizardRegistering, setWizardRegistering] = useState(false);

  // Quick Registrations Drawer (for existing participants in table)
  const [regDrawer, setRegDrawer] = useState({
    open: false,
    participant: null,
    ageGroup: null,
    availableEvents: [],
    registrations: [],
    loading: false,
  });
  const [selectedEventIds, setSelectedEventIds] = useState([]);
  const [registering, setRegistering] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const loadParticipants = useCallback(
    () => fetchParticipants(filters),
    [fetchParticipants, filters],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadParticipants();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadParticipants]);

  useOnReconnect(loadParticipants);

  useEffect(() => {
    return () => {
      if (photoPreview.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const getProfileRoute = (p) =>
    `/participants/profile/${generateSlug(p?.name || "participant")}`;

  /* ---------------- MODAL OPEN / CLOSE ---------------- */
  const closeModal = () => {
    setModal({
      open: false,
      editing: null,
      step: 1,
      createdParticipant: null,
      matchedAgeGroup: null,
      stepTwoEvents: [],
      loadingStepTwo: false,
    });
    setWizardEventIds([]);
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setPhotoFile(null);
    setPhotoPreview("");
    setWizardEventIds([]);
    setModal({
      open: true,
      editing: null,
      step: 1,
      createdParticipant: null,
      matchedAgeGroup: null,
      stepTwoEvents: [],
      loadingStepTwo: false,
    });
  };

  const openEdit = (p) => {
    setForm({
      name: p.name || "",
      fatherName: p.fatherName || "",
      address: p.address || "",
      school: p.school || "",
      className: p.className || "",
      age: String(p.age ?? ""),
      rollNumber: p.rollNumber || "",
    });
    setPhotoFile(null);
    setPhotoPreview(getPhotoSrc(p));
    setModal({
      open: true,
      editing: p,
      step: 1,
      createdParticipant: null,
      matchedAgeGroup: null,
      stepTwoEvents: [],
      loadingStepTwo: false,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only JPEG, PNG, or WEBP images are accepted.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Photo must be 5 MB or smaller.");
      return;
    }
    if (photoPreview.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  /* ---------------- STEP 1 SUBMIT: ADD OR EDIT PARTICIPANT ---------------- */
  const handleStepOneSubmit = async (e) => {
    e.preventDefault();
    const ageNum = parseInt(form.age, 10);
    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      return toast.error("Age must be an integer between 0 and 120.");
    }

    const cleaned = {
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      address: form.address.trim(),
      school: form.school.trim(),
      className: form.className.trim(),
      age: ageNum,
      rollNumber: form.rollNumber.trim(),
    };

    setSaving(true);
    try {
      if (modal.editing) {
        const diff = buildDiffPayload(
          {
            name: modal.editing.name,
            fatherName: modal.editing.fatherName,
            address: modal.editing.address,
            school: modal.editing.school,
            className: modal.editing.className,
            age: modal.editing.age,
            rollNumber: modal.editing.rollNumber,
          },
          cleaned,
        );

        if (Object.keys(diff).length === 0 && !photoFile) {
          toast("No changes to save");
          closeModal();
          return;
        }

        let payload = diff;
        if (photoFile) {
          const fd = new FormData();
          Object.entries(diff).forEach(([k, v]) => fd.append(k, String(v)));
          fd.append("photo", photoFile);
          payload = fd;
        }

        await updateParticipant(modal.editing._id, payload);
        toast.success(`Updated ${cleaned.name}`);
        closeModal();
        return;
      }

      // CREATE FLOW -> Transition directly to Step 2 (Age-Group Event Selection)
      let payload = cleaned;
      if (photoFile) {
        const fd = new FormData();
        Object.entries(cleaned).forEach(([k, v]) => fd.append(k, String(v)));
        fd.append("photo", photoFile);
        payload = fd;
      }

      const created = await createParticipant(payload);
      toast.success(`Participant "${created.name}" added! Now select events.`);

      setWizardEventIds([]);
      setModal((prev) => ({
        ...prev,
        step: 2,
        createdParticipant: created,
        loadingStepTwo: true,
        matchedAgeGroup: null,
        stepTwoEvents: [],
      }));

      try {
        const availRes = await fetchAvailableEventsForParticipant(created._id);
        setModal((prev) => ({
          ...prev,
          matchedAgeGroup: availRes?.ageGroup ?? null,
          stepTwoEvents: availRes?.events || [],
          loadingStepTwo: false,
        }));
      } catch (availErr) {
        toast.error(
          availErr?.userMessage ||
            "Could not load eligible events for this age group",
        );
        setModal((prev) => ({ ...prev, loadingStepTwo: false }));
      }
    } catch (err) {
      toast.error(err?.userMessage || "Failed to save participant");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- STEP 2 SUBMIT: REGISTER SELECTED EVENTS ---------------- */
  const toggleWizardEvent = (eventId) => {
    setWizardEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  const wizardTotalFee = useMemo(
    () =>
      modal.stepTwoEvents
        .filter((ev) => wizardEventIds.includes(ev._id))
        .reduce((sum, ev) => sum + Number(ev.joiningFee || 0), 0),
    [modal.stepTwoEvents, wizardEventIds],
  );

  const handleWizardRegister = async ({ openProfileAfter = false } = {}) => {
    const target = modal.createdParticipant;
    if (!target) return;

    if (wizardEventIds.length === 0) {
      closeModal();
      if (openProfileAfter) {
        navigate(getProfileRoute(target), {
          state: { participantId: target._id, participantData: target },
        });
      }
      return;
    }

    setWizardRegistering(true);
    try {
      const res = await registerParticipantForEvents(
        target._id,
        wizardEventIds,
      );
      toast.success(
        `Registered "${target.name}" for ${wizardEventIds.length} event(s) · Total Fee: ₹${
          res?.totalFee ?? wizardTotalFee
        }`,
      );
      closeModal();
      if (openProfileAfter) {
        navigate(getProfileRoute(target), {
          state: { participantId: target._id, participantData: target },
        });
      }
    } catch (err) {
      toast.error(
        err?.userMessage || "Registration failed (check for overlapping times)",
      );
    } finally {
      setWizardRegistering(false);
    }
  };

  const handleDelete = async (p) => {
    if (
      !window.confirm(
        `Delete participant "${p.name}"? Only participants without registrations can be deleted.`,
      )
    ) {
      return;
    }
    try {
      await deleteParticipant(p._id);
      toast.success(`Deleted ${p.name}`);
    } catch (err) {
      toast.error(err?.userMessage || "Cannot delete participant");
    }
  };

  /* ---------------- EXISTING PARTICIPANT REGISTRATIONS DRAWER ---------------- */
  const refreshDrawerData = useCallback(
    async (participant) => {
      setRegDrawer((prev) => ({ ...prev, loading: true }));
      try {
        const [availRes, regsRes] = await Promise.all([
          fetchAvailableEventsForParticipant(participant._id),
          fetchParticipantRegistrations(participant._id),
        ]);

        setRegDrawer({
          open: true,
          participant,
          ageGroup: availRes?.ageGroup ?? null,
          availableEvents: availRes?.events || [],
          registrations: regsRes || [],
          loading: false,
        });
        setSelectedEventIds([]);
      } catch (err) {
        toast.error(err?.userMessage || "Failed to load registration info");
        setRegDrawer((prev) => ({ ...prev, loading: false }));
      }
    },
    [fetchAvailableEventsForParticipant, fetchParticipantRegistrations],
  );

  const openRegDrawer = (participant) => {
    setRegDrawer({
      open: true,
      participant,
      ageGroup: null,
      availableEvents: [],
      registrations: [],
      loading: true,
    });
    refreshDrawerData(participant);
  };

  const registeredEventIdSet = useMemo(
    () => new Set(regDrawer.registrations.map((r) => getId(r.event))),
    [regDrawer.registrations],
  );

  const toggleSelectEvent = (eventId) => {
    setSelectedEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  const estimatedFee = useMemo(() => {
    return regDrawer.availableEvents
      .filter((ev) => selectedEventIds.includes(ev._id))
      .reduce((sum, ev) => sum + Number(ev.joiningFee || 0), 0);
  }, [regDrawer.availableEvents, selectedEventIds]);

  const handleRegisterSelected = async () => {
    if (!selectedEventIds.length || !regDrawer.participant) return;
    setRegistering(true);
    try {
      const res = await registerParticipantForEvents(
        regDrawer.participant._id,
        selectedEventIds,
      );
      toast.success(
        `Registered for ${selectedEventIds.length} event(s) · Total Fee: ₹${
          res?.totalFee ?? estimatedFee
        }`,
      );
      await refreshDrawerData(regDrawer.participant);
    } catch (err) {
      toast.error(
        err?.userMessage ||
          "Registration failed (check time conflicts or eligibility)",
      );
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async (regId) => {
    if (!regDrawer.participant) return;
    if (!window.confirm("Cancel this event registration?")) return;

    setCancellingId(regId);
    try {
      await cancelParticipantRegistration(regDrawer.participant._id, regId);
      toast.success("Registration cancelled");
      await refreshDrawerData(regDrawer.participant);
    } catch (err) {
      toast.error(err?.userMessage || "Could not cancel registration");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono-meta text-[11px] uppercase tracking-wider mb-2">
            Step 4 · Enrollment &amp; Event Entry
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Participants
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add participants, immediately assign age-matched events, and open
            individual participant profiles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadParticipants}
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
            Add Participant
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl bg-card border border-border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Search name, father, roll..."
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value }))
            }
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-input bg-background text-xs"
          />
        </div>

        <div className="relative">
          <School
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Filter by school..."
            value={filters.school}
            onChange={(e) =>
              setFilters((p) => ({ ...p, school: e.target.value }))
            }
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-input bg-background text-xs"
          />
        </div>

        <input
          type="number"
          min={0}
          max={120}
          placeholder="Exact age..."
          value={filters.age}
          onChange={(e) => setFilters((p) => ({ ...p, age: e.target.value }))}
          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-xs font-mono-meta"
        />

        <select
          value={filters.isActive}
          onChange={(e) =>
            setFilters((p) => ({ ...p, isActive: e.target.value }))
          }
          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-xs cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </div>

      {/* Participants Table */}
      <section className="rounded-2xl bg-card border border-border shadow-surface overflow-hidden">
        {loading && participants.length === 0 ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 size={18} className="animate-spin text-primary" />
            Loading participants...
          </div>
        ) : participants.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <UserCheck size={28} className="mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No participants found matching your filters.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
            >
              <Plus size={14} /> Add First Participant
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full border-collapse text-left min-w-[780px]">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-[11px] font-mono-meta uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Participant</th>
                  <th className="px-4 py-3.5">Roll No.</th>
                  <th className="px-4 py-3.5">School &amp; Class</th>
                  <th className="px-4 py-3.5">Age</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/75 text-sm">
                {participants.map((p) => {
                  const photo = getPhotoSrc(p);
                  const profileLink = getProfileRoute(p);
                  return (
                    <tr
                      key={p._id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          to={profileLink}
                          state={{ participantId: p._id, participantData: p }}
                          className="flex items-center gap-3 group"
                        >
                          {photo ? (
                            <img
                              src={photo}
                              alt={p.name}
                              className="w-10 h-10 rounded-full object-cover border border-border shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
                              {(p.name || "P").charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-foreground group-hover:text-primary transition-colors truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              S/D of {p.fatherName}
                            </p>
                          </div>
                        </Link>
                      </td>

                      <td className="px-4 py-3.5 font-mono-meta text-xs text-foreground">
                        {p.rollNumber}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-foreground">
                          {p.school}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Class {p.className}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-muted font-mono-meta text-xs">
                          {p.age} yrs
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={profileLink}
                            state={{ participantId: p._id, participantData: p }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-border bg-background hover:border-primary/40 hover:text-primary text-xs font-medium transition-colors"
                          >
                            <ExternalLink size={13} />
                            Profile
                          </Link>
                          <button
                            type="button"
                            onClick={() => openRegDrawer(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors cursor-pointer"
                          >
                            <CalendarPlus size={14} />
                            Events
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            title="Edit participant"
                            className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            title="Delete participant"
                            className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- 2-STEP ADD / EDIT PARTICIPANT MODAL ---------------- */}
      <AnimatePresence>
        {modal.open && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl bg-card border border-border shadow-2xl"
            >
              {/* Modal Header + Stepper */}
              <div className="px-6 py-4 border-b border-border bg-muted/20 sticky top-0 z-10 backdrop-blur-md space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold">
                    {modal.editing
                      ? "Edit Participant"
                      : modal.step === 1
                        ? "Add Participant"
                        : "Select Eligible Events"}
                  </h3>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close modal"
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* 2-Step Progress Indicator (Create Mode Only) */}
                {!modal.editing && (
                  <div className="flex items-center gap-2 text-xs">
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${
                        modal.step === 1
                          ? "bg-primary text-primary-foreground"
                          : "status-success"
                      }`}
                    >
                      {modal.step > 1 ? <Check size={12} /> : <span>1</span>}
                      <span>Participant Info</span>
                    </div>
                    <div className="h-px flex-1 bg-border" />
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${
                        modal.step === 2
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <span>2</span>
                      <span>Choose Events</span>
                    </div>
                  </div>
                )}
              </div>

              <AnimatePresence mode="wait">
                {modal.step === 1 ? (
                  /* -------- STEP 1: PARTICIPANT FORM -------- */
                  <motion.form
                    key="wizard-step-1"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    onSubmit={handleStepOneSubmit}
                    className="p-6 space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Participant preview"
                          className="w-16 h-16 rounded-2xl object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-muted border border-dashed border-border flex items-center justify-center text-muted-foreground shrink-0">
                          <Upload size={18} />
                        </div>
                      )}
                      <div className="space-y-1">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/80 text-xs font-medium cursor-pointer transition-colors">
                          <Upload size={13} />
                          {photoPreview
                            ? "Replace Photo"
                            : "Upload Photo (Optional)"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                        </label>
                        <p className="text-[11px] text-muted-foreground">
                          JPEG, PNG, or WEBP · Max 5 MB
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, name: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Father&apos;s Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.fatherName}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              fatherName: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Roll Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.rollNumber}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              rollNumber: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm font-mono-meta"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Age (0–120) *
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={120}
                          required
                          value={form.age}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, age: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm font-mono-meta"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          School *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.school}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, school: e.target.value }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Class *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., 8A, X"
                          value={form.className}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              className: e.target.value,
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Address *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={form.address}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, address: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-input bg-background text-sm resize-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2 border-t border-border">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : modal.editing ? (
                          <Check size={14} />
                        ) : (
                          <ArrowRight size={14} />
                        )}
                        {modal.editing ? "Save Changes" : "Add & Select Events"}
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  /* -------- STEP 2: AGE-GROUP MATCHED MULTI-EVENT PICKER -------- */
                  <motion.div
                    key="wizard-step-2"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 14 }}
                    className="p-6 space-y-5"
                  >
                    {/* Newly Created Participant Summary Pill */}
                    {modal.createdParticipant && (
                      <div className="rounded-xl bg-muted/30 border border-border p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {modal.createdParticipant.name}
                          </p>
                          <p className="font-mono-meta text-[11px] text-muted-foreground">
                            Roll {modal.createdParticipant.rollNumber} · Age{" "}
                            {modal.createdParticipant.age} yrs
                          </p>
                        </div>
                        {modal.matchedAgeGroup ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full status-info text-xs font-medium shrink-0">
                            <UsersRound size={13} />
                            {modal.matchedAgeGroup.name} (
                            {modal.matchedAgeGroup.minAge}–
                            {modal.matchedAgeGroup.maxAge}y)
                          </span>
                        ) : (
                          !modal.loadingStepTwo && (
                            <span className="px-3 py-1 rounded-full status-warning text-xs font-medium shrink-0">
                              No Age Group
                            </span>
                          )
                        )}
                      </div>
                    )}

                    {/* Available Events Selection List */}
                    {modal.loadingStepTwo ? (
                      <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Loader2
                          size={18}
                          className="animate-spin text-primary"
                        />
                        Finding scheduled events for age{" "}
                        {modal.createdParticipant?.age}...
                      </div>
                    ) : !modal.matchedAgeGroup ? (
                      <div className="rounded-xl status-warning p-4 flex items-start gap-2.5 text-xs">
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span>
                          Participant was saved, but no active age group covers
                          age <strong>{modal.createdParticipant?.age}</strong>.
                          Create an age group first, then enroll from their
                          profile.
                        </span>
                      </div>
                    ) : modal.stepTwoEvents.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                        No scheduled events currently exist for{" "}
                        <strong>{modal.matchedAgeGroup.name}</strong>. You can
                        enroll them anytime later from their profile.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="font-mono-meta text-[11px] uppercase tracking-wider text-muted-foreground">
                            Select Multiple Events ({modal.stepTwoEvents.length}{" "}
                            eligible)
                          </p>
                          <span className="font-mono-meta text-xs font-semibold text-primary">
                            {wizardEventIds.length} selected · ₹{wizardTotalFee}
                          </span>
                        </div>

                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                          {modal.stepTwoEvents.map((ev) => {
                            const checked = wizardEventIds.includes(ev._id);
                            const slot =
                              typeof ev.roomSlot === "object"
                                ? ev.roomSlot
                                : null;
                            const room =
                              slot && typeof slot.room === "object"
                                ? slot.room
                                : null;

                            return (
                              <label
                                key={ev._id}
                                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all cursor-pointer ${
                                  checked
                                    ? "bg-primary/[0.08] border-primary ring-1 ring-primary/20"
                                    : "bg-background border-border hover:border-primary/40"
                                }`}
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleWizardEvent(ev._id)}
                                    className="mt-1 accent-primary rounded"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">
                                      {ev.name}
                                    </p>
                                    <p className="font-mono-meta text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                                      {room?.name && (
                                        <span className="inline-flex items-center gap-1">
                                          <DoorOpen size={11} /> {room.name}
                                        </span>
                                      )}
                                      {slot && (
                                        <span className="inline-flex items-center gap-1">
                                          <Clock size={11} />{" "}
                                          {formatDatePretty(slot.date)} ·{" "}
                                          {formatSlotRange(
                                            slot.startMinute,
                                            slot.endMinute,
                                          )}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono-meta text-xs font-semibold text-foreground shrink-0">
                                  ₹{ev.joiningFee}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 2 Footer Actions */}
                    <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-4 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Skip for Now
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={wizardRegistering}
                          onClick={() =>
                            handleWizardRegister({ openProfileAfter: true })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          <ExternalLink size={13} />
                          {wizardEventIds.length > 0
                            ? "Register & Open Profile"
                            : "View Profile"}
                        </button>

                        {wizardEventIds.length > 0 && (
                          <button
                            type="button"
                            disabled={wizardRegistering}
                            onClick={() =>
                              handleWizardRegister({ openProfileAfter: false })
                            }
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
                          >
                            {wizardRegistering ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Check size={14} />
                            )}
                            Register ({wizardEventIds.length}) · ₹
                            {wizardTotalFee}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- PARTICIPANT REGISTRATIONS DRAWER ---------------- */}
      <AnimatePresence>
        {regDrawer.open && regDrawer.participant && (
          <div className="fixed inset-0 z-[120] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() =>
                setRegDrawer((p) => ({ ...p, open: false, participant: null }))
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
                    {regDrawer.participant.name}
                  </h3>
                  <p className="font-mono-meta text-xs text-muted-foreground">
                    Roll {regDrawer.participant.rollNumber} · Age{" "}
                    {regDrawer.participant.age} ·{" "}
                    {regDrawer.ageGroup
                      ? `Matched Group: ${regDrawer.ageGroup.name} (${regDrawer.ageGroup.minAge}–${regDrawer.ageGroup.maxAge}y)`
                      : "No matching active age group"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRegDrawer((p) => ({
                      ...p,
                      open: false,
                      participant: null,
                    }))
                  }
                  className="p-2 rounded-xl hover:bg-muted text-muted-foreground cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                {regDrawer.loading ? (
                  <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 size={18} className="animate-spin text-primary" />
                    Loading eligible events &amp; registrations...
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      <h4 className="font-mono-meta text-xs uppercase tracking-wider text-muted-foreground">
                        Registered Events ({regDrawer.registrations.length})
                      </h4>

                      {regDrawer.registrations.length === 0 ? (
                        <p className="text-xs text-muted-foreground rounded-xl border border-dashed border-border p-4 text-center">
                          Not registered for any events yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {regDrawer.registrations.map((reg) => {
                            const ev =
                              typeof reg.event === "object" ? reg.event : null;
                            const slot =
                              ev && typeof ev.roomSlot === "object"
                                ? ev.roomSlot
                                : null;
                            const isCancelling = cancellingId === reg._id;

                            return (
                              <div
                                key={reg._id}
                                className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-foreground truncate">
                                    {ev?.name || "Registered Event"}
                                  </p>
                                  <p className="font-mono-meta text-[11px] text-muted-foreground mt-0.5">
                                    {slot?.date
                                      ? formatDatePretty(slot.date)
                                      : ""}
                                    {slot
                                      ? ` · ${formatSlotRange(
                                          slot.startMinute,
                                          slot.endMinute,
                                        )}`
                                      : ""}
                                    {reg.marks !== null &&
                                    reg.marks !== undefined
                                      ? ` · Marks: ${reg.marks}/${
                                          ev?.fullMarks ?? "--"
                                        }`
                                      : ""}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  disabled={isCancelling}
                                  onClick={() =>
                                    handleCancelRegistration(reg._id)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                                >
                                  {isCancelling ? (
                                    <Loader2
                                      size={13}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <XCircle size={13} />
                                  )}
                                  Cancel
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-mono-meta text-xs uppercase tracking-wider text-muted-foreground">
                        Available Events for Age {regDrawer.participant.age}
                      </h4>

                      {!regDrawer.ageGroup ? (
                        <div className="rounded-xl status-warning p-4 flex items-start gap-2.5 text-xs">
                          <AlertCircle size={16} className="shrink-0 mt-0.5" />
                          <span>
                            No active age group currently covers age{" "}
                            <strong>{regDrawer.participant.age}</strong>.
                          </span>
                        </div>
                      ) : regDrawer.availableEvents.length === 0 ? (
                        <p className="text-xs text-muted-foreground rounded-xl border border-dashed border-border p-4 text-center">
                          No scheduled events currently available for{" "}
                          {regDrawer.ageGroup.name}.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {regDrawer.availableEvents.map((ev) => {
                            const alreadyIn = registeredEventIdSet.has(ev._id);
                            const checked = selectedEventIds.includes(ev._id);
                            const slot =
                              typeof ev.roomSlot === "object"
                                ? ev.roomSlot
                                : null;
                            const room =
                              slot && typeof slot.room === "object"
                                ? slot.room
                                : null;

                            return (
                              <label
                                key={ev._id}
                                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                                  alreadyIn
                                    ? "bg-muted/30 border-border opacity-60 cursor-not-allowed"
                                    : checked
                                      ? "bg-primary/[0.07] border-primary cursor-pointer"
                                      : "bg-background border-border hover:border-primary/40 cursor-pointer"
                                }`}
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <input
                                    type="checkbox"
                                    disabled={alreadyIn}
                                    checked={alreadyIn || checked}
                                    onChange={() => toggleSelectEvent(ev._id)}
                                    className="mt-1 accent-primary rounded"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-medium text-foreground truncate">
                                        {ev.name}
                                      </p>
                                      {alreadyIn && (
                                        <span className="px-2 py-0.5 rounded-full status-success text-[10px] font-mono-meta">
                                          Enrolled
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-mono-meta text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                                      <Clock size={11} />
                                      {room?.name ? `${room.name} · ` : ""}
                                      {slot?.date
                                        ? formatDatePretty(slot.date)
                                        : ""}
                                      {slot
                                        ? ` · ${formatSlotRange(
                                            slot.startMinute,
                                            slot.endMinute,
                                          )}`
                                        : ""}
                                    </p>
                                  </div>
                                </div>

                                <span className="font-mono-meta text-xs font-semibold text-foreground inline-flex items-center gap-0.5 shrink-0">
                                  <IndianRupee
                                    size={12}
                                    className="text-primary"
                                  />
                                  {ev.joiningFee}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {selectedEventIds.length > 0 && (
                <div className="px-6 py-4 border-t border-border bg-muted/25 flex items-center justify-between gap-4 shrink-0">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Selected: <strong>{selectedEventIds.length}</strong>{" "}
                      event(s)
                    </p>
                    <p className="font-display text-base font-semibold text-foreground">
                      Total Fee: ₹{estimatedFee}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={registering}
                    onClick={handleRegisterSelected}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    {registering ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} />
                    )}
                    Confirm Registration
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ParticipantsPage;
