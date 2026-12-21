import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Edit3,
  Save,
  X,
  ZoomIn,
  Shield,
  Mail,
  Phone,
  MapPin,
  Hash,
  BookOpen,
  GraduationCap,
  Calendar,
  Flag,
  UserCheck,
  Clock,
  FileText,
  Check,
  Trash2,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Printer,
  Download,
  Image as ImageIcon,
  School,
  UsersRound,
  IndianRupee,
  CalendarPlus,
  XCircle,
  Trophy,
  AlertCircle,
  Loader2,
  DoorOpen,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import { Helmet } from "react-helmet-async";

import useAuthStore from "../stores/useAuthStore";
import useUserStore from "../stores/useUserStore";
import useBatchStore from "../stores/useBatchStore";
import useClassStore from "../stores/useClassStore";
import useEventManagementStore from "../stores/useEventManagementStore";
import { useOnReconnect } from "../hooks/useOnReconnect";
import BackButton from "../components/UI/Button";
import DeleteConfirmModal from "../components/UI/DeleteConfirmModal";
import { COUNTRIES } from "../util/Countries";
import { getStudentId } from "../util/getStudentId";
import { generateSlug } from "../util/generateSlug";
import {
  formatDatePretty,
  formatSlotRange,
  buildDiffPayload,
  getId,
  EVENT_STATUS_STYLES,
} from "../util/eventTimeUtils";
import { Image } from "../assets/Image";
import instituteLogo from "../assets/IK Final Logo.png";
import instituteStamp from "../assets/IK Stamp.jpg.jpeg";
import instituteSignature from "../assets/IKGeneral Signature.jpg.jpeg";
import { api } from "../api/api";
import {
  canTeacherAccessStudent,
  filterBatchesForTeacher,
} from "../util/teacherAccessControl";

const ALLOWED_PARTICIPANT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
const MAX_PARTICIPANT_IMAGE_BYTES = 5 * 1024 * 1024;
const ASSIGNED_ITEMS_LIMIT = 6;

const getParticipantPhotoSrc = (record) =>
  record?.photo?.url ||
  (typeof record?.photo === "string" ? record.photo : "") ||
  record?.photoUrl ||
  "";

// Converts names like "MRIDANKO GHOSH" -> "Mridanko Ghosh" so Tangerine cursive renders legibly
const toScriptTitleCase = (value = "") =>
  String(value || "")
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split(".")
        .map((part) =>
          part
            ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
            : "",
        )
        .join("."),
    )
    .join(" ");

// --- Dynamic Avatar Placeholder Component ---
const AvatarPlaceholder = ({ name, className = "", size = "large" }) => {
  const gradients = [
    "bg-gradient-to-br from-pink-500 to-orange-400",
    "bg-gradient-to-br from-purple-500 to-indigo-500",
    "bg-gradient-to-br from-blue-500 to-cyan-500",
    "bg-gradient-to-br from-emerald-500 to-teal-400",
    "bg-gradient-to-br from-rose-500 to-red-500",
    "bg-gradient-to-br from-amber-500 to-pink-500",
  ];

  let hash = 0;
  const safeName = name || "User";
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }

  const bg = gradients[Math.abs(hash) % gradients.length];
  const initials = safeName.substring(0, 2).toUpperCase();
  const fontSize = size === "large" ? "text-4xl" : "text-xl";

  return (
    <div
      className={`flex items-center justify-center text-white font-bold tracking-wider shadow-inner ${bg} ${className} ${fontSize}`}
    >
      {initials}
    </div>
  );
};

// --- Reusable InfoRow Component ---
const InfoRow = ({ icon: Icon, label, value, alignTop = false }) => (
  <div
    className={`flex flex-col sm:flex-row ${
      alignTop ? "sm:items-start" : "sm:items-center"
    } gap-2 sm:gap-4 p-3 sm:p-4 hover:bg-muted/30 transition-colors border-b border-border/50 last:border-0`}
  >
    <div className="flex items-center gap-3 w-full sm:w-1/3 shrink-0">
      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-primary/10 text-primary">
        {Icon && <Icon size={16} />}
      </div>
      <p className="text-xs sm:text-sm font-medium text-muted-foreground capitalize tracking-wider">
        {label}
      </p>
    </div>
    <div className="sm:w-2/3 pl-11 sm:pl-0 min-w-0">
      {typeof value === "string" || typeof value === "number" ? (
        <p className="text-sm sm:text-base font-semibold text-foreground break-words">
          {value !== "" && value !== null && value !== undefined
            ? value
            : "Not Provided"}
        </p>
      ) : (
        value || (
          <p className="text-sm sm:text-base font-semibold text-foreground">
            Not Provided
          </p>
        )
      )}
    </div>
  </div>
);

// --- Expandable Tag List for Teacher Assigned Courses & Batches (> 6 items) ---
const ExpandableTagList = ({
  items = [],
  limit = ASSIGNED_ITEMS_LIMIT,
  renderItem,
  emptyText = "None",
  accentClass = "text-primary bg-primary/10 hover:bg-primary/20 border-primary/20",
}) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [items.length]);

  if (!items || items.length === 0) {
    return (
      <p className="text-sm sm:text-base font-semibold text-foreground">
        {emptyText}
      </p>
    );
  }

  const hasMore = items.length > limit;
  const visibleItems = expanded ? items : items.slice(0, limit);
  const hiddenCount = items.length - limit;

  return (
    <div className="space-y-2.5">
      <motion.div layout className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {visibleItems.map((item, idx) => (
            <motion.div
              key={item?.key || item?._id || idx}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.16 }}
            >
              {renderItem(item, idx)}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {hasMore && (
        <div className="flex items-center gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${accentClass}`}
          >
            {expanded ? (
              <>
                Show less <ChevronUp size={13} />
              </>
            ) : (
              <>
                See more (+{hiddenCount}) <ChevronDown size={13} />
              </>
            )}
          </button>
          <span className="text-[11px] text-muted-foreground font-mono-meta">
            Showing {visibleItems.length} of {items.length}
          </span>
        </div>
      )}
    </div>
  );
};

// --- Print Preview Modal Component (With PNG Download & PDF Print) ---
const PrintPreviewModal = ({ html, title, onClose }) => {
  const iframeRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePrint = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow.focus();
      iframeRef.current.contentWindow.print();
    }
  };

  const handleDownloadPNG = () => {
    if (iframeRef.current && iframeRef.current.contentWindow.downloadAsImage) {
      setIsDownloading(true);
      const filename = (title || "document")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();
      iframeRef.current.contentWindow
        .downloadAsImage(filename)
        .then(() => setIsDownloading(false))
        .catch(() => {
          setIsDownloading(false);
          toast.error(
            "Failed to generate image. Please try printing to PDF instead.",
          );
        });
    } else {
      toast.error("Download script is still loading, please wait a second.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-card w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-border bg-muted/30 gap-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Printer size={20} className="text-primary" />{" "}
            {title || "Print Preview"}
          </h3>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={handleDownloadPNG}
              disabled={isDownloading}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold transition-all active:scale-95 shadow-sm disabled:opacity-70 cursor-pointer"
            >
              <ImageIcon size={16} />{" "}
              {isDownloading ? "Generating..." : "Download PNG"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 bg-primary hover:opacity-90 text-primary-foreground px-4 py-2 rounded-lg font-semibold transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              <Download size={16} /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-muted text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-gray-500/10 p-2 sm:p-4 overflow-hidden relative">
          <iframe
            ref={iframeRef}
            srcDoc={html}
            className="w-full h-full bg-white rounded-xl shadow-inner border-0"
            title="Print Preview"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

const ProfilePage = () => {
  const { username } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Detect /participants/profile/:username mode
  const isParticipantRoute = useMemo(
    () =>
      location.pathname.startsWith("/participants/profile") ||
      Boolean(location.state?.participantId),
    [location.pathname, location.state?.participantId],
  );

  // Route State & Auth
  const targetParticipantId = location.state?.participantId;
  const targetParticipantData = location.state?.participantData;

  const targetUserId =
    location.state?.userId ||
    location.state?.studentId ||
    location.state?.teacherId;
  const targetUserData =
    location.state?.userData ||
    location.state?.studentData ||
    location.state?.teacherData;

  const loggedInUser = useAuthStore((state) => state.user);
  const loggedInUserRole = useAuthStore((state) => state.userRole);

  const activeUserId = useMemo(
    () => targetUserId || loggedInUser?._id,
    [targetUserId, loggedInUser?._id],
  );
  const isSelf = !isParticipantRoute && activeUserId === loggedInUser?._id;
  const isAdmin =
    loggedInUser?.role === "Admin" ||
    loggedInUser?.role?.toLowerCase() === "admin";
  const isLoggedInTeacher =
    loggedInUser?.role?.toLowerCase() === "teacher" ||
    loggedInUserRole?.toLowerCase() === "teacher";

  // LMS ZUSTAND STORES
  const getUserById = useUserStore((state) => state.getUserById);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);
  const isUserUpdating = useUserStore((state) => state.isLoading);

  const { batches, fetchBatches } = useBatchStore();
  const { allClass, getClasses, getMainClassById, getStudentProgress } =
    useClassStore();

  // EVENT MANAGEMENT STORE (With Caching)
  const storedParticipants = useEventManagementStore((s) => s.participants);
  const participantDetailsCache = useEventManagementStore(
    (s) => s.participantDetailsCache,
  );
  const participantEventsCache = useEventManagementStore(
    (s) => s.participantEventsCache,
  );
  const fetchParticipants = useEventManagementStore((s) => s.fetchParticipants);
  const fetchParticipantById = useEventManagementStore(
    (s) => s.fetchParticipantById,
  );
  const fetchParticipantProfileBundle = useEventManagementStore(
    (s) => s.fetchParticipantProfileBundle,
  );
  const updateParticipant = useEventManagementStore((s) => s.updateParticipant);
  const deleteParticipant = useEventManagementStore((s) => s.deleteParticipant);
  const registerParticipantForEvents = useEventManagementStore(
    (s) => s.registerParticipantForEvents,
  );
  const cancelParticipantRegistration = useEventManagementStore(
    (s) => s.cancelParticipantRegistration,
  );
  const invalidateParticipantCache = useEventManagementStore(
    (s) => s.invalidateParticipantCache,
  );

  // Local State
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const [showProgress, setShowProgress] = useState(true);
  const [showBatches, setShowBatches] = useState(true);
  const [showDocuments, setShowDocuments] = useState(true);
  const [feeHistories, setFeeHistories] = useState({});
  const [feeReceiptLoading, setFeeReceiptLoading] = useState(false);

  // Participant-Specific States
  const [participantAgeGroup, setParticipantAgeGroup] = useState(null);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [participantEventsLoading, setParticipantEventsLoading] =
    useState(false);
  const [showRegisteredEvents, setShowRegisteredEvents] = useState(true);
  const [showEligibleEvents, setShowEligibleEvents] = useState(true);
  const [selectedEventIds, setSelectedEventIds] = useState([]);
  const [isRegisteringEvents, setIsRegisteringEvents] = useState(false);
  const [cancellingRegId, setCancellingRegId] = useState(null);
  const [isParticipantUpdating, setIsParticipantUpdating] = useState(false);

  // Modals & Viewers
  const [activeDocument, setActiveDocument] = useState(null);
  const [showProfilePicModal, setShowProfilePicModal] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Print Preview States
  const [previewHtml, setPreviewHtml] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");

  // Student Progress & Certificate States
  const [detailedProgress, setDetailedProgress] = useState({});
  const [loadingProgress, setLoadingProgress] = useState({});
  const [certificateCourse, setCertificateCourse] = useState(null);
  const [certificateGrade, setCertificateGrade] = useState("");

  // Edit Form State
  const [formData, setFormData] = useState({});
  const [newProfilePic, setNewProfilePic] = useState(null);
  const [newProfilePreview, setNewProfilePreview] = useState(null);
  const [newDocuments, setNewDocuments] = useState([]);
  const [existingDocuments, setExistingDocuments] = useState([]);

  // Role Logic Memoized
  const targetRole = useMemo(() => {
    if (isParticipantRoute) return "Participant";
    return profileData?.role || targetUserData?.role || "Student";
  }, [isParticipantRoute, profileData?.role, targetUserData?.role]);

  const isTargetAdmin =
    !isParticipantRoute &&
    (targetRole === "Admin" || targetRole?.toLowerCase() === "admin");
  const isTargetTeacher =
    !isParticipantRoute &&
    (targetRole === "Teacher" || targetRole?.toLowerCase() === "teacher");
  const isTargetStudent =
    !isParticipantRoute && !isTargetAdmin && !isTargetTeacher;

  const canEdit = isParticipantRoute
    ? isAdmin || isLoggedInTeacher
    : isAdmin || (isTargetTeacher && isSelf);

  const canDelete = isParticipantRoute
    ? isAdmin || isLoggedInTeacher
    : isAdmin && !isSelf;

  const isUpdating = isParticipantRoute
    ? isParticipantUpdating
    : isUserUpdating;

  // Shared Safe Helpers
  const formatDate = useCallback((dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }, []);

  const escapeHtml = useCallback(
    (value = "") =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;"),
    [],
  );

  const getAbsoluteUrl = useCallback((path) => {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    return window.location.origin + (path.startsWith("/") ? path : `/${path}`);
  }, []);

  // Reset edit/selection state cleanly when switching profile routes
  useEffect(() => {
    setIsEditing(false);
    setSelectedEventIds([]);
    setPreviewHtml(null);
    setShowDeleteModal(false);
  }, [isParticipantRoute, targetParticipantId, username, activeUserId]);

  /* ==========================================================================
     PARTICIPANT MODE — CACHE-FIRST LOADING & EVENT REGISTRATION
  ========================================================================== */
  const hydrateParticipantEvents = useCallback(
    async (participantId, { force = false } = {}) => {
      if (!participantId) return;

      const cachedBundle = participantEventsCache?.[participantId];
      if (!force && cachedBundle) {
        setParticipantAgeGroup(cachedBundle.ageGroup);
        setAvailableEvents(cachedBundle.availableEvents);
        setRegistrations(cachedBundle.registrations);
      } else {
        setParticipantEventsLoading(true);
      }

      try {
        const bundle = await fetchParticipantProfileBundle(participantId, {
          force,
          silent: Boolean(cachedBundle),
        });
        setParticipantAgeGroup(bundle.ageGroup);
        setAvailableEvents(bundle.availableEvents);
        setRegistrations(bundle.registrations);
      } catch (err) {
        if (!cachedBundle) {
          toast.error(err?.userMessage || "Failed to load participant events");
        }
      } finally {
        setParticipantEventsLoading(false);
      }
    },
    [participantEventsCache, fetchParticipantProfileBundle],
  );

  const loadParticipantProfile = useCallback(
    async ({ force = false } = {}) => {
      if (!isParticipantRoute) return;

      let resolvedId = targetParticipantId;
      let cachedRecord =
        (targetParticipantData &&
        (!resolvedId || targetParticipantData._id === resolvedId)
          ? targetParticipantData
          : null) ||
        (resolvedId ? participantDetailsCache?.[resolvedId]?.data : null) ||
        (resolvedId
          ? storedParticipants.find((p) => p._id === resolvedId)
          : null);

      if (!resolvedId && username) {
        const fromList = storedParticipants.find(
          (p) => generateSlug(p.name || "") === decodeURIComponent(username),
        );
        if (fromList) {
          resolvedId = fromList._id;
          cachedRecord =
            participantDetailsCache?.[fromList._id]?.data || fromList;
        }
      }

      if (cachedRecord) {
        setProfileData(cachedRecord);
        setFormData({
          name: cachedRecord.name || "",
          fatherName: cachedRecord.fatherName || "",
          address: cachedRecord.address || "",
          school: cachedRecord.school || "",
          className: cachedRecord.className || "",
          age: String(cachedRecord.age ?? ""),
          rollNumber: cachedRecord.rollNumber || "",
        });
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      try {
        if (!resolvedId && username) {
          const list = await fetchParticipants({}, { silent: true });
          const matched = list.find(
            (p) => generateSlug(p.name || "") === decodeURIComponent(username),
          );
          resolvedId = matched?._id;
        }

        if (!resolvedId) {
          toast.error("Participant profile not found");
          navigate("/eventmanagement/participants", { replace: true });
          return;
        }

        const fresh = await fetchParticipantById(resolvedId, {
          force,
          silent: Boolean(cachedRecord),
        });

        if (fresh) {
          setProfileData(fresh);
          setFormData({
            name: fresh.name || "",
            fatherName: fresh.fatherName || "",
            address: fresh.address || "",
            school: fresh.school || "",
            className: fresh.className || "",
            age: String(fresh.age ?? ""),
            rollNumber: fresh.rollNumber || "",
          });
          await hydrateParticipantEvents(fresh._id, { force });
        }
      } catch (err) {
        if (!cachedRecord) {
          toast.error(err?.userMessage || "Failed to load participant profile");
          navigate("/eventmanagement/participants", { replace: true });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      isParticipantRoute,
      targetParticipantId,
      targetParticipantData,
      username,
      storedParticipants,
      participantDetailsCache,
      fetchParticipants,
      fetchParticipantById,
      hydrateParticipantEvents,
      navigate,
    ],
  );

  useEffect(() => {
    if (isParticipantRoute) {
      loadParticipantProfile({ force: false });
    }
  }, [isParticipantRoute, targetParticipantId, username]);

  useOnReconnect(() => loadParticipantProfile({ force: true }), {
    enabled: isParticipantRoute,
  });

  const registeredEventIds = useMemo(
    () => new Set(registrations.map((r) => getId(r.event))),
    [registrations],
  );

  const selectableEvents = useMemo(
    () => availableEvents.filter((ev) => !registeredEventIds.has(ev._id)),
    [availableEvents, registeredEventIds],
  );

  const totalRegisteredFee = useMemo(
    () =>
      registrations.reduce(
        (sum, r) => sum + Number(r.joiningFee ?? r.event?.joiningFee ?? 0),
        0,
      ),
    [registrations],
  );

  const selectedFeeTotal = useMemo(
    () =>
      selectableEvents
        .filter((ev) => selectedEventIds.includes(ev._id))
        .reduce((sum, ev) => sum + Number(ev.joiningFee || 0), 0),
    [selectableEvents, selectedEventIds],
  );

  const toggleSelectEvent = (eventId) => {
    setSelectedEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  const handleRegisterSelectedEvents = async () => {
    if (!profileData?._id || selectedEventIds.length === 0) return;
    setIsRegisteringEvents(true);
    try {
      const res = await registerParticipantForEvents(
        profileData._id,
        selectedEventIds,
      );
      toast.success(
        `Registered for ${selectedEventIds.length} event(s) · Total Fee: ₹${
          res?.totalFee ?? selectedFeeTotal
        }`,
      );
      setSelectedEventIds([]);
      await hydrateParticipantEvents(profileData._id, { force: true });
    } catch (err) {
      toast.error(
        err?.userMessage ||
          "Registration failed (check for overlapping event times)",
      );
    } finally {
      setIsRegisteringEvents(false);
    }
  };

  const handleCancelParticipantReg = async (regId) => {
    if (!profileData?._id) return;
    if (!window.confirm("Cancel this event registration?")) return;
    setCancellingRegId(regId);
    try {
      await cancelParticipantRegistration(profileData._id, regId);
      toast.success("Registration cancelled");
      await hydrateParticipantEvents(profileData._id, { force: true });
    } catch (err) {
      toast.error(err?.userMessage || "Failed to cancel registration");
    } finally {
      setCancellingRegId(null);
    }
  };

  /* ==========================================================================
     LMS USER MODE — EXISTING LOGIC (Preserved with store caching)
  ========================================================================== */
  useEffect(() => {
    if (isParticipantRoute) return;
    if (!batches?.length) fetchBatches();
    if (!allClass?.length) getClasses();
  }, [
    isParticipantRoute,
    batches?.length,
    allClass?.length,
    fetchBatches,
    getClasses,
  ]);

  useEffect(() => {
    if (isParticipantRoute) return;

    if (!activeUserId) {
      navigate("/");
      return;
    }

    if (loggedInUserRole === "Teacher" && !isSelf) {
      if (targetUserData?.role === "Teacher" || targetRole === "Teacher") {
        toast.error("You cannot view other teachers' profiles");
        navigate("/access-denied");
        return;
      }

      if (batches.length > 0) {
        const teacherBatchesList = filterBatchesForTeacher(
          batches,
          loggedInUser?.batches || [],
          loggedInUserRole,
          loggedInUser?.email,
          loggedInUser?._id,
        );
        const canAccess = canTeacherAccessStudent(
          activeUserId,
          teacherBatchesList,
          loggedInUserRole,
        );
        if (!canAccess) {
          toast.error("You can only view students from your assigned batches");
          navigate("/access-denied");
          return;
        }
      }
    }

    let isMounted = true;

    const loadProfileData = async () => {
      let currentData = null;
      if (isSelf) {
        currentData = loggedInUser;
      } else if (targetUserData && targetUserData._id === activeUserId) {
        currentData = targetUserData;
      }

      if (currentData) {
        setProfileData(currentData);
        setFormData(currentData);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      try {
        const response = await getUserById(activeUserId);
        const freshData =
          response?.data?.user || response?.user || response?.data || response;

        if (isMounted && freshData && freshData._id) {
          setProfileData(freshData);
          setFormData(freshData);

          if (
            (!freshData.role || freshData.role.toLowerCase() === "student") &&
            Array.isArray(freshData.mainClasses) &&
            freshData.mainClasses.length > 0
          ) {
            const populatedClasses = await Promise.all(
              freshData.mainClasses.map(async (mainClass) => {
                const classId =
                  typeof mainClass === "string" ? mainClass : mainClass._id;
                if (classId && getMainClassById) {
                  try {
                    const res = await getMainClassById(classId);
                    const classData =
                      res?.mainClass || res?.data?.mainClass || res;
                    const progressList =
                      res?.studentsProgress ||
                      res?.data?.studentsProgress ||
                      classData?.studentsProgress ||
                      [];
                    const studentProg = progressList.find(
                      (p) =>
                        p.student?._id === freshData._id ||
                        p.student === freshData._id,
                    );

                    if (studentProg && isMounted) {
                      setDetailedProgress((prev) => ({
                        ...prev,
                        [classId]: studentProg,
                      }));
                    }
                    return classData || mainClass;
                  } catch {
                    return mainClass;
                  }
                }
                return mainClass;
              }),
            );
            if (isMounted) {
              setProfileData((prev) => ({
                ...prev,
                mainClasses: populatedClasses,
              }));
              setFormData((prev) => ({
                ...prev,
                mainClasses: populatedClasses,
              }));
            }
          }
        }
      } catch {
        if (!currentData && isMounted) {
          toast.error("Failed to load profile data");
          navigate("/");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadProfileData();
    return () => {
      isMounted = false;
    };
  }, [
    isParticipantRoute,
    activeUserId,
    isSelf,
    loggedInUser,
    navigate,
    getUserById,
    batches,
    loggedInUserRole,
    targetRole,
    targetUserData,
    getMainClassById,
  ]);

  // Student Fee History Fetch
  useEffect(() => {
    if (isParticipantRoute || !profileData?._id || !isTargetStudent) return;
    let active = true;
    const courses = (profileData.mainClasses || []).filter(
      (course) =>
        course && typeof course === "object" && (course._id || course.id),
    );
    if (!courses.length) {
      setFeeHistories({});
      return;
    }
    setFeeReceiptLoading(true);
    Promise.all(
      courses.map(async (course) => {
        const id = course._id || course.id;
        try {
          const response = await api.get(
            `/fees/history/${id}/${profileData._id}`,
          );
          const raw = response.data;
          const payload = raw?.data || raw || {};
          const history = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.data)
              ? raw.data
              : payload.fees ||
                payload.feeHistory ||
                payload.history ||
                payload.payments ||
                [];
          return [String(id), Array.isArray(history) ? history : []];
        } catch {
          return [String(id), []];
        }
      }),
    )
      .then((entries) => {
        if (active) setFeeHistories(Object.fromEntries(entries));
      })
      .finally(() => {
        if (active) setFeeReceiptLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    isParticipantRoute,
    profileData?._id,
    profileData?.mainClasses,
    isTargetStudent,
  ]);

  /* ==========================================================================
     SHARED EDIT / DELETE / PROGRESS HANDLERS
  ========================================================================== */
  const toggleProgressCheckbox = useCallback(
    async (mainClassId, field) => {
      if (!isAdmin) {
        toast.error("Only Administrators can modify student progress.");
        return;
      }

      const classIdStr =
        typeof mainClassId === "string" ? mainClassId : mainClassId._id;
      const progRecord = detailedProgress[classIdStr];

      if (!progRecord || !progRecord._id) {
        toast.error(
          "Progress record not found. Ensure the student is properly enrolled.",
        );
        return;
      }

      const studentBatchId = progRecord._id;
      const newValue = !progRecord[field];

      setLoadingProgress((prev) => ({
        ...prev,
        [`${classIdStr}_${field}`]: true,
      }));

      try {
        await getStudentProgress(studentBatchId, { [field]: newValue });
        setDetailedProgress((prev) => ({
          ...prev,
          [classIdStr]: { ...prev[classIdStr], [field]: newValue },
        }));
        toast.success(
          `${
            field === "batchcompletion"
              ? "Course"
              : field === "examcompletion"
                ? "Exam"
                : "Certificate"
          } status updated!`,
        );
      } catch {
        toast.error("Error updating progress. Please try again.");
      } finally {
        setLoadingProgress((prev) => ({
          ...prev,
          [`${classIdStr}_${field}`]: false,
        }));
      }
    },
    [detailedProgress, getStudentProgress, isAdmin],
  );

  const cleanupPreviews = useCallback(() => {
    if (newProfilePreview) URL.revokeObjectURL(newProfilePreview);
    newDocuments.forEach((doc) => URL.revokeObjectURL(doc.previewUrl));
  }, [newProfilePreview, newDocuments]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
    if (isParticipantRoute) {
      setFormData({
        name: profileData?.name || "",
        fatherName: profileData?.fatherName || "",
        address: profileData?.address || "",
        school: profileData?.school || "",
        className: profileData?.className || "",
        age: String(profileData?.age ?? ""),
        rollNumber: profileData?.rollNumber || "",
      });
    } else {
      setExistingDocuments(profileData?.documents || []);
    }
  }, [isParticipantRoute, profileData]);

  const cancelEdit = useCallback(() => {
    setIsEditing(false);
    setFormData(profileData || {});
    cleanupPreviews();
    setNewProfilePic(null);
    setNewProfilePreview(null);
    setNewDocuments([]);
    setExistingDocuments([]);
  }, [profileData, cleanupPreviews]);

  useEffect(() => {
    if (!isEditing) return;
    const handlePopState = () => cancelEdit();
    window.history.pushState({ profileEdit: true }, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isEditing, cancelEdit]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    if (name === "phone" || name === "adhar") {
      const onlyNumbers = value.replace(/\D/g, "");
      const maxLength = name === "phone" ? 10 : 12;
      if (onlyNumbers.length <= maxLength) {
        setFormData((prev) => ({ ...prev, [name]: onlyNumbers }));
      }
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (isParticipantRoute) {
        if (!ALLOWED_PARTICIPANT_IMAGE_TYPES.includes(file.type)) {
          toast.error("Only JPG, PNG, and WEBP images are allowed.");
          return;
        }
        if (file.size > MAX_PARTICIPANT_IMAGE_BYTES) {
          toast.error("Photo must be 5 MB or smaller.");
          return;
        }
      } else if (
        !["image/jpeg", "image/png", "image/jpg"].includes(file.type)
      ) {
        toast.error("Only JPG and PNG images are allowed.");
        return;
      }

      if (newProfilePreview) URL.revokeObjectURL(newProfilePreview);
      setNewProfilePic(file);
      setNewProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleDocChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = [];
    files.forEach((file) => {
      if (["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
        validFiles.push({
          id: Math.random().toString(36).substring(7),
          file,
          previewUrl: URL.createObjectURL(file),
        });
      } else {
        toast.error(`Skipped ${file.name}: Only JPG/PNG allowed.`);
      }
    });
    setNewDocuments((prev) => [...prev, ...validFiles]);
    e.target.value = null;
  };

  const removeNewDocument = (idToRemove) => {
    setNewDocuments((prev) => {
      const docToRemove = prev.find((d) => d.id === idToRemove);
      if (docToRemove) URL.revokeObjectURL(docToRemove.previewUrl);
      return prev.filter((d) => d.id !== idToRemove);
    });
  };

  const removeExistingDocument = (urlToRemove) => {
    setExistingDocuments((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!canEdit) {
      setIsEditing(false);
      return toast.error(
        "Access denied. Only authorized staff can edit profiles.",
      );
    }

    // Participant Update Path
    if (isParticipantRoute) {
      const ageNum = parseInt(formData.age, 10);
      if (!formData.name || formData.name.trim().length < 2) {
        return toast.error("Please enter a valid participant name.");
      }
      if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        return toast.error("Age must be an integer between 0 and 120.");
      }

      const cleaned = {
        name: formData.name.trim(),
        fatherName: (formData.fatherName || "").trim(),
        address: (formData.address || "").trim(),
        school: (formData.school || "").trim(),
        className: (formData.className || "").trim(),
        age: ageNum,
        rollNumber: (formData.rollNumber || "").trim(),
      };

      const diff = buildDiffPayload(
        {
          name: profileData.name,
          fatherName: profileData.fatherName,
          address: profileData.address,
          school: profileData.school,
          className: profileData.className,
          age: profileData.age,
          rollNumber: profileData.rollNumber,
        },
        cleaned,
      );

      if (Object.keys(diff).length === 0 && !newProfilePic) {
        toast("No changes to save");
        cancelEdit();
        return;
      }

      setIsParticipantUpdating(true);
      try {
        let payload = diff;
        if (newProfilePic) {
          const fd = new FormData();
          Object.entries(diff).forEach(([k, v]) => fd.append(k, String(v)));
          fd.append("photo", newProfilePic);
          payload = fd;
        }

        const updated = await updateParticipant(profileData._id, payload);
        setProfileData(updated);
        toast.success("Participant profile updated!");
        cleanupPreviews();
        setIsEditing(false);
        setNewProfilePic(null);
        setNewProfilePreview(null);

        const nextSlug = generateSlug(updated.name || "participant");
        navigate(`/participants/profile/${nextSlug}`, {
          replace: true,
          state: { participantId: updated._id, participantData: updated },
        });

        if (diff.age !== undefined) {
          await hydrateParticipantEvents(updated._id, { force: true });
        }
      } catch (err) {
        toast.error(err?.userMessage || "Failed to update participant profile");
      } finally {
        setIsParticipantUpdating(false);
      }
      return;
    }

    // LMS User Update Path
    if (!formData.name || formData.name.trim().length < 3) {
      return toast.error("Please enter a valid full name (min 3 chars).");
    }
    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      return toast.error("Please enter a valid email address.");
    }
    if (formData.phone && formData.phone.length !== 10) {
      return toast.error("Phone number must be exactly 10 digits.");
    }
    if (isTargetStudent && formData.adhar && formData.adhar.length !== 12) {
      return toast.error("Aadhar number must be exactly 12 digits.");
    }

    const submitData = new FormData();
    Object.keys(formData).forEach((key) => {
      if (
        typeof formData[key] === "string" ||
        typeof formData[key] === "number"
      ) {
        submitData.append(key, formData[key]);
      }
    });

    if (formData.fatherName) {
      submitData.append("fathersName", formData.fatherName);
    }

    if (newProfilePic) submitData.append("profilePic", newProfilePic);

    if (isTargetStudent) {
      newDocuments.forEach((doc) => submitData.append("documents", doc.file));
      existingDocuments.forEach((url) =>
        submitData.append("retainedDocuments", url),
      );
    }

    try {
      const serverResponse = await updateUser(profileData._id, submitData);
      const freshUserData =
        serverResponse?.data?.user ||
        serverResponse?.user ||
        serverResponse?.data ||
        serverResponse;

      setProfileData(freshUserData);
      if (isSelf) useAuthStore.setState({ user: freshUserData });

      navigate(location.pathname, {
        replace: true,
        state: {
          ...location.state,
          userId: freshUserData._id,
          userData: freshUserData,
          studentData: isTargetStudent ? freshUserData : undefined,
          teacherData: isTargetTeacher ? freshUserData : undefined,
        },
      });

      toast.success("Profile updated successfully!");
      cleanupPreviews();
      setIsEditing(false);
      setNewProfilePic(null);
      setNewProfilePreview(null);
      setNewDocuments([]);
      setExistingDocuments([]);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update profile",
      );
    }
  };

  const confirmDeleteAction = async () => {
    if (!canDelete || !profileData?._id) return;
    setIsDeleting(true);
    try {
      if (isParticipantRoute) {
        await deleteParticipant(profileData._id);
        invalidateParticipantCache(profileData._id);
        toast.success("Participant deleted successfully.");
        setShowDeleteModal(false);
        navigate("/eventmanagement/participants", { replace: true });
      } else {
        await deleteUser(profileData._id);
        toast.success("User deleted successfully.");
        setShowDeleteModal(false);
        navigate(-1);
      }
    } catch (error) {
      toast.error(
        error?.userMessage ||
          error.response?.data?.message ||
          (isParticipantRoute
            ? "Cannot delete a participant with registrations"
            : "Failed to delete user"),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  /* ==========================================================================
     PRINT GENERATORS (Luxury Tangerine Typography + Unique Student QR Codes)
  ========================================================================== */
  const getMainClassName = useCallback(() => {
    const mainClass = profileData?.mainClasses?.[0];
    if (!mainClass) return "DCA";
    return mainClass.name || mainClass.courseName || mainClass.title || "DCA";
  }, [profileData]);

  const getBatchName = useCallback(() => {
    const batch = profileData?.batches?.[0];
    if (!batch) return "Computer";
    return batch.name || batch.batchName || "Computer";
  }, [profileData]);

  // --- Participant Entry Slip ---
  const handlePrintParticipantEntrySlip = () => {
    if (!profileData) return;
    const photoUrl = getAbsoluteUrl(getParticipantPhotoSrc(profileData));
    const logoUrl = getAbsoluteUrl(instituteLogo || Image.Logo || "");

    const rowsHtml =
      registrations
        .map((reg, idx) => {
          const ev = typeof reg.event === "object" ? reg.event : {};
          const slot = typeof ev.roomSlot === "object" ? ev.roomSlot : null;
          const room = slot && typeof slot.room === "object" ? slot.room : null;
          return `
            <tr>
              <td>${idx + 1}</td>
              <td><strong>${escapeHtml(ev.name || "Event")}</strong></td>
              <td>${escapeHtml(room?.name || "--")}</td>
              <td>${escapeHtml(slot?.date ? formatDatePretty(slot.date) : "--")}</td>
              <td>${escapeHtml(
                slot ? formatSlotRange(slot.startMinute, slot.endMinute) : "--",
              )}</td>
              <td>₹${escapeHtml(reg.joiningFee ?? ev.joiningFee ?? 0)}</td>
              <td>${
                reg.marks !== null && reg.marks !== undefined
                  ? `${escapeHtml(reg.marks)} / ${escapeHtml(ev.fullMarks ?? "--")}`
                  : "Pending"
              }</td>
            </tr>`;
        })
        .join("") ||
      `<tr><td colspan="7" style="text-align:center;color:#7b8492;padding:16px;">No events registered yet.</td></tr>`;

    const html = `<!doctype html><html><head><meta charset="utf-8" />
      <title>Participant Entry Slip - ${escapeHtml(profileData.name)}</title>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      <style>
        *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        body{margin:0;padding:24px;background:#f3f5fa;font-family:Arial,sans-serif;color:#172033}
        #capture-area{max-width:820px;margin:0 auto;background:#fff;border-top:8px solid #4f46e5;border-radius:12px;padding:28px 32px;box-shadow:0 8px 30px rgba(15,23,42,.08)}
        .brand{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #e5e9f2;padding-bottom:16px;margin-bottom:20px}
        .brand-left{display:flex;align-items:center;gap:14px}
        .brand-logo{width:56px;height:56px;object-fit:contain}
        .brand h1{margin:0;font-size:19px;color:#172033;letter-spacing:.3px}
        .brand p{margin:3px 0 0;font-size:11px;color:#647087}
        .badge{background:#eef2ff;color:#3730a3;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:700}
        .profile-box{display:grid;grid-template-columns:1fr 1fr auto;gap:10px 20px;border:1px solid #e5e9f2;border-radius:10px;padding:16px;margin-bottom:20px;font-size:12px}
        .profile-box b{display:block;font-size:10px;text-transform:uppercase;color:#647087;margin-bottom:2px}
        .avatar{width:76px;height:86px;border-radius:8px;object-fit:cover;border:1px solid #e5e9f2;grid-column:3;grid-row:1/4;align-self:center}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th{background:#172033;color:#fff;text-align:left;padding:9px 10px;font-size:10px;text-transform:uppercase;letter-spacing:.5px}
        td{padding:9px 10px;border-bottom:1px solid #e5e9f2}
        tr:nth-child(even) td{background:#f8faff}
        .summary{display:flex;justify-content:flex-end;margin-top:16px}
        .total-box{background:#eef2ff;border:1px solid #c7d2fe;color:#172033;padding:10px 18px;border-radius:8px;font-size:13px;font-weight:700}
        @media print{body{background:#fff;padding:0}#capture-area{box-shadow:none;border-radius:0;max-width:100%}}
      </style></head><body>
      <div id="capture-area">
        <div class="brand">
          <div class="brand-left">
            ${logoUrl ? `<img class="brand-logo" crossorigin="anonymous" src="${escapeHtml(logoUrl)}" />` : ""}
            <div>
              <h1>INSTITUTE OF KNOWLEDGE</h1>
              <p>Lauhati, Baidyapara, Rajarhat, New Town, WB 700135 · +91-7278957733</p>
            </div>
          </div>
          <span class="badge">EVENT ENTRY SLIP</span>
        </div>
        <div class="profile-box">
          <div><b>Participant Name</b>${escapeHtml(profileData.name)}</div>
          <div><b>Roll Number</b>${escapeHtml(profileData.rollNumber)}</div>
          <div><b>Father's Name</b>${escapeHtml(profileData.fatherName || "—")}</div>
          <div><b>Age &amp; Group</b>${escapeHtml(profileData.age)} yrs${participantAgeGroup ? ` (${escapeHtml(participantAgeGroup.name)})` : ""}</div>
          <div><b>School &amp; Class</b>${escapeHtml(profileData.school || "—")} · Class ${escapeHtml(profileData.className || "—")}</div>
          <div><b>Address</b>${escapeHtml(profileData.address || "—")}</div>
          ${photoUrl ? `<img class="avatar" crossorigin="anonymous" src="${escapeHtml(photoUrl)}" />` : ""}
        </div>
        <table>
          <thead><tr><th>#</th><th>Event</th><th>Room</th><th>Date</th><th>Time Slot</th><th>Fee</th><th>Marks</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="summary"><div class="total-box">Total Registration Fee: ₹${totalRegisteredFee}</div></div>
      </div>
      <script>
        window.downloadAsImage = function(filename) {
          return html2canvas(document.getElementById('capture-area'), { useCORS: true, scale: 2.5 }).then(canvas => {
            var link = document.createElement('a');
            link.download = filename + '.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
          });
        };
      </script></body></html>`;

    setPreviewTitle(`Entry Slip - ${profileData.name}`);
    setPreviewHtml(html);
  };

  // --- Fee Due Notice Receipt ---
  const buildFeeReceipt = () => {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthKey = (date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthLabel = (date) =>
      date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    const parseMonth = (value) => {
      const parsed = new Date(`${String(value || "").trim()} 1`);
      return Number.isNaN(parsed.getTime())
        ? null
        : new Date(parsed.getFullYear(), parsed.getMonth(), 1);
    };
    const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
    const courseMap = new Map(
      (profileData.mainClasses || [])
        .map((item) =>
          typeof item === "object"
            ? item
            : allClass?.find((c) => String(c._id) === String(item)),
        )
        .filter((course) => course)
        .map((course) => [String(course._id), course]),
    );
    const courses = [...courseMap.values()];
    const isSuccessful = (record) =>
      Boolean(
        record &&
        (record.PaidAt ||
          record.paidAt ||
          String(record.status || "").toLowerCase() === "paid" ||
          String(record.paymentStatus || "").toLowerCase() === "paid"),
      );
    const recordMonth = (record) =>
      parseMonth(record?.month) ||
      (record?.PaidAt || record?.paidAt || record?.paymentDate
        ? new Date(
            new Date(
              record.PaidAt || record.paidAt || record.paymentDate,
            ).getFullYear(),
            new Date(
              record.PaidAt || record.paidAt || record.paymentDate,
            ).getMonth(),
            1,
          )
        : null);
    let feeTotal = 0,
      fineTotal = 0;
    const details = courses.map((course) => {
      const records = feeHistories[String(course._id)] || [];
      const successfulRecords = records.filter(isSuccessful);
      const latestSuccessfulMonth = successfulRecords
        .map(recordMonth)
        .filter(Boolean)
        .sort((a, b) => b - a)[0];
      const enrollmentValue =
        course.admissionDate ||
        course.joinDate ||
        course.enrolledAt ||
        course.createdAt ||
        profileData.admissionDate ||
        profileData.joinDate ||
        profileData.createdAt ||
        course.startDate ||
        currentMonth;
      const enrollmentDate = new Date(enrollmentValue);
      const enrollment = Number.isNaN(enrollmentDate.getTime())
        ? currentMonth
        : enrollmentDate;
      let cursor = latestSuccessfulMonth
        ? new Date(
            latestSuccessfulMonth.getFullYear(),
            latestSuccessfulMonth.getMonth() + 1,
            1,
          )
        : new Date(enrollment.getFullYear(), enrollment.getMonth(), 1);
      const monthlyFee = Number(course.fees) || 0;
      const dues = [];
      while (cursor < currentMonth) {
        const key = monthKey(cursor);
        const paid = successfulRecords.some((record) => {
          const d = recordMonth(record);
          return d && monthKey(d) === key;
        });
        if (!paid && monthlyFee > 0) {
          const previousMonth = new Date(
            now.getFullYear(),
            now.getMonth() - 1,
            1,
          );
          const fine = monthKey(cursor) === monthKey(previousMonth) ? 0 : 100;
          dues.push({ month: monthLabel(cursor), fee: monthlyFee, fine });
          feeTotal += monthlyFee;
          fineTotal += fine;
        }
        cursor.setMonth(cursor.getMonth() + 1);
      }
      return {
        name: course.name || course.courseName || course.title || "Course",
        lastPayment: latestSuccessfulMonth
          ? monthLabel(latestSuccessfulMonth)
          : "None",
        dues,
      };
    });
    const payments = courses
      .flatMap((course) =>
        (feeHistories[String(course._id)] || [])
          .filter(isSuccessful)
          .map((record) => ({
            month:
              record.month ||
              (recordMonth(record) ? monthLabel(recordMonth(record)) : "—"),
            amount:
              Number(
                record.paidAmount ??
                  record.amountPaid ??
                  record.amount ??
                  record.fees ??
                  course.fees,
              ) || 0,
            date: record.PaidAt || record.paidAt || record.paymentDate || "",
            paid: true,
          })),
      )
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 3);
    const lastSuccessfulPayment = payments[0]?.month || "None";
    const rows =
      details
        .flatMap((course) =>
          course.dues.map(
            (due) =>
              `<tr><td>${escapeHtml(course.name)}</td><td>${escapeHtml(
                due.month,
              )}</td><td>${money(due.fee)}</td><td>${money(
                due.fine,
              )}</td><td>${money(due.fee + due.fine)}</td></tr>`,
          ),
        )
        .join("") ||
      `<tr><td colspan="5" class="empty">No previous-month fees are outstanding.</td></tr>`;
    const paymentRows =
      payments
        .map(
          (p) =>
            `<tr><td>${escapeHtml(p.month)}</td><td>${money(
              p.amount,
            )}</td><td>${
              p.date
                ? escapeHtml(new Date(p.date).toLocaleDateString("en-IN"))
                : "—"
            }</td><td>${p.paid ? "Paid" : "Pending"}</td></tr>`,
        )
        .join("") ||
      `<tr><td colspan="4" class="empty">No payment records available.</td></tr>`;
    const grandTotal = feeTotal + fineTotal;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Fee Due Notice - ${escapeHtml(
      profileData.name,
    )}</title>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      <style>
      @page{size:A4 portrait;margin:0}*{box-sizing:border-box}html,body{margin:0;width:210mm;height:297mm;font-family:Arial,sans-serif;color:#20283a;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{width:210mm;height:297mm;padding:13mm 14mm;overflow:hidden;background:#fff;border-top:8mm solid #183b68}.brand{display:flex;align-items:center;gap:5mm;border-bottom:1px solid #d5deea;padding-bottom:3mm}.brand-logo{width:27mm;height:27mm;object-fit:contain;flex:0 0 27mm}.brand-copy{text-align:center;flex:1;color:#183b68}.brand-copy h1{margin:0;font-size:20px;letter-spacing:.8px}.brand-copy h2{margin:1mm 0 0;font-size:10px;text-transform:uppercase}.brand-copy p{margin:1mm 0 0;font-size:8.5px;line-height:1.35}.brand-issued{width:24mm;font-size:8px;color:#667085;text-align:right;line-height:1.5}.title{margin:5mm 0 4mm;background:#eef3f9;border-left:4px solid #c99d42;padding:3mm 5mm}.title h2{margin:0;font-size:17px;color:#183b68}.title p{margin:1.5mm 0 0;font-size:10px;color:#596579}.student{display:grid;grid-template-columns:1fr 1fr auto;align-items:center;gap:3mm 8mm;padding:3mm 5mm;border:1px solid #d8e0e9;margin-bottom:4mm;font-size:10px}.student-photo{width:24mm;height:28mm;object-fit:cover;border:1px solid #d8e0e9;border-radius:2mm;grid-column:3;grid-row:1/4}.student b{color:#657286;font-size:8px;text-transform:uppercase;display:block;margin-bottom:1mm}.section{margin:3mm 0 2mm;color:#183b68;font-size:11px;text-transform:uppercase;letter-spacing:.5px}table{width:100%;border-collapse:collapse;font-size:9px}th{background:#183b68;color:#fff;text-align:left;padding:2mm 2mm;font-size:8px}td{padding:1.8mm 2mm;border-bottom:1px solid #e2e7ed}tr:nth-child(even) td{background:#f7f9fc}.empty{text-align:center;color:#7b8492;padding:4mm}.summary{margin:4mm 0 0 auto;width:83mm;border:1px solid #d4dce6;padding:2mm 4mm}.sumrow{display:flex;justify-content:space-between;padding:1.5mm 0;font-size:10px}.grand{margin:1.5mm -4mm -2mm;padding:3mm 4mm;background:#183b68;color:#fff;font-size:14px;font-weight:bold}.sheet{position:relative}@media screen{body{margin:20px auto;box-shadow:0 2px 18px #0002}}.sheet{height:auto;min-height:297mm;overflow:visible}html,body{height:auto;min-height:100%}.policy{border:1px solid #d5deea;padding:2.5mm 4mm;font-size:8px;line-height:1.35;break-inside:avoid;margin-top:4mm}.policy h3{margin:0 0 1.5mm}.policy p{margin:1mm 0}.signatures{display:grid;grid-template-columns:1fr 1fr;gap:1mm 5mm;margin-top:2mm;align-items:end}.signatures p{margin:0}.signature-block{text-align:center;min-height:27mm;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:1mm}.stamp-image{width:23mm;height:23mm;object-fit:contain}.signature-image{width:26mm;height:21mm;object-fit:contain}.signature-label{font-size:8px}.official-note{font-size:7.5px!important;color:#596579;margin-top:2mm!important}.policy-title{color:#183b68;font-size:10px;margin:0 0 1mm}.foot{display:none}</style></head><body><main id="capture-area" class="sheet"><div class="brand"><img class="brand-logo" crossorigin="anonymous" src="${escapeHtml(
        instituteLogo,
      )}" alt="INSTITUTE OF KNOWLEDGE logo"><div class="brand-copy"><h1 style="font-weight: 900 !important;">INSTITUTE OF KNOWLEDGE</h1>
<h2 style="font-weight: 900 !important;">INTERNATIONAL LEVEL SKILL DEVELOPMENT TRAINING INSTITUTE</h2>
<p style="font-weight: 700 !important;">
  Lauhati, Rajarhat, North 24 Parganas, Kolkata – 700135, W.B., India<br>
  Phone: +91-7278957733
</p></div><div class="brand-issued">FEE NOTICE<br>Issued ${now.toLocaleDateString(
      "en-IN",
    )}</div></div><div class="title"><h2>Fee Due Notice</h2><p>Outstanding fees through ${new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    })}</p></div><div class="student"><div><b>Student Name</b>${escapeHtml(
      profileData.name || "—",
    )}</div><div><b>Student ID</b>${escapeHtml(
      getStudentId(profileData) || profileData.studentId || "—",
    )}</div><div><b>Father’s Name</b>${escapeHtml(
      profileData.fatherName || profileData.fathersName || "—",
    )}</div><div><b>Phone Number</b>${escapeHtml(
      profileData.phone || profileData.phoneNumber || "—",
    )}</div><div><b>Last Successful Payment</b>${escapeHtml(
      lastSuccessfulPayment,
    )}</div>${
      profileData.profilePic || profileData.profilePicture
        ? `<img class="student-photo" crossorigin="anonymous" src="${escapeHtml(
            getAbsoluteUrl(
              profileData.profilePic || profileData.profilePicture,
            ),
          )}" alt="Student photo">`
        : `<div class="student-photo" style="display:flex;align-items:center;justify-content:center;color:#8a94a3;font-size:9px">Photo unavailable</div>`
    }</div><h3 class="section">Last three successful payments</h3><table><thead><tr><th>Payment Month</th><th>Amount Paid</th><th>Payment Date</th><th>Status</th></tr></thead><tbody>${paymentRows}</tbody></table><h3 class="section">Outstanding fee breakdown</h3><table><thead><tr><th>Course</th><th>Due Month</th><th>Course Fee</th><th>Late Fine</th><th>Total Due</th></tr></thead><tbody>${rows}</tbody></table><div class="summary"><div class="sumrow"><span>Outstanding course fees</span><b>${money(
      feeTotal,
    )}</b></div><div class="sumrow"><span>Total late fines</span><b>${money(
      fineTotal,
    )}</b></div><div class="sumrow grand"><span>GRAND TOTAL DUE</span><span>${money(
      grandTotal,
    )}</span></div></div><section class="policy"><h3 class="policy-title">OFFICIAL PAYMENT POLICY</h3><p><strong>Early payment: Discounts apply only to the current month fee. </strong> Current month 1–20: 20% | 21–25: 10% | 26–month end: 5%. Following month 1–10: full fee.</p><p><strong>Late payment:</strong> From the 11th of the following month, ₹10/day per unpaid month, capped at ₹100 per month. From the 21st, unpaid dues trigger class suspension and Tuition ID block. Reactivation requires full settlement and administrative authorization.</p><div class="signatures"><div class="signature-block"><span class="signature-label">Official seal</span><img class="stamp-image" crossorigin="anonymous" src="${escapeHtml(
      instituteStamp,
    )}" alt="Institute stamp"></div><div class="signature-block"><img class="signature-image" crossorigin="anonymous" src="${escapeHtml(
      instituteSignature,
    )}" alt="Authorized signatory signature"><strong>FOR INSTITUTE OF KNOWLEDGE</strong><span class="signature-label">Authorized signatory</span><span class="signature-label">Name &amp; designation: __________________</span></div></div><p class="official-note">This is a computer-generated official fee statement issued by INSTITUTE OF KNOWLEDGE. All payment details are subject to verification against the institute’s official records.</p></section></main>
    <script>
      window.downloadAsImage = function(filename) {
        return html2canvas(document.getElementById('capture-area'), { useCORS: true, scale: 2.5 }).then(function(canvas) {
          var link = document.createElement('a');
          link.download = filename + '.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
        });
      };
    </script></body></html>`;
    setPreviewTitle("Fee Due Receipt");
    setPreviewHtml(html);
  };

  // --- UPGRADED: IK Student ID & GCC Admit Card (Tangerine Luxury Typography + Unique Per-Student QR) ---
  const handlePrintStudentCard = (cardType) => {
    const isGcc = cardType === "gcc";
    const frontTemplate = getAbsoluteUrl(
      isGcc ? Image.studentGccCardFront : Image.studentIkCardFront,
    );
    const backTemplate = getAbsoluteUrl(Image.studentCardBack);
    const profilePicUrl = getAbsoluteUrl(profileData.profilePic || "");
    const staticFallbackQr = getAbsoluteUrl(
      profileData.qrCodeUrl || Image.qrCode,
    );
    const studentId =
      getStudentId(profileData) || profileData.studentId || "N/A";
    const displayName = toScriptTitleCase(profileData.name || "Student");
    const courseLabel = isGcc
      ? "Training on Academic Literacy"
      : `Training on ${getMainClassName()}`;
    const groupTitle = isGcc ? "Class" : "Batch";
    const groupValue = isGcc
      ? profileData.grade || profileData.class || "VIII"
      : getBatchName();

    const session = (() => {
      const date = new Date(
        profileData.admissionDate || profileData.createdAt || Date.now(),
      );
      const baseYear = Number.isNaN(date.getTime())
        ? new Date().getFullYear()
        : date.getFullYear();
      const start = isGcc ? new Date(baseYear, 0, 1) : new Date(baseYear, 3, 1);
      const end = isGcc
        ? new Date(baseYear, 11, 31)
        : new Date(baseYear + 1, 2, 31);
      const fmt = (d) =>
        [
          String(d.getDate()).padStart(2, "0"),
          String(d.getMonth() + 1).padStart(2, "0"),
          String(d.getFullYear()).slice(-2),
        ].join(".");
      return `${fmt(start)} – ${fmt(end)}`;
    })();

    // Unique per-student verification payload encoded into the QR code
    const uniqueQrPayload = [
      "INSTITUTE OF KNOWLEDGE",
      `ID: ${studentId}`,
      `Name: ${displayName}`,
      `${groupTitle}: ${groupValue}`,
      `Session: ${session}`,
      `Ref: ${profileData._id || studentId}`,
    ].join("\n");

    const remoteQrFallback = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=6&color=0f172a&bgcolor=ffffff&data=${encodeURIComponent(
      uniqueQrPayload,
    )}`;

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8" />
      <title>${escapeHtml(
        isGcc ? "GCC Admit Card" : "IK Student ID Card",
      )} - ${escapeHtml(displayName)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Montserrat:wght@500;600;700&family=Tangerine:wght@400;700&display=swap" rel="stylesheet" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js"></script>
      <style>
        *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        html,body{margin:0;background:#0c0d10;font-family:'Montserrat',sans-serif;}
        body{padding:20px;display:flex;flex-direction:column;align-items:center;gap:22px}
        #capture-area{display:flex;flex-direction:column;gap:22px;align-items:center;background:transparent;}
        .page{
          position:relative;
          width:min(88mm,calc(100vw - 24px));
          aspect-ratio:6496/10039;
          overflow:hidden;
          background:#050507;
          color:#fff;
          border-radius:10px;
          box-shadow:0 18px 48px rgba(0,0,0,0.65);
          break-after:page;
        }
        .page:last-child{break-after:auto}
        .template{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}

        /* Perfectly centered circular portrait inside the gold medallion ring */
        .avatar-frame{
          position:absolute;
          z-index:2;
          left:50%;
          top:28.35%;
          transform:translate(-50%,-50%);
          width:41.2%;
          aspect-ratio:1/1;
          border-radius:50%;
          overflow:hidden;
          background:radial-gradient(circle at 30% 25%,#1e3a8a 0%,#0f172a 78%);
          border:2.5px solid rgba(246,211,117,0.88);
          box-shadow:inset 0 0 18px rgba(0,0,0,0.55),0 8px 22px rgba(0,0,0,0.65);
          display:flex;
          align-items:center;
          justify-content:center;
        }
        .student-photo{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}
        .placeholder-initial{
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(54px,16vw,96px);
          line-height:1;
          color:#fde68a;
          text-shadow:0 3px 12px rgba(0,0,0,0.75);
          transform:translateY(-2px);
        }

        /* Luxury Calligraphic Typography Hierarchy */
        .field{
          position:absolute;
          z-index:3;
          left:6%;
          width:88%;
          text-align:center;
          white-space:nowrap;
          overflow:visible;
        }
        .name{
          top:43.6%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(34px,10.5vw,58px);
          line-height:1.06;
          color:#ffffff;
          letter-spacing:0.015em;
          text-shadow:0 2px 10px rgba(0,0,0,0.92),0 0 22px rgba(245,197,66,0.28);
          -webkit-text-stroke:0.35px rgba(255,244,210,0.35);
          padding:0 4px;
        }
        .gold-divider{
          position:absolute;
          z-index:3;
          left:22%;
          width:56%;
          top:52.1%;
          height:1.5px;
          background:linear-gradient(90deg,transparent 0%,rgba(246,211,117,0.9) 50%,transparent 100%);
        }
        .student-id-wrap{
          top:53.5%;
          display:flex;
          align-items:baseline;
          justify-content:center;
          gap:6px;
        }
        .id-label{
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(22px,6.2vw,34px);
          color:#f8e2a1;
          line-height:1;
          text-shadow:0 2px 6px rgba(0,0,0,0.85);
        }
        .id-value{
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(13px,3.6vw,21px);
          color:#ffd24c;
          letter-spacing:0.09em;
          text-shadow:0 2px 8px rgba(0,0,0,0.9);
        }
        .course{
          top:60.0%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(25px,7.2vw,40px);
          line-height:1.1;
          color:#f9f5eb;
          text-shadow:0 2px 8px rgba(0,0,0,0.9);
          padding:0 4px;
        }
        .group-pill-wrap{
          top:67.4%;
          display:flex;
          justify-content:center;
        }
        .group-pill{
          display:inline-flex;
          align-items:baseline;
          gap:7px;
          padding:3px 16px 4px;
          border-radius:999px;
          background:rgba(246,211,117,0.11);
          border:1px solid rgba(246,211,117,0.48);
          box-shadow:0 4px 14px rgba(0,0,0,0.45);
          max-width:96%;
        }
        .group-label{
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(21px,6vw,32px);
          color:#fde68a;
          line-height:1;
        }
        .group-val{
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(13px,3.5vw,20px);
          color:#ffffff;
          letter-spacing:0.06em;
        }
        .session{
          top:74.5%;
          font-family:'Montserrat',sans-serif;
          font-weight:600;
          font-size:clamp(9.5px,2.5vw,13.5px);
          color:#e5e7eb;
          letter-spacing:0.08em;
          text-transform:uppercase;
          text-shadow:0 1px 6px rgba(0,0,0,0.9);
        }
        .session strong{
          color:#fcd34d;
          font-weight:700;
        }

        /* Back Card Unique QR Presentation */
        .qr-card{
          position:absolute;
          z-index:3;
          left:50%;
          top:67.2%;
          transform:translate(-50%,-50%);
          width:46.5%;
          background:#ffffff;
          border-radius:10px;
          padding:6px 6px 5px;
          border:2px solid #e5b842;
          box-shadow:0 10px 26px rgba(0,0,0,0.55);
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:3px;
        }
        .qr-img{
          width:100%;
          aspect-ratio:1/1;
          object-fit:contain;
          display:block;
          border-radius:4px;
        }
        .qr-caption{
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(8px,2vw,10.5px);
          color:#0f172a;
          letter-spacing:0.1em;
          line-height:1.1;
          text-align:center;
        }

        @media print{
          @page{size:88mm 136mm;margin:0}
          html,body{width:88mm;background:#fff;padding:0}
          body{display:block}
          #capture-area{gap:0;display:block}
          .page{width:88mm;height:136mm;border-radius:0;box-shadow:none}
          .placeholder-initial{font-size:18mm}
          .name{font-size:11.6mm}
          .id-label{font-size:6.4mm}
          .id-value{font-size:4.1mm}
          .course{font-size:7.6mm}
          .group-label{font-size:6.2mm}
          .group-val{font-size:3.9mm}
          .session{font-size:2.65mm}
          .qr-caption{font-size:2.3mm}
        }
      </style></head><body>
      <div id="capture-area">
        <section class="page">
          <img class="template" crossorigin="anonymous" src="${frontTemplate}" />
          <div class="avatar-frame">
            ${
              profilePicUrl
                ? `<img class="student-photo" crossorigin="anonymous" src="${profilePicUrl}" />`
                : `<span class="placeholder-initial">${escapeHtml(
                    displayName.charAt(0).toUpperCase() || "S",
                  )}</span>`
            }
          </div>
          <div class="field name" data-fit-text>${escapeHtml(displayName)}</div>
          <div class="gold-divider"></div>
          <div class="field student-id-wrap" data-fit-text>
            <span class="id-label">Student ID :</span>
            <span class="id-value">${escapeHtml(studentId)}</span>
          </div>
          <div class="field course" data-fit-text>${escapeHtml(courseLabel)}</div>
          <div class="field group-pill-wrap">
            <div class="group-pill" data-fit-text>
              <span class="group-label">${escapeHtml(groupTitle)} :</span>
              <span class="group-val">${escapeHtml(groupValue)}</span>
            </div>
          </div>
          <div class="field session" data-fit-text>Academic Session : <strong>${escapeHtml(
            session,
          )}</strong></div>
        </section>

        <section class="page">
          <img class="template" crossorigin="anonymous" src="${backTemplate}" />
          <div class="qr-card">
            <img id="student-qr-img" class="qr-img" crossorigin="anonymous" alt="Unique Student QR Code" />
            <div class="qr-caption">${escapeHtml(studentId)}</div>
          </div>
        </section>
      </div>
      <script>
        function fitTextFields() {
          document.querySelectorAll("[data-fit-text]").forEach(function(el) {
            var parentWidth = el.parentElement ? el.parentElement.clientWidth : el.clientWidth;
            var maxW = Math.min(el.clientWidth || parentWidth, parentWidth);
            var min = 10;
            var size = parseFloat(window.getComputedStyle(el).fontSize);
            if (!size || !maxW) return;
            while (el.scrollWidth > maxW && size > min) {
              size -= 0.5;
              el.style.fontSize = size + "px";
            }
          });
        }

        function renderUniqueQR() {
          var imgEl = document.getElementById("student-qr-img");
          if (!imgEl) return Promise.resolve();
          var payload = ${JSON.stringify(uniqueQrPayload)};
          var fallbackRemote = ${JSON.stringify(remoteQrFallback)};
          var fallbackStatic = ${JSON.stringify(staticFallbackQr)};
          imgEl.onerror = function() {
            if (imgEl.src !== fallbackStatic) imgEl.src = fallbackStatic;
          };
          if (window.QRCode && typeof window.QRCode.toDataURL === "function") {
            return window.QRCode.toDataURL(payload, {
              width: 420,
              margin: 1,
              errorCorrectionLevel: "M",
              color: { dark: "#0f172a", light: "#ffffff" }
            }).then(function(dataUrl) {
              imgEl.src = dataUrl;
            }).catch(function() {
              imgEl.src = fallbackRemote;
            });
          }
          imgEl.src = fallbackRemote;
          return Promise.resolve();
        }

        var readyPromise = Promise.all([
          document.fonts ? document.fonts.ready : Promise.resolve(),
          renderUniqueQR()
        ]).then(function() {
          fitTextFields();
        });

        window.onload = function() {
          readyPromise.then(function() {
            setTimeout(fitTextFields, 150);
          });
        };

        window.downloadAsImage = function(filename) {
          return readyPromise.then(function() {
            return html2canvas(document.getElementById("capture-area"), {
              useCORS: true,
              scale: 3,
              backgroundColor: null
            });
          }).then(function(canvas) {
            var link = document.createElement("a");
            link.download = filename + ".png";
            link.href = canvas.toDataURL("image/png");
            link.click();
          });
        };
      </script></body></html>`;

    setPreviewTitle(isGcc ? "GCC Admit Card Preview" : "IK Student ID Preview");
    setPreviewHtml(html);
  };

  // --- UPGRADED: Certificate Print (Tangerine 400/700 Calligraphic Style) ---
  const handlePrintCertificate = () => {
    if (!certificateCourse) return;
    const grade = certificateGrade.trim();
    if (!grade)
      return toast.error("Please enter a grade before viewing certificate.");

    const template = getAbsoluteUrl(Image.ikCertificateTemplate);
    const studentId = getStudentId(profileData) || profileData.studentId || "";
    const certNo = `IK${new Date().getFullYear().toString().slice(-2)}${String(
      studentId || profileData._id,
    )
      .replace(/\W/g, "")
      .slice(-7)
      .padStart(7, "0")}`;
    const fmtCertDate = (v) => {
      const d = new Date(v || Date.now());
      return [
        String(d.getDate()).padStart(2, "0"),
        String(d.getMonth() + 1).padStart(2, "0"),
        d.getFullYear(),
      ].join(".");
    };

    const scriptStudentName = toScriptTitleCase(profileData.name || "");
    const scriptFatherName = toScriptTitleCase(profileData.fatherName || "");
    const courseNameTitle = toScriptTitleCase(
      certificateCourse?.name || certificateCourse?.courseName || "Course",
    );

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8" />
      <title>Certificate - ${escapeHtml(scriptStudentName)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Tangerine:wght@400;700&display=swap" rel="stylesheet" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      <style>
        *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        html,body{margin:0;padding:0;background:#f3f4f6;font-family:'Playfair Display',serif;}
        body{min-height:100vh;display:flex;align-items:center;justify-content:center}
        #capture-area{
          position:relative;
          width:min(297mm,100vw);
          aspect-ratio:3508/2480;
          background:#fff;
          overflow:hidden;
          color:#2a176d;
          box-shadow:0 10px 30px rgba(0,0,0,0.12);
        }
        .template{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}
        .field{
          position:absolute;
          z-index:2;
          text-align:center;
          color:#261a6c;
          line-height:1.04;
          white-space:nowrap;
          overflow:visible;
        }
        .student-name{
          left:32.8%;top:47.7%;width:19.4%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(24px,3.6vw,64px);
          color:#1f1560;
          text-shadow:0 1px 2px rgba(45,32,120,0.14);
        }
        .relation{
          left:51.7%;top:48.5%;width:10.2%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          color:#5b3191;
          font-size:clamp(20px,2.8vw,50px);
        }
        .guardian-name{
          left:61.4%;top:47.7%;width:19.8%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(24px,3.6vw,64px);
          color:#1f1560;
        }
        .reg-no{
          left:53.2%;top:57.9%;width:13.5%;
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(12px,1.55vw,28px);
          letter-spacing:0.04em;
        }
        .cert-no{
          left:80.2%;top:57.9%;width:13.2%;
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(12px,1.55vw,28px);
          letter-spacing:0.04em;
        }
        .course-name{
          left:55.1%;top:63.5%;width:36.8%;
          text-align:left;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(24px,3.5vw,62px);
          color:#1f1560;
        }
        .from-date{
          left:42.8%;top:72.0%;width:11.8%;
          font-family:'Playfair Display',serif;
          font-weight:700;
          font-size:clamp(12px,1.55vw,28px);
        }
        .to-date{
          left:56.0%;top:72.0%;width:12%;
          font-family:'Playfair Display',serif;
          font-weight:700;
          font-size:clamp(12px,1.55vw,28px);
        }
        .grade{
          left:77.2%;top:70.9%;width:8.5%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(22px,3.2vw,58px);
          color:#4c1d95;
        }
        .issue-date{
          left:42.2%;top:90.0%;width:12%;
          font-family:'Playfair Display',serif;
          font-weight:700;
          font-size:clamp(12px,1.55vw,28px);
        }
        @media print{
          @page{size:A4 landscape;margin:0}
          html,body{width:297mm;height:210mm;background:#fff;display:block;}
          #capture-area{width:297mm;height:210mm;box-shadow:none;}
          .student-name,.guardian-name{font-size:12.5mm}
          .relation{font-size:10mm}
          .course-name{font-size:12mm}
          .grade{font-size:11.5mm}
          .reg-no,.cert-no,.from-date,.to-date,.issue-date{font-size:5.2mm}
        }
      </style></head><body>
      <section id="capture-area">
        <img class="template" crossorigin="anonymous" src="${template}" />
        <div class="field student-name" data-fit-text>${escapeHtml(scriptStudentName)}</div>
        <div class="field relation">${escapeHtml(scriptFatherName ? "Son of" : "")}</div>
        <div class="field guardian-name" data-fit-text>${escapeHtml(scriptFatherName)}</div>
        <div class="field reg-no" data-fit-text>${escapeHtml(studentId || "-")}</div>
        <div class="field cert-no" data-fit-text>${escapeHtml(certNo)}</div>
        <div class="field course-name" data-fit-text>${escapeHtml(courseNameTitle)}</div>
        <div class="field from-date" data-fit-text>${escapeHtml(
          fmtCertDate(
            certificateCourse?.startDate ||
              profileData.admissionDate ||
              profileData.createdAt,
          ),
        )}</div>
        <div class="field to-date" data-fit-text>${escapeHtml(
          fmtCertDate(certificateCourse?.endDate),
        )}</div>
        <div class="field grade" data-fit-text>${escapeHtml(grade.toUpperCase())}</div>
        <div class="field issue-date" data-fit-text>${escapeHtml(fmtCertDate())}</div>
      </section>
      <script>
        function fitTextFields() {
          document.querySelectorAll("[data-fit-text]").forEach(function(el) {
            var min = 10;
            var size = parseFloat(window.getComputedStyle(el).fontSize);
            if (!size) return;
            while (el.scrollWidth > el.clientWidth && size > min) {
              size -= 0.5;
              el.style.fontSize = size + "px";
            }
          });
        }
        var readyPromise = (document.fonts ? document.fonts.ready : Promise.resolve()).then(function() {
          fitTextFields();
        });
        window.onload = function() {
          readyPromise.then(function() { setTimeout(fitTextFields, 150); });
        };
        window.downloadAsImage = function(filename) {
          return readyPromise.then(function() {
            return html2canvas(document.getElementById("capture-area"), { useCORS: true, scale: 3 });
          }).then(function(canvas) {
            var link = document.createElement("a");
            link.download = filename + ".png";
            link.href = canvas.toDataURL("image/png");
            link.click();
          });
        };
      </script></body></html>`;

    setPreviewTitle("Certificate Preview");
    setPreviewHtml(html);
    setCertificateCourse(null);
    setCertificateGrade("");
  };

  // --- UPGRADED: Teacher ID Card (Tangerine Luxury Typography + Crisp Alignment) ---
  const handlePrintTeacherCard = () => {
    const template = getAbsoluteUrl(Image.teacherIdCardTemplate);
    const photo = getAbsoluteUrl(profileData.profilePic || "");
    const displayName = toScriptTitleCase(profileData.name || "Faculty");
    const dept =
      profileData.department ||
      profileData.dept ||
      allClass?.find((c) => c.teacherEmail === profileData.email)?.name ||
      "Information Technology (IT)";
    const empId =
      profileData.employeeId ||
      profileData.employeeID ||
      profileData.teacherId ||
      `IK${String(
        profileData.createdAt
          ? new Date(profileData.createdAt).getMonth() + 1
          : "00",
      ).padStart(2, "0")}${new Date().getFullYear()}A${String(
        ((parseInt(profileData._id.slice(-6), 16) || 0) % 1000) + 1,
      ).padStart(3, "0")}`;
    const joiningStr = ((v) => {
      const d = new Date(v || Date.now());
      return [
        String(d.getDate()).padStart(2, "0"),
        String(d.getMonth() + 1).padStart(2, "0"),
        d.getFullYear(),
      ].join(".");
    })(profileData.createdAt);

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8" />
      <title>Teacher ID Card - ${escapeHtml(displayName)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Montserrat:wght@500;600;700&family=Tangerine:wght@400;700&display=swap" rel="stylesheet" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
      <style>
        *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        html,body{margin:0;min-height:100%;background:#0c0d10;font-family:'Montserrat',sans-serif;}
        body{display:flex;align-items:center;justify-content:center;padding:20px}
        #capture-area{
          position:relative;
          width:min(88mm,calc(100vw - 24px));
          aspect-ratio:6496/10039;
          overflow:hidden;
          background:#050507;
          color:#fff;
          border-radius:10px;
          box-shadow:0 18px 48px rgba(0,0,0,0.65);
        }
        .template{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}
        .avatar-frame{
          position:absolute;
          z-index:2;
          left:49.6%;
          top:30%;
          transform:translate(-50%,-50%);
          width:41.5%;
          aspect-ratio:1/1;
          border-radius:50%;
          overflow:hidden;
          background:radial-gradient(circle at 30% 25%,#1e3a8a 0%,#0f172a 78%);
          border:2.5px solid rgba(246,211,117,0.88);
          box-shadow:inset 0 0 18px rgba(0,0,0,0.55),0 8px 22px rgba(0,0,0,0.65);
          display:flex;
          align-items:center;
          justify-content:center;
        }
        .teacher-photo{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}
        .placeholder-initial{
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(54px,16vw,96px);
          color:#fde68a;
          text-shadow:0 3px 12px rgba(0,0,0,0.75);
        }
        .field{
          position:absolute;
          z-index:3;
          width:86%;
          left:7%;
          text-align:center;
          line-height:1.06;
          white-space:nowrap;
          overflow:visible;
        }
        .name{
          top:48.2%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(34px,10.5vw,58px);
          color:#ffffff;
          text-shadow:0 2px 10px rgba(0,0,0,0.92),0 0 22px rgba(245,197,66,0.28);
          -webkit-text-stroke:0.35px rgba(255,244,210,0.35);
        }
        .designation{
          top:56.8%;
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(14px,3.8vw,22px);
          color:#ffd24c;
          letter-spacing:0.08em;
          text-transform:uppercase;
          text-shadow:0 2px 8px rgba(0,0,0,0.9);
        }
        .department{
          top:62.8%;
          font-family:'Tangerine',cursive;
          font-weight:700;
          font-size:clamp(24px,6.8vw,38px);
          color:#f9f5eb;
          text-shadow:0 2px 8px rgba(0,0,0,0.9);
        }
        .employee-id{
          top:69.6%;
          font-family:'Cinzel',serif;
          font-weight:700;
          font-size:clamp(12px,3.2vw,19px);
          color:#ffd24c;
          letter-spacing:0.08em;
          text-shadow:0 2px 8px rgba(0,0,0,0.9);
        }
        .joining-date{
          top:81.2%;
          left:38%;
          width:56%;
          text-align:left;
          font-family:'Montserrat',sans-serif;
          font-size:clamp(10.5px,2.7vw,15px);
          font-weight:700;
          color:#f8fafc;
          letter-spacing:0.04em;
          position:absolute;
          z-index:3;
          text-shadow:0 1px 6px rgba(0,0,0,0.85);
        }
        @media print{
          @page{size:88mm 136mm;margin:0}
          html,body{width:88mm;min-height:136mm;background:#fff;padding:0}
          body{display:block}
          #capture-area{width:88mm;height:136mm;border-radius:0;box-shadow:none}
          .placeholder-initial{font-size:18mm}
          .name{font-size:11.6mm}
          .designation{font-size:4.2mm}
          .department{font-size:7.4mm}
          .employee-id{font-size:3.8mm}
          .joining-date{font-size:3.2mm}
        }
      </style></head><body>
      <div id="capture-area">
        <img class="template" crossorigin="anonymous" src="${template}" />
        <div class="avatar-frame">
          ${
            photo
              ? `<img class="teacher-photo" crossorigin="anonymous" src="${photo}" />`
              : `<span class="placeholder-initial">${escapeHtml(
                  displayName.charAt(0).toUpperCase() || "T",
                )}</span>`
          }
        </div>
        <div class="field name" data-fit-text>${escapeHtml(displayName)}</div>
        <div class="field designation" data-fit-text>${escapeHtml(
          profileData.designation || "Senior IT Faculty",
        )}</div>
        <div class="field department" data-fit-text>Dept. of ${escapeHtml(dept)}</div>
        <div class="field employee-id" data-fit-text>Employee ID : ${escapeHtml(empId)}</div>
        <div class="joining-date">Date of Joining : ${escapeHtml(joiningStr)}</div>
      </div>
      <script>
        function fitTextFields() {
          document.querySelectorAll("[data-fit-text]").forEach(function(el) {
            var min = 10;
            var size = parseFloat(window.getComputedStyle(el).fontSize);
            if (!size) return;
            while (el.scrollWidth > el.clientWidth && size > min) {
              size -= 0.5;
              el.style.fontSize = size + "px";
            }
          });
        }
        var readyPromise = (document.fonts ? document.fonts.ready : Promise.resolve()).then(function() {
          fitTextFields();
        });
        window.onload = function() {
          readyPromise.then(function() { setTimeout(fitTextFields, 150); });
        };
        window.downloadAsImage = function(filename) {
          return readyPromise.then(function() {
            return html2canvas(document.getElementById("capture-area"), {
              useCORS: true,
              scale: 3,
              backgroundColor: null
            });
          }).then(function(canvas) {
            var link = document.createElement("a");
            link.download = filename + ".png";
            link.href = canvas.toDataURL("image/png");
            link.click();
          });
        };
      </script></body></html>`;

    setPreviewTitle("Teacher ID Preview");
    setPreviewHtml(html);
  };

  // Teacher Assigned Courses & Batches (Resolved & Memoized)
  const teacherBatches = useMemo(
    () =>
      batches?.filter(
        (b) =>
          b.teacherEmail === profileData?.email ||
          b.teachers?.some((t) => (t._id || t) === profileData?._id),
      ) || [],
    [batches, profileData],
  );
  const teacherCourses = useMemo(
    () =>
      allClass?.filter(
        (c) =>
          c.teacherEmail === profileData?.email ||
          c.teachers?.some((t) => (t._id || t) === profileData?._id),
      ) || [],
    [allClass, profileData],
  );
  const displayBatches =
    teacherBatches.length > 0 ? teacherBatches : profileData?.batches || [];
  const displayCourses =
    teacherCourses.length > 0 ? teacherCourses : profileData?.mainClasses || [];

  const activeAvatarUrl = isParticipantRoute
    ? getParticipantPhotoSrc(profileData)
    : profileData?.profilePic || "";

  if (isLoading || !profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full drop-shadow-md" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative px-4 sm:px-6 md:px-8 py-6 sm:py-8 bg-background text-foreground font-sans transition-colors duration-300">
      <Helmet>
        <title>{`IOK - ${targetRole} | ${profileData.name}`}</title>
      </Helmet>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* ---------------- TOP ACTION BAR ---------------- */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
          {isEditing ? (
            <button
              type="button"
              onClick={cancelEdit}
              className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 font-semibold text-sm transition-all cursor-pointer"
            >
              <X
                size={17}
                className="group-hover:rotate-90 transition-transform"
              />{" "}
              Back to Profile
            </button>
          ) : (
            <BackButton />
          )}

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {!isEditing && isParticipantRoute && (
              <button
                type="button"
                onClick={handlePrintParticipantEntrySlip}
                className="group flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Printer size={16} />{" "}
                <span className="hidden sm:inline">Print Entry Slip</span>
              </button>
            )}
            {!isEditing && isTargetStudent && (
              <>
                <button
                  type="button"
                  onClick={() => handlePrintStudentCard("ik")}
                  className="group flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg active:scale-95 cursor-pointer"
                >
                  <Printer size={16} />{" "}
                  <span className="hidden sm:inline">Print IK</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintStudentCard("gcc")}
                  className="group flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg active:scale-95 dark:bg-slate-700 cursor-pointer"
                >
                  <Printer size={16} />{" "}
                  <span className="hidden sm:inline">Print GCC</span>
                </button>
              </>
            )}
            {!isEditing && isTargetTeacher && (
              <button
                type="button"
                onClick={handlePrintTeacherCard}
                className="group flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Printer size={16} />{" "}
                <span className="hidden sm:inline">Print ID Card</span>
              </button>
            )}
            {canDelete && !isEditing && (
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="group flex items-center gap-2 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <Trash2 size={16} />{" "}
                <span className="hidden sm:inline">Delete {targetRole}</span>
              </button>
            )}
            {canEdit && !isEditing && (
              <button
                type="button"
                onClick={startEditing}
                className="group flex items-center gap-2 bg-primary text-primary-foreground hover:opacity-90 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-primary/20 active:scale-95 cursor-pointer"
              >
                <Edit3
                  size={16}
                  className="group-hover:rotate-12 transition-transform"
                />{" "}
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {!canEdit && !isSelf && (
          <div className="mb-6 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 p-4 rounded-xl flex items-start gap-3 text-sm font-medium">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <p>
              Read-Only Mode. You have permission to view this profile, but only
              Administrators can edit details.
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!isEditing ? (
            <motion.div
              key="view-mode"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* ---------------- HERO HEADER CARD ---------------- */}
              <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 items-center shadow-sm relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl opacity-50 pointer-events-none" />
                <div className="relative shrink-0 z-10">
                  <div
                    onClick={() => {
                      if (activeAvatarUrl) {
                        setModalImageSrc(activeAvatarUrl);
                        setShowProfilePicModal(true);
                      }
                    }}
                    className={`w-28 h-28 sm:w-36 sm:h-36 border-4 border-card shadow-xl rounded-full overflow-hidden relative group ${
                      activeAvatarUrl ? "cursor-pointer" : ""
                    }`}
                  >
                    {activeAvatarUrl ? (
                      <>
                        <img
                          src={activeAvatarUrl}
                          alt="Profile"
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn
                            className="text-white drop-shadow-md"
                            size={28}
                          />
                        </div>
                      </>
                    ) : (
                      <AvatarPlaceholder
                        name={profileData.name}
                        className="w-full h-full"
                        size="large"
                      />
                    )}
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left z-10 w-full">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground capitalize tracking-tight">
                    {profileData.name}
                  </h2>
                  <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
                    {isParticipantRoute ? (
                      <>
                        <span className="flex items-center gap-1.5 text-sm text-accent-foreground font-bold bg-accent border border-border px-3 py-1.5 rounded-lg shadow-sm">
                          <UserCheck size={14} /> Participant
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground font-mono-meta font-bold bg-muted border border-border px-3 py-1.5 rounded-lg shadow-sm">
                          <Hash size={13} /> {profileData.rollNumber}
                        </span>
                        {participantAgeGroup ? (
                          <span className="flex items-center gap-1.5 text-sm status-info font-semibold px-3 py-1.5 rounded-lg">
                            <UsersRound size={14} /> {participantAgeGroup.name}{" "}
                            ({participantAgeGroup.minAge}–
                            {participantAgeGroup.maxAge} yrs)
                          </span>
                        ) : (
                          !participantEventsLoading && (
                            <span className="flex items-center gap-1.5 text-sm status-warning font-semibold px-3 py-1.5 rounded-lg">
                              <AlertCircle size={14} /> No Active Age Group
                            </span>
                          )
                        )}
                      </>
                    ) : isTargetStudent ? (
                      <>
                        <span className="flex items-center gap-1.5 text-sm text-accent-foreground font-bold bg-accent border border-border px-3 py-1.5 rounded-lg shadow-sm">
                          <GraduationCap size={14} /> Student
                        </span>
                        <span className="flex items-center gap-1.5 text-sm text-muted-foreground font-bold bg-muted border border-border px-3 py-1.5 rounded-lg shadow-sm">
                          ID: {getStudentId(profileData)}
                        </span>
                      </>
                    ) : (
                      <span className="flex items-center gap-1.5 text-sm text-primary-foreground font-bold bg-primary border border-primary/20 px-4 py-1.5 rounded-lg shadow-sm">
                        <Shield size={14} /> {targetRole}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ---------------- PARTICIPANT VIEW vs LMS VIEW ---------------- */}
              {isParticipantRoute ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-fit">
                      <div className="bg-muted/30 p-4 border-b border-border flex items-center gap-2">
                        <UserCheck className="text-primary" size={18} />
                        <h3 className="font-bold text-foreground">
                          Personal &amp; Contact Details
                        </h3>
                      </div>
                      <div className="divide-y divide-border/50">
                        <InfoRow
                          icon={User}
                          label="Father's Name"
                          value={profileData.fatherName}
                        />
                        <InfoRow
                          icon={Calendar}
                          label="Age"
                          value={`${profileData.age} Years`}
                        />
                        <InfoRow
                          icon={MapPin}
                          label="Address"
                          value={profileData.address}
                        />
                        <InfoRow
                          icon={Clock}
                          label="Registered On"
                          value={formatDate(profileData.createdAt)}
                        />
                      </div>
                    </div>

                    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-fit">
                      <div className="bg-muted/30 p-4 border-b border-border flex items-center gap-2">
                        <GraduationCap className="text-primary" size={18} />
                        <h3 className="font-bold text-foreground">
                          Academic &amp; Event Summary
                        </h3>
                      </div>
                      <div className="divide-y divide-border/50">
                        <InfoRow
                          icon={School}
                          label="School"
                          value={profileData.school}
                        />
                        <InfoRow
                          icon={GraduationCap}
                          label="Class"
                          value={profileData.className}
                        />
                        <InfoRow
                          icon={Hash}
                          label="Roll Number"
                          value={profileData.rollNumber}
                        />
                        <InfoRow
                          icon={IndianRupee}
                          label="Registered Events"
                          value={`${registrations.length} Event(s) · Total Fee ₹${totalRegisteredFee}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Registered Events */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <Trophy className="text-primary" size={22} /> Registered
                        Events ({registrations.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowRegisteredEvents((v) => !v)}
                        className="text-sm font-medium bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {showRegisteredEvents ? "Hide" : "Show"}{" "}
                        {showRegisteredEvents ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {showRegisteredEvents && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          {participantEventsLoading &&
                          registrations.length === 0 ? (
                            <div className="bg-card rounded-2xl border border-border p-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                              <Loader2
                                size={18}
                                className="animate-spin text-primary"
                              />{" "}
                              Loading registered events...
                            </div>
                          ) : registrations.length === 0 ? (
                            <div className="bg-card rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                              Not registered for any events yet. Select eligible
                              events below.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                              {registrations.map((reg) => {
                                const ev =
                                  typeof reg.event === "object"
                                    ? reg.event
                                    : {};
                                const slot =
                                  typeof ev.roomSlot === "object"
                                    ? ev.roomSlot
                                    : null;
                                const room =
                                  slot && typeof slot.room === "object"
                                    ? slot.room
                                    : null;
                                const isCancelling =
                                  cancellingRegId === reg._id;

                                return (
                                  <div
                                    key={reg._id}
                                    className="bg-card rounded-2xl p-5 border border-border shadow-sm flex flex-col justify-between gap-4"
                                  >
                                    <div>
                                      <div className="flex items-start justify-between gap-2">
                                        <h4 className="font-display text-base font-semibold text-foreground">
                                          {ev.name || "Event"}
                                        </h4>
                                        {ev.status && (
                                          <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono-meta shrink-0 ${
                                              EVENT_STATUS_STYLES[ev.status] ||
                                              ""
                                            }`}
                                          >
                                            {ev.status}
                                          </span>
                                        )}
                                      </div>
                                      <div className="mt-3 space-y-1.5 text-xs text-muted-foreground font-mono-meta">
                                        {room?.name && (
                                          <p className="flex items-center gap-1.5">
                                            <DoorOpen
                                              size={13}
                                              className="text-primary"
                                            />{" "}
                                            {room.name}
                                          </p>
                                        )}
                                        {slot && (
                                          <p className="flex items-center gap-1.5">
                                            <Clock
                                              size={13}
                                              className="text-primary"
                                            />{" "}
                                            {formatDatePretty(slot.date)} ·{" "}
                                            {formatSlotRange(
                                              slot.startMinute,
                                              slot.endMinute,
                                            )}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-3 text-xs font-mono-meta">
                                        <span className="font-semibold text-foreground">
                                          ₹
                                          {reg.joiningFee ?? ev.joiningFee ?? 0}
                                        </span>
                                        {reg.marks !== null &&
                                        reg.marks !== undefined ? (
                                          <span className="px-2.5 py-0.5 rounded-full status-success">
                                            Marks: {reg.marks} /{" "}
                                            {ev.fullMarks ?? "--"}
                                          </span>
                                        ) : (
                                          <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                                            Marks Pending
                                          </span>
                                        )}
                                      </div>
                                      {canEdit && (
                                        <button
                                          type="button"
                                          disabled={isCancelling}
                                          onClick={() =>
                                            handleCancelParticipantReg(reg._id)
                                          }
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors cursor-pointer"
                                        >
                                          {isCancelling ? (
                                            <Loader2
                                              size={13}
                                              className="animate-spin"
                                            />
                                          ) : (
                                            <XCircle size={13} />
                                          )}{" "}
                                          Cancel
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Eligible Events Multi-Select */}
                  {canEdit && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-1">
                        <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                          <CalendarPlus className="text-primary" size={22} />{" "}
                          Add Eligible Events
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowEligibleEvents((v) => !v)}
                          className="text-sm font-medium bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {showEligibleEvents ? "Hide" : "Show"}{" "}
                          {showEligibleEvents ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </button>
                      </div>
                      <AnimatePresence initial={false}>
                        {showEligibleEvents && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-4">
                              {!participantAgeGroup ? (
                                <div className="rounded-xl status-warning p-4 flex items-start gap-2.5 text-xs">
                                  <AlertCircle
                                    size={16}
                                    className="shrink-0 mt-0.5"
                                  />
                                  <span>
                                    No active age group covers age{" "}
                                    <strong>{profileData.age}</strong>. Create
                                    or activate an age group under{" "}
                                    <strong>Event Management → Group</strong>{" "}
                                    first.
                                  </span>
                                </div>
                              ) : selectableEvents.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-6">
                                  All scheduled events for{" "}
                                  <strong>{participantAgeGroup.name}</strong>{" "}
                                  are already registered (or none are scheduled
                                  yet).
                                </p>
                              ) : (
                                <>
                                  <p className="text-xs text-muted-foreground">
                                    Showing scheduled events matching{" "}
                                    <strong className="text-foreground">
                                      {participantAgeGroup.name} (
                                      {participantAgeGroup.minAge}–
                                      {participantAgeGroup.maxAge} yrs)
                                    </strong>
                                    . Select multiple events to enroll at once:
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {selectableEvents.map((ev) => {
                                      const checked = selectedEventIds.includes(
                                        ev._id,
                                      );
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
                                          className={`flex items-start justify-between gap-3 rounded-xl border p-4 transition-all cursor-pointer ${
                                            checked
                                              ? "bg-primary/[0.07] border-primary ring-1 ring-primary/20"
                                              : "bg-background border-border hover:border-primary/40"
                                          }`}
                                        >
                                          <div className="flex items-start gap-3 min-w-0">
                                            <input
                                              type="checkbox"
                                              checked={checked}
                                              onChange={() =>
                                                toggleSelectEvent(ev._id)
                                              }
                                              className="mt-1 accent-primary rounded"
                                            />
                                            <div className="min-w-0">
                                              <p className="text-sm font-semibold text-foreground truncate">
                                                {ev.name}
                                              </p>
                                              <p className="font-mono-meta text-[11px] text-muted-foreground mt-1">
                                                {room?.name
                                                  ? `${room.name} · `
                                                  : ""}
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
                                          <span className="font-mono-meta text-xs font-semibold text-foreground shrink-0">
                                            ₹{ev.joiningFee}
                                          </span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                  {selectedEventIds.length > 0 && (
                                    <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                      <div className="text-sm">
                                        <span className="text-muted-foreground">
                                          Selected{" "}
                                          <strong className="text-foreground">
                                            {selectedEventIds.length}
                                          </strong>{" "}
                                          event(s) ·{" "}
                                        </span>
                                        <span className="font-display font-semibold text-foreground">
                                          Total Fee: ₹{selectedFeeTotal}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        disabled={isRegisteringEvents}
                                        onClick={handleRegisterSelectedEvents}
                                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
                                      >
                                        {isRegisteringEvents ? (
                                          <Loader2
                                            size={15}
                                            className="animate-spin"
                                          />
                                        ) : (
                                          <Check size={15} />
                                        )}{" "}
                                        Register Selected Events
                                      </button>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-fit">
                      <div className="bg-muted/30 p-4 border-b border-border flex items-center gap-2">
                        <UserCheck className="text-primary" size={18} />
                        <h3 className="font-bold text-foreground">
                          Contact &amp; Personal Details
                        </h3>
                      </div>
                      <div className="divide-y divide-border/50">
                        <InfoRow
                          icon={Mail}
                          label="Email Address"
                          value={profileData.email}
                        />
                        <InfoRow
                          icon={Phone}
                          label="Phone Number"
                          value={profileData.phone}
                        />
                        {isTargetStudent && profileData.fatherName && (
                          <InfoRow
                            icon={User}
                            label="Father's Name"
                            value={profileData.fatherName}
                          />
                        )}
                        {isTargetStudent && profileData.dob && (
                          <InfoRow
                            icon={Calendar}
                            label="Date of Birth"
                            value={formatDate(profileData.dob)}
                          />
                        )}
                        {isTargetStudent && profileData.gender && (
                          <InfoRow
                            icon={User}
                            label="Gender"
                            value={profileData.gender}
                          />
                        )}
                        {isTargetStudent && profileData.nationality && (
                          <InfoRow
                            icon={Flag}
                            label="Nationality"
                            value={profileData.nationality}
                          />
                        )}
                        {isTargetStudent && profileData.address && (
                          <InfoRow
                            icon={MapPin}
                            label="Address"
                            value={profileData.address}
                          />
                        )}
                        <InfoRow
                          icon={Calendar}
                          label={
                            isTargetStudent ? "Admission Date" : "Joined Date"
                          }
                          value={formatDate(
                            profileData.admissionDate || profileData.createdAt,
                          )}
                        />
                      </div>
                    </div>

                    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-fit flex flex-col">
                      <div className="bg-muted/30 p-4 border-b border-border flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Shield className="text-primary" size={18} />
                          <h3 className="font-bold text-foreground">
                            Academic / Professional Status
                          </h3>
                        </div>
                        {!isTargetStudent && (
                          <span className="text-[11px] font-mono-meta text-muted-foreground">
                            {displayCourses.length} Courses ·{" "}
                            {displayBatches.length} Batches
                          </span>
                        )}
                      </div>
                      <div className="divide-y divide-border/50 flex-1">
                        {isTargetStudent ? (
                          <>
                            {profileData.stream && (
                              <InfoRow
                                icon={BookOpen}
                                label="Stream"
                                value={profileData.stream}
                              />
                            )}
                            {profileData.grade && (
                              <InfoRow
                                icon={GraduationCap}
                                label="Grade"
                                value={profileData.grade}
                              />
                            )}
                            {profileData.marksObtained !== undefined && (
                              <InfoRow
                                icon={FileText}
                                label="Marks Obtained"
                                value={`${profileData.marksObtained}`}
                              />
                            )}
                            <InfoRow
                              icon={Hash}
                              label="Aadhar Number"
                              value={
                                isAdmin
                                  ? profileData.adhar
                                  : profileData.adhar
                                    ? `XXXX-XXXX-${String(profileData.adhar)
                                        .replace(/\D/g, "")
                                        .slice(-4)}`
                                    : "-"
                              }
                            />
                          </>
                        ) : (
                          <>
                            <InfoRow
                              icon={Shield}
                              label="System Role"
                              value={profileData.role || "Teacher"}
                            />
                            <InfoRow
                              icon={BookOpen}
                              label={`Assigned Courses${
                                displayCourses.length > 0
                                  ? ` (${displayCourses.length})`
                                  : ""
                              }`}
                              alignTop={displayCourses.length > 2}
                              value={
                                <ExpandableTagList
                                  items={displayCourses}
                                  limit={ASSIGNED_ITEMS_LIMIT}
                                  accentClass="text-primary bg-primary/10 hover:bg-primary/20 border-primary/25"
                                  renderItem={(c, i) => {
                                    const courseObj =
                                      typeof c === "object"
                                        ? c
                                        : allClass?.find(
                                            (cls) => cls._id === c,
                                          );
                                    const pill = (
                                      <span
                                        className={`inline-flex items-center bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                          isAdmin && courseObj
                                            ? "hover:bg-primary/20 transition-colors"
                                            : ""
                                        }`}
                                      >
                                        {courseObj?.name || c}
                                      </span>
                                    );
                                    return isAdmin && courseObj ? (
                                      <Link
                                        key={courseObj._id || i}
                                        to={`/courses/${generateSlug(
                                          courseObj.name,
                                        )}`}
                                        state={{ courseId: courseObj._id }}
                                      >
                                        {pill}
                                      </Link>
                                    ) : (
                                      pill
                                    );
                                  }}
                                />
                              }
                            />
                            <InfoRow
                              icon={Clock}
                              label={`Assigned Batches${
                                displayBatches.length > 0
                                  ? ` (${displayBatches.length})`
                                  : ""
                              }`}
                              alignTop={displayBatches.length > 2}
                              value={
                                <ExpandableTagList
                                  items={displayBatches}
                                  limit={ASSIGNED_ITEMS_LIMIT}
                                  accentClass="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/25"
                                  renderItem={(b, i) => {
                                    const batchObj =
                                      typeof b === "object"
                                        ? b
                                        : batches?.find(
                                            (batch) => batch._id === b,
                                          );
                                    const pill = (
                                      <span
                                        className={`inline-flex items-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                          isAdmin && batchObj
                                            ? "hover:bg-emerald-500/20 transition-colors"
                                            : ""
                                        }`}
                                      >
                                        {batchObj
                                          ? `${batchObj.name} (${batchObj.weekday})`
                                          : b}
                                      </span>
                                    );
                                    return isAdmin && batchObj ? (
                                      <Link
                                        key={batchObj._id || i}
                                        to={`/batches/${generateSlug(
                                          batchObj.name,
                                        )}`}
                                        state={{ batchId: batchObj._id }}
                                      >
                                        {pill}
                                      </Link>
                                    ) : (
                                      pill
                                    );
                                  }}
                                />
                              }
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {isTargetStudent && (
                    <>
                      <section className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-bold flex items-center gap-2">
                              <FileText className="text-primary" size={22} />{" "}
                              Fee Due Notice
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              Generate a one-page receipt using this student’s
                              course and payment history.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={buildFeeReceipt}
                            disabled={feeReceiptLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-3 font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                          >
                            <Printer size={17} />
                            {feeReceiptLoading
                              ? "Loading payment history…"
                              : "Generate / Print PDF"}
                          </button>
                        </div>
                      </section>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <BookOpen className="text-primary" size={22} />{" "}
                            Enrolled Course Progress
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowProgress(!showProgress)}
                            className="text-sm font-medium bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {showProgress ? "Hide" : "Show"}{" "}
                            {showProgress ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {showProgress && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-2">
                                {profileData.mainClasses?.length > 0 ? (
                                  <div className="space-y-4">
                                    {profileData.mainClasses.map(
                                      (mainClassObj) => {
                                        const classObj =
                                          typeof mainClassObj === "string"
                                            ? {
                                                _id: mainClassObj,
                                                name: "Loading...",
                                                duration: "-",
                                                fees: "-",
                                              }
                                            : mainClassObj;
                                        const progress =
                                          detailedProgress[classObj._id];
                                        return (
                                          <div
                                            key={classObj._id}
                                            className="bg-card rounded-2xl p-6 border border-border shadow-sm"
                                          >
                                            <div className="flex flex-col md:flex-row md:items-start justify-between mb-6 gap-4">
                                              <div>
                                                <h3 className="text-lg font-bold">
                                                  {classObj.name}
                                                </h3>
                                                <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                                                  <span className="flex items-center gap-1.5">
                                                    <Calendar size={14} />{" "}
                                                    {classObj.duration || "-"}{" "}
                                                    Months
                                                  </span>
                                                  {classObj.startDate && (
                                                    <span className="bg-muted px-2 py-0.5 rounded text-xs border border-border">
                                                      Start:{" "}
                                                      {formatDate(
                                                        classObj.startDate,
                                                      )}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                                                <span className="text-sm font-semibold text-primary bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
                                                  ₹ {classObj.fees || "-"}
                                                </span>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setCertificateCourse(
                                                      classObj,
                                                    );
                                                    setCertificateGrade("");
                                                  }}
                                                  className="text-sm font-semibold bg-success/10 hover:bg-success/20 text-success px-4 py-1.5 rounded-full border border-success/20 transition-colors flex items-center gap-1.5 cursor-pointer"
                                                >
                                                  <Printer size={14} /> View
                                                  Certificate
                                                </button>
                                              </div>
                                            </div>
                                            {progress ? (
                                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                {[
                                                  {
                                                    field: "batchcompletion",
                                                    icon: BookOpen,
                                                    label: "Course Completed",
                                                    color: "primary",
                                                  },
                                                  {
                                                    field: "examcompletion",
                                                    icon: FileText,
                                                    label: "Exam Cleared",
                                                    color: "accent",
                                                  },
                                                  {
                                                    field: "certificateIssued",
                                                    icon: Check,
                                                    label: "Certificate Issued",
                                                    color: "success",
                                                  },
                                                ].map(
                                                  ({
                                                    field,
                                                    icon: Icon,
                                                    label,
                                                    color,
                                                  }) => {
                                                    const isComplete =
                                                      progress[field];
                                                    const statusColors =
                                                      isComplete
                                                        ? color === "primary"
                                                          ? "bg-primary/5 border-primary/40 text-primary"
                                                          : color === "accent"
                                                            ? "bg-accent/5 border-accent-foreground/40 text-accent-foreground"
                                                            : "bg-success/5 border-success/40 text-success"
                                                        : "bg-background border-border/60 text-muted-foreground";
                                                    return (
                                                      <button
                                                        key={field}
                                                        type="button"
                                                        onClick={() =>
                                                          toggleProgressCheckbox(
                                                            classObj._id,
                                                            field,
                                                          )
                                                        }
                                                        disabled={
                                                          !isAdmin ||
                                                          loadingProgress[
                                                            `${classObj._id}_${field}`
                                                          ]
                                                        }
                                                        className={`relative rounded-xl p-4 border-2 transition-all flex flex-col justify-between h-full text-left ${statusColors} ${
                                                          isAdmin
                                                            ? "hover:-translate-y-1 hover:shadow-md cursor-pointer"
                                                            : "opacity-90 cursor-not-allowed"
                                                        }`}
                                                      >
                                                        <div className="flex items-start justify-between mb-3 w-full">
                                                          <div
                                                            className={`p-2.5 rounded-lg ${
                                                              isComplete
                                                                ? "bg-current/10"
                                                                : "bg-muted"
                                                            }`}
                                                          >
                                                            <Icon size={18} />
                                                          </div>
                                                          {isComplete && (
                                                            <div
                                                              className={`p-1 rounded-full text-white ${
                                                                color ===
                                                                "primary"
                                                                  ? "bg-primary"
                                                                  : color ===
                                                                      "accent"
                                                                    ? "bg-accent-foreground"
                                                                    : "bg-success"
                                                              }`}
                                                            >
                                                              <Check
                                                                size={14}
                                                                strokeWidth={3}
                                                              />
                                                            </div>
                                                          )}
                                                        </div>
                                                        <div>
                                                          <p
                                                            className={`font-semibold text-sm ${
                                                              isComplete
                                                                ? "text-foreground"
                                                                : ""
                                                            }`}
                                                          >
                                                            {label}
                                                          </p>
                                                          <p className="text-xs opacity-70 mt-1">
                                                            {isComplete
                                                              ? "Completed"
                                                              : isAdmin
                                                                ? "Click to toggle"
                                                                : "Pending"}
                                                          </p>
                                                        </div>
                                                      </button>
                                                    );
                                                  },
                                                )}
                                              </div>
                                            ) : (
                                              <div className="w-full py-6 rounded-xl border-2 border-dashed border-border bg-muted/30 flex items-center justify-center">
                                                <span className="text-sm font-semibold text-muted-foreground">
                                                  No batch assign
                                                </span>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      },
                                    )}
                                  </div>
                                ) : (
                                  <div className="bg-card rounded-2xl border border-border border-dashed p-10 text-center flex flex-col items-center">
                                    <BookOpen className="w-10 h-10 text-muted-foreground/40 mb-3" />
                                    <h3 className="font-semibold">
                                      No Classes Enrolled
                                    </h3>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <Clock className="text-primary" size={22} />{" "}
                            Assigned Batches
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowBatches(!showBatches)}
                            className="text-sm font-medium bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {showBatches ? "Hide" : "Show"}{" "}
                            {showBatches ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {showBatches && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-2">
                                {profileData.batches?.length > 0 ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {profileData.batches.map((batchObj) => {
                                      const batch =
                                        typeof batchObj === "string"
                                          ? {
                                              _id: batchObj,
                                              name: "Loading...",
                                              weekday: "-",
                                              startTime: "-",
                                              endTime: "-",
                                            }
                                          : batchObj;
                                      return (
                                        <div
                                          key={batch._id}
                                          className="bg-card rounded-2xl p-5 border border-border shadow-sm"
                                        >
                                          <h3 className="font-bold mb-3 truncate">
                                            {batch.name}
                                          </h3>
                                          <div className="space-y-2">
                                            <div className="flex items-center text-sm text-muted-foreground bg-muted/40 p-2 rounded-md">
                                              <Calendar
                                                size={14}
                                                className="mr-2 text-primary"
                                              />
                                              <span className="font-medium text-foreground">
                                                {batch.weekday}
                                              </span>
                                            </div>
                                            <div className="flex items-center text-sm text-muted-foreground bg-muted/40 p-2 rounded-md">
                                              <div className="w-1.5 h-1.5 rounded-full bg-success mr-2.5 ml-1" />
                                              {batch.startTime} -{" "}
                                              {batch.endTime}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="bg-card rounded-2xl border border-border border-dashed p-8 text-center flex flex-col items-center">
                                    <Clock className="w-8 h-8 text-muted-foreground/40 mb-2" />
                                    <p className="text-sm text-muted-foreground">
                                      No batches assigned.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <FileText className="text-primary" size={22} />{" "}
                            Uploaded Documents
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowDocuments(!showDocuments)}
                            className="text-sm font-medium bg-muted/50 hover:bg-muted px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {showDocuments ? "Hide" : "Show"}{" "}
                            {showDocuments ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {showDocuments && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-2">
                                <div className="bg-card border border-border rounded-2xl shadow-sm p-6">
                                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                    {profileData.documents?.length > 0 ? (
                                      profileData.documents.map(
                                        (docUrl, idx) => (
                                          <div
                                            key={idx}
                                            onClick={() =>
                                              setActiveDocument({
                                                url: docUrl,
                                                name: `Document ${idx + 1}`,
                                              })
                                            }
                                            className="cursor-pointer bg-muted border border-border rounded-xl overflow-hidden h-32 group relative shadow-sm"
                                          >
                                            <img
                                              src={docUrl}
                                              alt={`Doc ${idx + 1}`}
                                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                              <ZoomIn
                                                className="text-white"
                                                size={20}
                                              />
                                              <span className="text-white text-xs font-semibold">
                                                View
                                              </span>
                                            </div>
                                          </div>
                                        ),
                                      )
                                    ) : (
                                      <div className="col-span-full py-8 text-center text-muted-foreground bg-muted/30 rounded-xl border-2 border-dashed border-border">
                                        <FileText
                                          size={24}
                                          className="mx-auto opacity-40 mb-2"
                                        />
                                        <p className="text-sm">
                                          No documents available.
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </>
                  )}
                </>
              )}
            </motion.div>
          ) : (
            /* ---------------- EDIT MODE ---------------- */
            <motion.div
              key="edit-mode"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <form
                onSubmit={handleUpdate}
                className="bg-card p-6 sm:p-8 rounded-2xl shadow-xl border border-border"
              >
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                  <Edit3 className="text-primary" size={20} />
                  <h2 className="text-xl font-bold">
                    Edit {targetRole} Details
                  </h2>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8 bg-muted/30 p-6 rounded-xl border border-border/50">
                  <div className="relative shrink-0">
                    <div
                      onClick={() => {
                        if (newProfilePreview || activeAvatarUrl) {
                          setModalImageSrc(
                            newProfilePreview || activeAvatarUrl,
                          );
                          setShowProfilePicModal(true);
                        }
                      }}
                      className={`w-24 h-24 rounded-full shadow-md border-4 border-card bg-muted overflow-hidden relative group ${
                        newProfilePreview || activeAvatarUrl
                          ? "cursor-pointer"
                          : ""
                      }`}
                    >
                      {newProfilePreview || activeAvatarUrl ? (
                        <>
                          <img
                            src={newProfilePreview || activeAvatarUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <ZoomIn size={20} className="text-white" />
                          </div>
                        </>
                      ) : (
                        <AvatarPlaceholder
                          name={profileData.name}
                          className="w-full h-full"
                          size="normal"
                        />
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-bold block mb-2">
                      Update Profile Photo
                    </label>
                    {isParticipantRoute ? (
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold cursor-pointer transition-colors">
                        <Upload size={14} /> Choose Image (JPG / PNG / WEBP ·
                        Max 5 MB)
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProfilePicChange}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={handleProfilePicChange}
                        className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-6 file:rounded-full file:border-0 file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-colors cursor-pointer"
                      />
                    )}
                  </div>
                </div>

                {isParticipantRoute ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      {
                        label: "Full Name",
                        name: "name",
                        icon: User,
                        type: "text",
                        req: true,
                      },
                      {
                        label: "Father's Name",
                        name: "fatherName",
                        icon: User,
                        type: "text",
                        req: true,
                      },
                      {
                        label: "Roll Number",
                        name: "rollNumber",
                        icon: Hash,
                        type: "text",
                        req: true,
                      },
                      {
                        label: "Age (0–120)",
                        name: "age",
                        icon: Calendar,
                        type: "number",
                        req: true,
                        min: 0,
                        max: 120,
                      },
                      {
                        label: "School",
                        name: "school",
                        icon: School,
                        type: "text",
                        req: true,
                      },
                      {
                        label: "Class",
                        name: "className",
                        icon: GraduationCap,
                        type: "text",
                        req: true,
                      },
                    ].map((field) => (
                      <div key={field.name} className="space-y-2">
                        <label className="text-sm font-bold">
                          {field.label}{" "}
                          {field.req && (
                            <span className="text-destructive">*</span>
                          )}
                        </label>
                        <div className="relative">
                          <field.icon
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            size={16}
                          />
                          <input
                            type={field.type}
                            name={field.name}
                            min={field.min}
                            max={field.max}
                            value={formData[field.name] ?? ""}
                            onChange={handleInputChange}
                            required={field.req}
                            className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-shadow"
                          />
                        </div>
                      </div>
                    ))}
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-bold">
                        Address <span className="text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <MapPin
                          className="absolute left-3 top-3.5 text-muted-foreground"
                          size={16}
                        />
                        <textarea
                          rows={2}
                          name="address"
                          required
                          value={formData.address ?? ""}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      {
                        label: "Full Name",
                        name: "name",
                        icon: User,
                        type: "text",
                        req: true,
                      },
                      {
                        label: "Email Address",
                        name: "email",
                        icon: Mail,
                        type: "email",
                        req: true,
                      },
                      {
                        label: "Phone Number",
                        name: "phone",
                        icon: Phone,
                        type: "text",
                        req: true,
                        placeholder: "10-digit number",
                      },
                    ].map((field) => (
                      <div key={field.name} className="space-y-2">
                        <label className="text-sm font-bold">
                          {field.label}{" "}
                          {field.req && (
                            <span className="text-destructive">*</span>
                          )}
                        </label>
                        <div className="relative">
                          <field.icon
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            size={16}
                          />
                          <input
                            type={field.type}
                            name={field.name}
                            value={formData[field.name] || ""}
                            onChange={handleInputChange}
                            required={field.req}
                            placeholder={field.placeholder}
                            className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-shadow"
                          />
                        </div>
                      </div>
                    ))}

                    {isTargetStudent &&
                      [
                        {
                          label: "Father's Name",
                          name: "fatherName",
                          icon: User,
                          type: "text",
                        },
                        {
                          label: "Date of Birth",
                          name: "dob",
                          icon: Calendar,
                          type: "date",
                        },
                        {
                          label: "Nationality",
                          name: "nationality",
                          icon: Flag,
                          type: "select",
                          options: COUNTRIES,
                        },
                        {
                          label: "Address",
                          name: "address",
                          icon: MapPin,
                          type: "text",
                        },
                        {
                          label: "Stream",
                          name: "stream",
                          icon: BookOpen,
                          type: "select",
                          options: [
                            "Science",
                            "Commerce",
                            "Arts",
                            "Vocational",
                            "Diploma",
                            "B.Tech",
                            "Other",
                          ],
                        },
                        {
                          label: "Grade",
                          name: "grade",
                          icon: GraduationCap,
                          type: "text",
                        },
                        {
                          label: "Marks Obtained",
                          name: "marksObtained",
                          icon: FileText,
                          type: "number",
                        },
                        {
                          label: "Aadhar Number",
                          name: "adhar",
                          icon: Hash,
                          type: "text",
                          placeholder: "12-digit number",
                        },
                      ].map((field) => (
                        <div key={field.name} className="space-y-2">
                          <label className="text-sm font-bold">
                            {field.label}
                          </label>
                          <div className="relative">
                            <field.icon
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                              size={16}
                            />
                            {field.type === "select" ? (
                              <select
                                name={field.name}
                                value={formData[field.name] || ""}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background appearance-none focus:ring-2 focus:ring-primary/20 outline-none transition-shadow"
                              >
                                <option value="">Select {field.label}</option>
                                {field.options.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={field.type}
                                name={field.name}
                                value={
                                  field.type === "date" && formData[field.name]
                                    ? formData[field.name].split("T")[0]
                                    : formData[field.name] || ""
                                }
                                onChange={handleInputChange}
                                placeholder={field.placeholder}
                                className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-shadow"
                              />
                            )}
                          </div>
                        </div>
                      ))}

                    {isTargetStudent && (
                      <div className="space-y-2">
                        <label className="text-sm font-bold">Gender</label>
                        <div className="relative">
                          <User
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            size={16}
                          />
                          <select
                            name="gender"
                            value={formData.gender || ""}
                            onChange={handleInputChange}
                            className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl bg-background appearance-none outline-none focus:ring-2 focus:ring-primary/20"
                          >
                            <option value="">Select Gender</option>
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {isTargetStudent && (
                      <div className="col-span-1 md:col-span-2 mt-4 p-6 border-2 border-dashed border-border rounded-xl bg-muted/30">
                        <label className="text-sm font-bold block mb-3">
                          Update Documents (JPG/PNG Only)
                        </label>
                        <input
                          type="file"
                          multiple
                          accept="image/png, image/jpeg, image/jpg"
                          onChange={handleDocChange}
                          className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer transition-colors mb-4"
                        />

                        {(existingDocuments.length > 0 ||
                          newDocuments.length > 0) && (
                          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {existingDocuments.map((docUrl, idx) => (
                              <div
                                key={`existing-${idx}`}
                                className="relative group rounded-xl overflow-hidden h-28 border border-border shadow-sm"
                              >
                                <img
                                  src={docUrl}
                                  alt="Saved"
                                  className="w-full h-full object-cover cursor-pointer"
                                  onClick={() =>
                                    setActiveDocument({
                                      url: docUrl,
                                      name: `Saved Document ${idx + 1}`,
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() => removeExistingDocument(docUrl)}
                                  className="absolute top-1.5 right-1.5 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md hover:scale-110 transition-all z-10 cursor-pointer"
                                >
                                  <X size={14} strokeWidth={3} />
                                </button>
                                <span className="absolute bottom-1 left-1 bg-foreground/70 text-background text-[10px] px-1.5 py-0.5 rounded pointer-events-none">
                                  Saved
                                </span>
                              </div>
                            ))}
                            {newDocuments.map((doc) => (
                              <div
                                key={doc.id}
                                className="relative group rounded-xl overflow-hidden h-28 border border-border shadow-sm"
                              >
                                <img
                                  src={doc.previewUrl}
                                  alt="New"
                                  className="w-full h-full object-cover cursor-pointer"
                                  onClick={() =>
                                    setActiveDocument({
                                      url: doc.previewUrl,
                                      name: doc.file.name,
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() => removeNewDocument(doc.id)}
                                  className="absolute top-1.5 right-1.5 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md hover:scale-110 transition-all z-10 cursor-pointer"
                                >
                                  <X size={14} strokeWidth={3} />
                                </button>
                                <span className="absolute bottom-1 left-1 bg-success/80 text-success-foreground text-[10px] px-1.5 py-0.5 rounded pointer-events-none">
                                  New
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-border">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-6 py-3 rounded-xl font-bold text-sm bg-muted hover:bg-muted/80 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-8 py-3 rounded-xl font-bold text-sm bg-primary text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 active:scale-95 cursor-pointer"
                  >
                    <Save size={16} />{" "}
                    {isUpdating ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------------- SHARED LIGHTBOX, CERTIFICATE & PRINT MODALS ---------------- */}
      <AnimatePresence>
        {showProfilePicModal && modalImageSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowProfilePicModal(false)}
          >
            <div className="relative max-w-3xl w-full flex justify-center">
              <button
                type="button"
                className="absolute -top-12 right-0 sm:-right-8 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 p-2 rounded-full transition-colors z-50 cursor-pointer"
                onClick={() => setShowProfilePicModal(false)}
              >
                <X size={24} />
              </button>
              <motion.img
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                src={modalImageSrc}
                alt="Full Profile"
                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain border border-white/10"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </motion.div>
        )}

        {activeDocument && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-sm"
            onClick={() => setActiveDocument(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-5xl flex flex-col items-center gap-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="text-white" size={24} />
                  <h3 className="font-medium text-white text-lg">
                    {activeDocument.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDocument(null)}
                  className="p-2 text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={28} />
                </button>
              </div>
              <img
                src={activeDocument.url}
                alt={activeDocument.name}
                className="max-w-full max-h-[85vh] object-contain drop-shadow-2xl rounded-sm"
              />
            </motion.div>
          </motion.div>
        )}

        {certificateCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => {
              setCertificateCourse(null);
              setCertificateGrade("");
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-card p-6 rounded-2xl shadow-xl max-w-md w-full border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-bold">Certificate Grade</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {certificateCourse.name ||
                      certificateCourse.courseName ||
                      certificateCourse.title ||
                      "Course"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCertificateCourse(null);
                    setCertificateGrade("");
                  }}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <label className="block text-sm font-semibold mb-2">
                Enter Grade
              </label>
              <input
                type="text"
                value={certificateGrade}
                onChange={(e) => setCertificateGrade(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handlePrintCertificate()}
                autoFocus
                placeholder="Example: AA"
                className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              />
              <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-border">
                <button
                  type="button"
                  onClick={() => {
                    setCertificateCourse(null);
                    setCertificateGrade("");
                  }}
                  className="px-4 py-2 rounded-xl bg-muted hover:bg-muted/80 font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePrintCertificate}
                  className="px-5 py-2 rounded-xl bg-success hover:opacity-90 text-success-foreground font-semibold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Printer size={16} /> Preview &amp; Print
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {previewHtml && (
          <PrintPreviewModal
            html={previewHtml}
            title={previewTitle}
            onClose={() => setPreviewHtml(null)}
          />
        )}
      </AnimatePresence>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDeleteAction}
        itemName={profileData?.name}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ProfilePage;
