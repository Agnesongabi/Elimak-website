// Base URL of the Django API. Leave empty in dev (Vite proxies /api).
// In production set VITE_API_URL, e.g. https://api.yourdomain.com
const BASE = import.meta.env.VITE_API_URL || "";

// Shown if the API cannot be reached, so the site never looks broken.
export const FALLBACK = {
  profile: {
    name: "Elinest Makori",
    stage_name: "Elimak Poet",
    brand: "Elimak Hub Solutions",
    handle: "VOICE_OF_ELI",
    tagline: "A voice to bring your brand to life.",
    phone: "+254790953764",
    whatsapp: "254790953764",
    bio: "Elinest Makori is a Kenyan digital creator, poet, spoken word artist and voiceover artist who creates spoken word poetry, religious and motivational content, and audio projects, and lends a warm, clear voice to brands, stories and events.",
    channel: {
      name: "ELIMAK SPACE",
      tagline: "Poet. Author. Speaker.",
      url: "https://www.youtube.com/@Elimakspace",
      videos: 104,
      subscribers: "1.1K",
      since: 2019,
    },
    socials: {
      youtube: "https://www.youtube.com/@Elimakspace",
      facebook: "https://www.facebook.com/elinest.makori.9/",
      instagram: "https://www.instagram.com/elinestmakori/",
      linkedin: "https://ke.linkedin.com/in/elinest-makori-0205381a7",
    },
  },
  services: [
    { id: 1, title: "Commercials", icon: "megaphone", description: "Punchy, memorable ad reads that make your brand stick." },
    { id: 2, title: "Narrations & Audiobooks", icon: "book", description: "Story-driven narration for audiobooks, documentaries and e-learning." },
    { id: 3, title: "Explainer Videos", icon: "play", description: "A clear voice that makes complex ideas simple." },
    { id: 4, title: "Spoken Word", icon: "feather", description: "Live and recorded spoken word poetry." },
    { id: 5, title: "MC Services", icon: "stage", description: "Energetic, professional emceeing for events." },
    { id: 6, title: "Content Creation", icon: "spark", description: "Digital content for campaigns and personal brands." },
  ],
  works: [],
};

async function get(path, fallback) {
  try {
    const res = await fetch(`${BASE}/api/${path}/`);
    if (!res.ok) throw new Error(res.statusText);
    return await res.json();
  } catch {
    return fallback;
  }
}

export const getProfile = () => get("profile", FALLBACK.profile);
export const getServices = () => get("services", FALLBACK.services);
export const getWorks = () => get("works", FALLBACK.works);
export const getPoems = () => get("poems", []);
export const getPoem = (slug) => get(`poems/${encodeURIComponent(slug)}`, null);

export async function sendContact(payload) {
  const res = await fetch(`${BASE}/api/contact/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const first = Object.values(data).flat()[0];
    throw new Error(typeof first === "string" ? first : "Could not send your message. Please try again.");
  }
  return data;
}

export const mediaUrl = (path) => (!path ? "" : path.startsWith("http") ? path : `${BASE}${path}`);
