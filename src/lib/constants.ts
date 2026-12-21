export const CLASS_LEVELS = [6, 7, 8, 9, 10, 11, 12] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const STREAMS = ["Science", "Arts", "Commerce"] as const;
export type StreamType = (typeof STREAMS)[number];

export const SUBJECTS = [
  "English",
  "Assamese",
  "General Science",
  "Social Science",
  "Math",
  "Advanced Math",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Alt English",
] as const;

export const NOTE_TYPES = [
  { value: "text", label: "Text Note" },
  { value: "pdf", label: "PDF Document" },
  { value: "image", label: "Image / Photo" },
  { value: "audio", label: "Audio / Voice Note" },
  { value: "video", label: "Video Upload" },
  { value: "mcq", label: "Practice MCQ" },
  { value: "link", label: "YouTube / Facebook / Media Link" },
] as const;

export const ASSIGNMENT_FORMATS = [
  { value: "mcq", label: "MCQ Questions" },
  { value: "long", label: "Long Question & Answer" },
  { value: "pdf", label: "Upload PDF" },
  { value: "images", label: "Upload Images (Max 30)" },
] as const;

export const TEST_FORMATS = [
  { value: "mcq", label: "MCQ (Auto-Evaluated)" },
  { value: "short", label: "Short Answer" },
  { value: "long", label: "Long Answer" },
  { value: "short_long", label: "Short + Long Answer" },
  { value: "pdf", label: "PDF Question Paper" },
] as const;

export function normalizeMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return digits.slice(-10);
  }
  return digits.slice(-10);
}

export function buildWhatsAppUrl(phoneWithCountryCode: string, message: string): string {
  const cleaned = phoneWithCountryCode.replace(/\D/g, "");
  const fullNumber = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/shorts/")[1]?.split("/")[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return url;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function detectLinkPlatform(url: string): "youtube" | "facebook" | "image" | "video" | "other" {
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
  if (lower.includes("facebook.com") || lower.includes("fb.watch")) return "facebook";
  if (/\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(lower)) return "image";
  if (/\.(mp4|webm|mov)(\?|$)/i.test(lower)) return "video";
  return "other";
}
