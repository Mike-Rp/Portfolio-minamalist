// Updated professional history supplied by Mikhail; ordered by end year, then start year.
export type ExperienceEntry = {
  id: string;
  role: string;
  organization: string;
  employmentType?: string;
  startYear: number;
  endYear: number;
  responsibilities: string[];
};
export const experience: ExperienceEntry[] = [
  {
    "id": "telegram-mini-app",
    "role": "Telegram Mini App Developer",
    "organization": "Indonesian Client",
    "employmentType": "Freelance",
    "startYear": 2025,
    "endYear": 2026,
    "responsibilities": [
      "Developed two functional Telegram Mini Apps for two UK-based streamers.",
      "Managed online communities through the applications."
    ]
  },
  {
    "id": "computer-society",
    "role": "Graphic Designer & Social Media Manager",
    "organization": "Computer Society",
    "employmentType": "Volunteer",
    "startYear": 2024,
    "endYear": 2026,
    "responsibilities": [
      "Created and managed social media content to promote events while maintaining the organization's visual identity.",
      "Designed jerseys and organization shirts for Information Technology and Computer Science students and faculty members."
    ]
  },
  {
    "id": "sports-design",
    "role": "Sports Graphic Designer",
    "organization": "Freelance",
    "startYear": 2025,
    "endYear": 2025,
    "responsibilities": [
      "Designed match-day graphics, player highlights, and social media content while collaborating with clients on team identity."
    ]
  },
  {
    "id": "casinodrop",
    "role": "Graphic Designer, Motion Designer & Web Developer",
    "organization": "CasinoDrop",
    "employmentType": "Freelance",
    "startYear": 2024,
    "endYear": 2025,
    "responsibilities": [
      "Designed roll-up banners, booth backdrops, and LED standee visuals for LIQUIFY, a crypto and Web3 marketing conference in the United Kingdom.",
      "Produced daily promotional graphics across social media platforms.",
      "Created motion graphics and animated video content for social media campaigns.",
      "Designed animated stickers for Telegram and Discord communities.",
      "Designed and developed CasinoDrop's website landing page."
    ]
  },
  {
    "id": "stream-design",
    "role": "Stream Brand Designer",
    "organization": "Freelance",
    "startYear": 2022,
    "endYear": 2023,
    "responsibilities": [
      "Designed custom stream overlays, logos, and visual assets for content creators and streamers.",
      "Worked with both local and international clients to develop their streaming brand identities.",
      "Produced platform-specific graphics for Facebook, Instagram, X, and Twitch."
    ]
  },
  {
    "id": "video-editor",
    "role": "Graphic Designer & Video Editor",
    "organization": "Freelance",
    "startYear": 2021,
    "endYear": 2023,
    "responsibilities": [
      "Edited three vlogs per week for three clients, delivering content tailored to their respective channels.",
      "Designed YouTube thumbnails, channel banners, and profile graphics for new clients.",
      "Created custom animated intros for vloggers to strengthen their channel branding."
    ]
  }
];
