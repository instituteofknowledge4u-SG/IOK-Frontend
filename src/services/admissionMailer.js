export const OWNER_EMAIL = "instituteofknowledge4u@gmail.com";
export const OWNER_PHONE = "+91 7278957733";

/**
 * Generates a readable admission tracking ID (e.g., IOK-2026-4912)
 */
export const generateReferenceId = () => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `IOK-${year}-${rand}`;
};

/**
 * Formats selected courses + student info into a clean structured email body
 */
export const buildEmailSummary = ({ referenceId, formData, selectedCourses }) => {
  const coursesBlock = selectedCourses
    .map(
      (c, i) =>
        `${i + 1}. ${c.title} [${c.chosenLevel || c.levels?.[0] || "Standard"}]\n` +
        `   Summary: ${c.shortDesc}\n` +
        `   Outcome: ${c.outcome}`
    )
    .join("\n\n");

  return [
    `NEW ADMISSION REQUEST — INSTITUTE OF KNOWLEDGE`,
    `Reference ID: ${referenceId}`,
    `Submitted On: ${new Date().toLocaleString("en-IN")}`,
    `--------------------------------------------------`,
    `STUDENT DETAILS`,
    `Full Name: ${formData.fullName}`,
    `Phone / WhatsApp: ${formData.phone}`,
    `Email: ${formData.email}`,
    `Education Level: ${formData.education}`,
    `Preferred Batch: ${formData.batchTime}`,
    `--------------------------------------------------`,
    `SELECTED COURSE(S) (${selectedCourses.length})`,
    coursesBlock,
    `--------------------------------------------------`,
    `STUDENT NOTES / QUESTIONS`,
    formData.message?.trim() || "None provided.",
  ].join("\n");
};

/**
 * Builds a mailto: fallback URL targeting the institute owner
 */
export const buildMailtoFallback = (payload) => {
  const subject = encodeURIComponent(
    `[${payload.referenceId}] Admission Request — ${payload.formData.fullName}`
  );
  const body = encodeURIComponent(buildEmailSummary(payload));
  return `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
};

/**
 * Sends admission request directly to institute owner's email.
 * Priority: 1) Custom Backend API -> 2) Web3Forms -> 3) Graceful mailto fallback
 */
export const sendAdmissionEmail = async (payload) => {
  const customApiUrl = import.meta.env.VITE_ADMISSION_API_URL;
  const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

  const formattedMessage = buildEmailSummary(payload);
  const courseNames = payload.selectedCourses
    .map((c) => `${c.title} (${c.chosenLevel || c.levels?.[0] || "Standard"})`)
    .join(", ");

  // Option A: Your own backend email endpoint (e.g., Nodemailer / Resend)
  if (customApiUrl) {
    const res = await fetch(customApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: OWNER_EMAIL,
        subject: `[${payload.referenceId}] New Admission Request: ${payload.formData.fullName}`,
        text: formattedMessage,
        ...payload,
      }),
    });
    if (!res.ok) throw new Error("Failed to send admission request via server.");
    return { mode: "api", referenceId: payload.referenceId };
  }

  // Option B: Web3Forms direct-to-email (zero backend required)
  if (web3FormsKey) {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: web3FormsKey,
        subject: `[${payload.referenceId}] New Admission Request — ${payload.formData.fullName}`,
        from_name: "Institute of Knowledge Admissions Portal",
        replyto: payload.formData.email,
        botcheck: payload.formData.botcheck || "",
        reference_id: payload.referenceId,
        student_name: payload.formData.fullName,
        phone: payload.formData.phone,
        email: payload.formData.email,
        education: payload.formData.education,
        preferred_batch: payload.formData.batchTime,
        selected_courses: courseNames,
        message: formattedMessage,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Email delivery failed. Please try again.");
    }
    return { mode: "web3forms", referenceId: payload.referenceId };
  }

  // Option C: Local dev fallback (triggers user's mail client pre-addressed to owner)
  return {
    mode: "mailto",
    referenceId: payload.referenceId,
    mailtoUrl: buildMailtoFallback(payload),
  };
};