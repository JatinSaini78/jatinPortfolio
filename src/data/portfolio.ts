/**
 * Every fact on the site lives here. Pages and components only lay it out.
 * Keep claims checkable: they were verified against the project source code.
 */
export const profile = {
  name: "Jatin Saini",
  role: "iOS Developer",
  openToRoles: true,
  email: "js32640@gmail.com",
  phone: "+91 84397 48407",
  phoneDigits: "918439748407",
  linkedin: "https://www.linkedin.com/in/jatinsaini07",
  /** Set to a profile URL to show GitHub in the contact section and footer. */
  github: null as string | null,
  resume: "/Jatin-Saini-iOS-Resume.pdf",
  headline: ["Made for", "thumbs."],
  pitch:
    "I build native iPhone apps in Swift and SwiftUI, and take them from the first screen to App Review.",
  standing: "1.5 years of iOS, now at Zapplogics",
} as const;

export const sections = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "expertise", label: "Expertise" },
  { id: "contact", label: "Contact" },
] as const;

export type Slug = "linkle" | "asuaaq" | "hydrapet";

export interface Screen {
  id: string;
  src: string;
  caption: string;
  alt: string;
  w: number;
  h: number;
  /** Long screens scroll inside the phone, under fixed status and tab bars. */
  top?: string;
  tab?: string;
}

export interface Project {
  slug: Slug;
  name: string;
  line: string;
  summary: string;
  meta: { label: string; value: string }[];
  /** Three things a recruiter should take away, in one line each. */
  takeaways: { label: string; text: string }[];
  stack: string[];
  appStore?: string;
  screens: Screen[];
  /** Ids of the screens in the deck of phones that opens the case study, front one first. */
  opener: string[];
  /** Shown beside the gallery when the screens need explaining. */
  screensNote?: string;
  /** Chapter headings: each says what the chapter found. */
  chapters: { brief: string; architecture?: string; problems: string; decisions?: string; details: string };
  brief: string[];
  /** The size of the job in one sentence. Figures between asterisks are set large. */
  scale?: string;
  architecture?: { intro: string; layers: { name: string; tech: string; note: string }[]; after?: string[] };
  problems: { title: string; body: string }[];
  decisions?: { intro: string; columns: string[]; rows: string[][]; after?: string };
  details?: { title: string; items: string[] }[];
}

const sizes = { linkle: [402, 874], asuaaq: [375, 812], hydrapet: [402, 874] } as const;
/** `long` is the full height of a screen that scrolls. */
const screen = (slug: Slug, id: string, caption: string, alt: string, long?: number): Screen => ({
  id, caption, alt, src: `/${slug}/${id}.webp`, w: sizes[slug][0], h: long ?? sizes[slug][1],
  ...(long && { top: `/${slug}/${id}-top.webp`, ...(slug === "hydrapet" && { tab: `/${slug}/${id}-tab.webp` }) }),
});

export const projects: Record<Slug, Project> = {
  linkle: {
    slug: "linkle",
    name: "Linkle",
    line: "Join a small plan nearby. Meet the group before you go.",
    summary:
      "Most social apps start with a profile. Linkle starts with a plan: an open mic, a board-game night, a sunrise trek. You join on your own and get to know everyone in the group chat first.",
    meta: [
      { label: "Role", value: "Sole iOS developer, personal project" },
      { label: "Platform", value: "iPhone, iOS 18.6+" },
      { label: "Built with", value: "Swift 6, SwiftUI, Firebase" },
    ],
    takeaways: [
      { label: "Owned", text: "Architecture, design system, all 13 flows and the Firebase integration." },
      { label: "Hardest part", text: "A real-time chat that survives bad signal and can’t be spoofed." },
      { label: "Scale", text: "104 Figma screens turned into 29,000 lines of Swift\u00a06." },
    ],
    stack: ["Swift 6", "SwiftUI", "Firebase Auth", "Realtime Database", "StoreKit 2", "MapKit", "EventKit", "CoreLocation", "PhotosUI"],
    screens: [
      screen("linkle", "welcome", "Say hello", "Welcome screen: find your people, with phone, Apple and email sign-in"),
      screen("linkle", "discover", "Find a plan", "Discover: an open mic night happening near you this weekend"),
      screen("linkle", "plan", "Look before you join", "Plan detail for the open mic: the date, the area, spots left and a button to join"),
      screen("linkle", "joined", "You’re in", "Confirmation: open the group chat or add the plan to your calendar"),
      screen("linkle", "chat", "Meet the group", "Group chat with a poll and messages from people going"),
      screen("linkle", "myplans", "Count down to it", "My plans: a countdown to the open mic, and what comes after it"),
      screen("linkle", "map", "Look around", "Map of plans in the area"),
      screen("linkle", "create", "Host your own", "Create a plan, step 1 of 4: title, category and description"),
    ],
    opener: ["discover", "plan", "chat"],
    chapters: {
      brief: "Plans first, profiles later",
      architecture: "Screens never know the backend",
      problems: "Built for bad signal and bad actors",
      decisions: "When the specs disagreed",
      details: "Finished to the edges",
    },
    brief: [
      "Making friends as an adult is hard. Big events are anonymous, and most social apps put profiles before plans. Linkle turns that around.",
      "I worked from a designer’s Figma file and a product manager’s spec. As the only iOS developer, I owned everything after that.",
    ],
    scale: "*104* Figma screens and *13* flows, built from *29* shared components in *29,000* lines of Swift\u00a06.",
    architecture: {
      intro: "MVVM in strict Swift 6. Each layer talks only to the one below it, through a protocol, so the backend can change without touching a screen.",
      layers: [
        { name: "Screens", tech: "SwiftUI", note: "Design-system components only. No business logic." },
        { name: "State", tech: "@Observable view models", note: "On the main actor, with repositories, clock and analytics injected." },
        { name: "Data", tech: "Repository protocols", note: "Backed by actors, so shared state is safe by construction." },
        { name: "Backend", tech: "Firebase", note: "Auth for sign-in and the Realtime Database for chat." },
      ],
    },
    problems: [
      {
        title: "Firebase ignores Swift’s cancellation",
        body: "Close a screen, and Firebase’s async calls keep running. I wrapped database reads and writes in a cancellation-aware bridge with timeouts: 15 seconds, or 10 for a send. Leaving a screen now leaves nothing behind.",
      },
      {
        title: "A group chat nobody can fake",
        body: "Security rules check every message’s sender and host flag against real membership. Messages are create-only and keyed by their client ID, so a retried send can’t double up. Failed sends wait in an offline outbox.",
      },
      {
        title: "One account, three ways in",
        body: "Phone, Apple and email sign-in all end at one phone-verified account, so nobody creates a second one by accident. The 18+ age gate lives in the Keychain and survives a reinstall.",
      },
      {
        title: "No dead ends",
        body: "One generic Loadable state gives every data screen the same loading, empty, offline and error behaviour. If a refresh fails, the old content stays and a toast explains why.",
      },
    ],
    decisions: {
      intro: "Figma owned the visuals and the spec owned the behaviour. When they disagreed, I logged it and settled it by that rule instead of guessing.",
      columns: ["Topic", "Figma", "Spec", "Built"],
      rows: [
        ["Meeting place", "Exact place before you join", "Exact place only after you join", "An approximate area until you join"],
        ["Host profile", "Star rating and review count", "Ratings stay private", "Hosted, joined and met counts"],
        ["Polls", "Multiple answers, three options", "Single choice, two options to start", "Single choice, two to start"],
      ],
    },
    details: [
      { title: "Apple frameworks", items: ["A StoreKit 2 “Host Pro” subscription", "MapKit plan maps and a meeting-point picker", "EventKit calendar export", "Local reminders 24 and 2 hours before a plan"] },
      { title: "Accessibility", items: ["VoiceOver labels on cards, avatars and icon buttons", "Dynamic Type without clipping", "44 pt tap targets", "Reduce Motion respected"] },
      { title: "Safety", items: ["Report a plan or a person, block and unblock", "Buttons that say what they do: “Leave plan”, never “Yes”", "Deleting an account asks for a fresh SMS code"] },
    ],
  },

  asuaaq: {
    slug: "asuaaq",
    name: "Asuaaq",
    line: "Buying and selling, in English and Arabic.",
    summary:
      "A classifieds app that’s live on the App Store. As an intern at Rudra IT Network, I helped move it from UIKit to SwiftUI, and made it read naturally in both directions.",
    meta: [
      { label: "Role", value: "iOS Developer Intern, Rudra IT Network" },
      { label: "Platform", value: "iPhone, iOS 15+" },
      { label: "Status", value: "Live on the App Store" },
    ],
    takeaways: [
      { label: "Owned", text: "Rebuilding UIKit screens in SwiftUI on MVVM." },
      { label: "Hardest part", text: "Arabic layouts that mirror properly, not just translated text." },
      { label: "Status", text: "Live on the App Store today." },
    ],
    stack: ["Swift", "SwiftUI", "UIKit", "MVVM", "REST APIs", "Firebase", "String Catalogs"],
    appStore: "https://apps.apple.com/app/asuaaq/id1539385826",
    screens: [
      screen("asuaaq", "categories", "Pick your interests", "Onboarding sheet: select your interested categories"),
      screen("asuaaq", "home", "Browse", "Home: listings with search, filters and categories"),
      screen("asuaaq", "product", "Look closer", "Product page with price, seller and similar listings", 1734),
      screen("asuaaq", "dark", "Lights off", "Home in dark mode"),
    ],
    opener: ["home", "dark"],
    screensNote: "The 2025 version I worked on, with sample listings. The live app has been updated since.",
    chapters: { brief: "Moving a marketplace to SwiftUI", problems: "What I did", details: "Built with" },
    brief: [
      "Asuaaq lets people buy, sell and find things in their community. When I joined as an intern, the app was built in UIKit.",
      "I worked on moving it to SwiftUI, adding Arabic beside English, and connecting the screens to live data.",
    ],
    problems: [
      { title: "UIKit to SwiftUI, one screen at a time", body: "I rebuilt screens in SwiftUI on MVVM, one at a time, rather than rewriting the whole app at once." },
      { title: "Two languages, two directions", body: "Arabic isn’t English with different words. I implemented localization with right-to-left layouts, so the interface mirrors along with the text." },
      { title: "Live data, fewer slow spots", body: "I integrated REST APIs and Firebase for listings and backend communication, fixing bugs and slow spots along the way." },
    ],
  },

  hydrapet: {
    slug: "hydrapet",
    name: "HydraPet",
    line: "Drink water. Fill a camel.",
    summary:
      "Reminders are easy to ignore. A thirsty animal isn’t. Pick a companion, log what you drink, and watch it fill up through the day. Better drinks fill it more.",
    meta: [
      { label: "Role", value: "Sole iOS developer, personal project" },
      { label: "Platform", value: "iPhone, iOS 18.6+" },
      { label: "Built with", value: "SwiftUI, SwiftData" },
    ],
    takeaways: [
      { label: "Owned", text: "Everything from the design specs to the finished SwiftUI app." },
      { label: "Hardest part", text: "Finding a flaw in the spec’s fill formula, and fixing it." },
      { label: "Scale", text: "13 drinks, 19 challenges and 8 languages you can switch live." },
    ],
    stack: ["SwiftUI", "SwiftData", "@Observable", "Swift Concurrency", "UserNotifications", "ImageRenderer", "String Catalogs"],
    screens: [
      screen("hydrapet", "home", "Start the day", "Home: the camel is 55% full, with layers for water, milk, juice and coffee"),
      screen("hydrapet", "adjust", "Pour a drink", "Adjust quantity sheet with cup, glass and bottle sizes"),
      screen("hydrapet", "goal", "Goal met", "Goal met: the camel is full to the top and confetti falls"),
      screen("hydrapet", "challenges", "Keep a streak", "Challenges: day four of a five-day streak, experiments and collections"),
      screen("hydrapet", "celebrate", "Earn a badge", "Challenge complete: a badge is unlocked, with a button to share it"),
      screen("hydrapet", "insights", "See the week", "Insights: a weekly hydration score, a chart of the week and the drinks behind it", 1187),
      screen("hydrapet", "settings", "Make it yours", "Settings: companion, daily goal, glass size and reminders"),
    ],
    opener: ["goal", "insights", "challenges"],
    chapters: {
      brief: "No guilt trips",
      architecture: "Swift from top to bottom",
      problems: "Rules that have to add up",
      decisions: "Five documents, one answer",
      details: "The small pleasures",
    },
    brief: [
      "HydraPet ties a boring habit to a companion you care about. Miss a day, and it starts a comeback challenge instead of a guilt trip.",
      "The spec was five documents and a Figma file. I turned them into a native SwiftUI app, keeping every rule, formula and edge case.",
    ],
    scale: "*13* drinks, each weighted. *6* companions, *19* challenges and *8* languages you can switch live.",
    architecture: {
      intro: "SwiftUI draws it, SwiftData stores it, and each layer only knows the one below.",
      layers: [
        { name: "Screens", tech: "SwiftUI", note: "The liquid fill, waves and confetti are all native SwiftUI animation." },
        { name: "State", tech: "@Observable view models", note: "On the main actor, so the interface always updates safely." },
        { name: "Rules", tech: "Swift services", note: "Hydration, streaks, challenges and insights, kept out of the screens." },
        { name: "Data", tech: "SwiftData", note: "Behind repository protocols, with in-memory versions for previews." },
        { name: "System", tech: "UserNotifications and ImageRenderer", note: "For reminders, and the share card you get after a challenge." },
      ],
      after: [
        "Repositories publish changes as an AsyncStream. Log a drink on Home, and Insights and Challenges update themselves without a shared global store.",
        "I built it with AI coding agents, one slice at a time. Each slice had a written spec and a plan. I approved the spec, settled its open questions and checked the result before starting the next.",
      ],
    },
    problems: [
      { title: "A fill that adds up", body: "The spec sized each drink’s layer by volume, but the whole fill by hydration score. A litre of coffee would have drawn a 50% layer inside an animal that was 25% full. I sized both by score, so the layers always add up." },
      { title: "Fair verdicts, days later", body: "Every challenge day gets a verdict: passed, failed with a reason, pending, or a rest day. Open the app after a break and it settles each missed day in order, oldest first." },
      { title: "A missed day starts a comeback", body: "Days are stored as local calendar dates, so a streak follows the user’s own day. Miss a goal and Bounce Back starts by itself. Miss three days and it’s Fresh Start." },
      { title: "Eight languages, no restart", body: "The picker swaps the locale and layout direction in the SwiftUI environment. Choose Arabic and the whole app turns right-to-left on the spot." },
    ],
    decisions: {
      intro: "Five documents and a Figma file didn’t always agree. I settled each conflict in writing, with the reasoning.",
      columns: ["Topic", "The conflict", "Built"],
      rows: [
        ["Fill layers", "Layers by volume, the total by hydration score", "Both by score, so layers sum to the fill"],
        ["Fill spring", "One document says damping ratio 0.7, another works out to 0.52", "0.7, settling inside the 400 ms limit"],
        ["Owl’s scene", "The spec gives the owl no theme; the asset list puts it in a forest", "Forest, matching its artwork"],
      ],
      after: "Then I rendered each screen in the simulator and compared it with its Figma frame, tracing every difference back to its source document.",
    },
    details: [
      { title: "The habit loop", items: ["A weekly score out of 100", "Reminders at each companion’s own times", "A share card when you finish a challenge"] },
      { title: "Companions", items: ["Six animals, each with its own goal and scene", "Nine themes", "Confetti when the goal is met"] },
      { title: "Craft", items: ["Spring-animated liquid with a moving surface", "Haptics on the moments that matter", "VoiceOver reads the fill level"] },
    ],
  },
};

export const projectOrder: Slug[] = ["linkle", "asuaaq", "hydrapet"];

export const about = {
  title: "I’d rather ask than guess.",
  intro: [
    "Specs have gaps. Designs and documents contradict each other. When I find a gap, I write it down, settle it with a reason, and only then build. It saves everyone a second version.",
    "I finished my computer applications degree in June 2025 and started an iOS internship the next month. Since September 2025 I’ve been building client apps full-time at Zapplogics.",
  ],
  principles: [
    { title: "Native first", body: "If Apple already solved it, I use Apple’s answer. HydraPet’s liquid, waves and confetti are all SwiftUI, with no animation library." },
    { title: "Design the bad day", body: "Slow network, empty list, no signal. In Linkle, every data screen handles all of them the same way." },
    { title: "Build it once", body: "Repeated parts become shared components. Linkle’s 104 Figma screens are built from 29 of them." },
    { title: "AI, with a reviewer", body: "I use coding agents on written specs and plans, then check the result myself. The decisions stay mine." },
  ],
};

export const experience = [
  {
    company: "Zapplogics Solution LLP",
    logo: "/brand/zapplogics.webp",
    role: "iOS Developer",
    kind: "Full-time",
    from: "Sep 2025",
    to: "Now",
    summary: "Client iPhone apps, from the first screen to the App Store release.",
    points: [
      "Build and maintain production iPhone apps in Swift, SwiftUI and UIKit on MVVM.",
      "Take builds through TestFlight and App Store Connect, up to App Review.",
      "Integrate REST APIs, push notifications and Firebase: Authentication, Firestore, Storage and Analytics.",
      "Track down crashes, UI defects and performance issues with QA before release.",
      "Turn repeated screens into reusable components, with designers and backend developers.",
    ],
  },
  {
    company: "Rudra IT Network",
    logo: "/brand/rudra.webp",
    role: "iOS Developer Intern",
    kind: "Internship",
    from: "Jul 2025",
    to: "Aug 2025",
    summary: "Helped bring Asuaaq, now live on the App Store, into SwiftUI.",
    points: [
      "Migrated screens from UIKit to SwiftUI on MVVM.",
      "Added Arabic beside English, with right-to-left layouts.",
      "Integrated REST APIs and Firebase for listing data.",
    ],
    link: { label: "See the Asuaaq case study", href: "/work/asuaaq" },
  },
  {
    company: "Chaudhary Charan Singh University",
    logo: null,
    role: "Bachelor of Computer Applications",
    kind: "Degree",
    from: "Jun 2025",
    to: "",
    summary: "Graduated, then started the internship the following month.",
    points: [],
  },
] as { company: string; logo: string | null; role: string; kind: string; from: string; to: string; summary: string; points: string[]; link?: { label: string; href: string } }[];

export const expertise: { title: string; tools: string; proof: string; href?: string }[] = [
  { title: "Native interfaces", tools: "Swift, SwiftUI, UIKit", proof: "Daily client work, plus 104 Figma screens built for Linkle.", href: "/work/linkle" },
  { title: "Architecture", tools: "MVVM, @Observable, Combine, repositories, dependency injection", proof: "In Linkle, the backend can be swapped without touching a screen.", href: "/work/linkle#architecture" },
  { title: "Concurrency", tools: "async/await, actors, strict Swift 6", proof: "A cancellation-aware bridge around Firebase.", href: "/work/linkle#problems" },
  { title: "Backends", tools: "REST, Codable, Firebase Auth, Firestore, Realtime Database, push", proof: "Real-time group chat with an offline outbox.", href: "/work/linkle#problems" },
  { title: "On-device storage", tools: "SwiftData, Core Data, UserDefaults, Keychain", proof: "HydraPet’s logs, streaks and challenges live in SwiftData.", href: "/work/hydrapet" },
  { title: "Localization", tools: "String Catalogs, right-to-left layouts", proof: "Arabic in Asuaaq, eight live languages in HydraPet.", href: "/work/asuaaq" },
  { title: "Debugging and release", tools: "Xcode, crash investigation, performance, TestFlight, App Store Connect, Git", proof: "Client builds, from tracking down crashes with QA to App Review." },
  { title: "Apple frameworks", tools: "MapKit, CoreLocation, EventKit, PhotosUI, StoreKit 2, Sign in with Apple", proof: "All six work together in Linkle.", href: "/work/linkle" },
  { title: "AI agents", tools: "Claude Code, Cursor, Codex, MCP, written specs", proof: "HydraPet: spec, plan, agents, then my review.", href: "/work/hydrapet#architecture" },
];

export const games = [
  {
    name: "TimberStack",
    line: "Every plank has weight.",
    body: "A block-building game where oak, balsa, ice and stone each have real mass and friction. 36 levels, plus pass-the-phone modes.",
    tech: "SpriteKit physics, SwiftUI, SwiftData, Core Haptics",
    video: "/games/timberstack.mp4",
    poster: "/games/timberstack.webp",
  },
  {
    name: "PocketPutts",
    line: "Pull back. Let go.",
    body: "Mini golf you play like a slingshot, over five courses with surfaces that each play differently. There’s one daily shot at a hole-in-one.",
    tech: "SpriteKit, custom ball physics, SwiftUI, SwiftData",
    video: "/games/pocketputts.mp4",
    poster: "/games/pocketputts.webp",
  },
];
