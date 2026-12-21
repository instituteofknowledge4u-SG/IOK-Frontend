// "09:30" -> 570 | handles "00:00" as 1440 when used as an end time after startMinute
export const time24ToMinutes = (timeStr, { isEnd = false, startMinute = 0 } = {}) => {
  if (!timeStr || typeof timeStr !== "string") return null;
  const [h, m] = timeStr.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const total = h * 60 + m;
  if (isEnd && total === 0 && startMinute > 0) return 1440;
  return total;
};

// 570 -> "09:30" | 1440 -> "00:00"
export const minutesToTime24 = (minutes) => {
  if (minutes === null || minutes === undefined) return "";
  const clamped = minutes === 1440 ? 0 : Math.max(0, Math.min(1439, minutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// 570 -> "9:30 AM" | 1440 -> "12:00 AM"
export const minutesToDisplay12h = (minutes) => {
  if (minutes === null || minutes === undefined) return "--";
  if (minutes === 1440) return "12:00 AM";
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
};

export const formatSlotRange = (startMinute, endMinute) =>
  `${minutesToDisplay12h(startMinute)} – ${minutesToDisplay12h(endMinute)}`;

export const formatDurationMinutes = (startMinute, endMinute) => {
  const diff = endMinute - startMinute;
  if (diff <= 0) return "";
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs && mins) return `${hrs}h ${mins}m`;
  if (hrs) return `${hrs}h`;
  return `${mins}m`;
};

// Local YYYY-MM-DD (avoids UTC date-shift bugs)
export const toISODate = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const formatDatePretty = (isoDate) => {
  if (!isoDate) return "--";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const getDayName = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long" });
};

// Safely extracts MongoDB _id whether a field is populated or a raw string
export const getId = (ref) => {
  if (!ref) return "";
  return typeof ref === "object" ? ref._id || ref.id || "" : String(ref);
};

// Returns only fields whose values actually changed (API rejects empty PATCH bodies)
export const buildDiffPayload = (original, next) => {
  const diff = {};
  Object.keys(next).forEach((key) => {
    const prevVal = original?.[key] ?? "";
    const nextVal = next[key];
    if (nextVal !== undefined && nextVal !== prevVal) {
      diff[key] = nextVal;
    }
  });
  return diff;
};

export const EVENT_STATUS_STYLES = {
  SCHEDULED: "status-info",
  COMPLETED: "status-success",
  CANCELLED: "status-destructive",
};

export const SLOT_STATUS_STYLES = {
  AVAILABLE: "status-success",
  ALLOCATED: "status-warning",
};