import {
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiPrisma,
  SiSupabase,
  SiRedis,
  SiFirebase,
  SiGooglecloud,
  SiDocker,
  SiVercel,
  SiFramer,
  SiThreedotjs,
  SiLangchain,
  SiDrizzle,
  SiClaude,
  SiLeaflet,
  SiFastapi,
  SiDatadog,
  SiClickhouse,
  SiCloudflare,
  SiHono,
  SiExpo,
  SiNodedotjs,
  SiMongodb,
  SiGooglemaps,
  SiPython,
  SiAstro,
  SiPytorch,
  SiNumpy,
  SiScipy,
  SiExpress,
  SiOpencv,
  SiSocketdotio,
  SiSolidity,
  SiEthereum,
  SiGooglegemini,
  SiNasa,
  SiVite,
  SiOpenjdk,
  SiSpringboot,
  SiCplusplus,
  SiAngular,
  SiMysql,
  SiGithubactions,
  SiNestjs,
  SiPostgresql,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiSwift,
  SiApple,
} from "react-icons/si";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";
import { Database, Sparkles, Brain, Boxes, Network, Activity, Code2, Flame, Cpu, Eye, Cloud, Link2, Rocket, Volume2, Plug, Workflow, ShieldCheck, Route, Layers, Container, Music } from "@/components/icons/glass-icons";

// adaptive => use currentColor (good for monochrome brands so they stay visible in dark/light)
const TECH_META = {
  ReactJS: { Icon: SiReact, color: "#61DAFB" },
  React: { Icon: SiReact, color: "#61DAFB" },
  NextJS: { Icon: SiNextdotjs, adaptive: true },
  "Next.js": { Icon: SiNextdotjs, adaptive: true },
  "Next.js 14": { Icon: SiNextdotjs, adaptive: true },
  Tailwindcss: { Icon: SiTailwindcss, color: "#06B6D4" },
  Prisma: { Icon: SiPrisma, adaptive: true },
  Supabase: { Icon: SiSupabase, color: "#3ECF8E" },
  OpenAI: { Icon: Sparkles, adaptive: true },
  Redis: { Icon: SiRedis, color: "#DC382D" },
  Firebase: { Icon: SiFirebase, color: "#F57C00" },
  GCP: { Icon: SiGooglecloud, color: "#4285F4" },
  Docker: { Icon: SiDocker, color: "#2496ED" },
  "Vercel AI SDK": { Icon: SiVercel, adaptive: true },
  "Frame Motion": { Icon: SiFramer, color: "#3B82F6" },
  Motion: { Icon: SiFramer, color: "#3B82F6" },
  ThreeJS: { Icon: SiThreedotjs, adaptive: true },
  "Three.js": { Icon: SiThreedotjs, adaptive: true },
  Langchain: { Icon: SiLangchain, color: "#1C8A6B" },
  "Node.js": { Icon: SiNodedotjs, color: "#5FA04E" },
  NodeJS: { Icon: SiNodedotjs, color: "#5FA04E" },

  // fallbacks — no Simple Icons entry, pick a thematic glass icon + brand-ish color
  Pinecone: { Icon: Database, color: "#6366F1" },
  RAG: { Icon: Sparkles, color: "#A855F7" },
  Mistral: { Icon: Brain, color: "#FA520F" },
  LlamaIndex: { Icon: Boxes, color: "#6E57E0" },
  Cognee: { Icon: Brain, color: "#7C3AED" },
  Kuzu: { Icon: Network, color: "#0EA5E9" },
  XYFlow: { Icon: Network, color: "#FF0072" },
  Langfuse: { Icon: Activity, color: "#0EA5E9" },
  Unsloth: { Icon: Cpu, color: "#10B981" },
  Drizzle: { Icon: SiDrizzle, color: "#84CC16" },
  "Drizzle ORM": { Icon: SiDrizzle, color: "#84CC16" },
  "Neon Postgres": { Icon: Database, color: "#00E599" },
  "Claude API": { Icon: SiClaude, color: "#D97757" },
  Leaflet: { Icon: SiLeaflet, color: "#199900" },
  BullMQ: { Icon: Workflow, color: "#DC382D" },
  "Better Auth": { Icon: ShieldCheck, color: "#F59E0B" },

  // hackathon-era stack
  "React JS": { Icon: SiReact, color: "#61DAFB" },
  "React Native": { Icon: SiReact, color: "#61DAFB" },
  MongoDB: { Icon: SiMongodb, color: "#47A248" },
  "Google Maps API": { Icon: SiGooglemaps, color: "#4285F4" },
  Python: { Icon: SiPython, color: "#3776AB" },
  Astro: { Icon: SiAstro, color: "#FF5D01" },
  PyTorch: { Icon: SiPytorch, color: "#EE4C2C" },
  NumPy: { Icon: SiNumpy, color: "#4DABCF" },
  SciPy: { Icon: SiScipy, color: "#8CAAE6" },
  music21: { Icon: Music, adaptive: true },
  Express: { Icon: SiExpress, adaptive: true },
  OpenCV: { Icon: SiOpencv, color: "#5C3EE8" },
  "Socket.IO": { Icon: SiSocketdotio, adaptive: true },
  Solidity: { Icon: SiSolidity, adaptive: true },
  Ethereum: { Icon: SiEthereum, adaptive: true },
  "Gemini 1.5 Pro": { Icon: SiGooglegemini, color: "#8B5CF6" },
  Gemini: { Icon: SiGooglegemini, color: "#8B5CF6" },
  FastAPI: { Icon: SiFastapi, color: "#009688" },
  Datadog: { Icon: SiDatadog, color: "#632CA6" },
  ClickHouse: { Icon: SiClickhouse, color: "#FAFF69", adaptive: true },
  OpenRouter: { Icon: Route, color: "#6467F2" },
  PRISM: { Icon: Activity, color: "#8B5CF6" },
  "Cloudflare Workers": { Icon: SiCloudflare, color: "#F38020" },
  "Cloudflare D1": { Icon: SiCloudflare, color: "#F38020" },
  "Cloudflare R2": { Icon: SiCloudflare, color: "#F38020" },
  "Cloudflare Queues": { Icon: SiCloudflare, color: "#F38020" },
  Hono: { Icon: SiHono, color: "#E36002" },
  "TanStack Start": { Icon: Layers, color: "#FF4154" },
  TanStack: { Icon: Layers, color: "#FF4154" },
  Expo: { Icon: SiExpo, adaptive: true },
  "S3 API": { Icon: Container, color: "#E25444" },
  "NASA Open APIs": { Icon: SiNasa, color: "#E03C31" },
  Vite: { Icon: SiVite, color: "#646CFF" },

  // no Simple Icons entry
  YOLO: { Icon: Eye, color: "#00BFFF" },
  "Serverless Functions": { Icon: Cloud, color: "#F59E0B" },
  Hardhat: { Icon: Flame, color: "#F0B90B" },
  "Web3.js": { Icon: Link2, color: "#F16822" },
  "Web Audio API": { Icon: Volume2, color: "#8B5CF6" },

  // backend / enterprise stack
  Java: { Icon: SiOpenjdk, color: "#ED8B00" },
  "Spring Boot": { Icon: SiSpringboot, color: "#6DB33F" },
  "C++": { Icon: SiCplusplus, color: "#00599C" },
  Angular: { Icon: SiAngular, color: "#DD0031" },
  MySQL: { Icon: SiMysql, color: "#4479A1" },
  Azure: { Icon: VscAzure, color: "#0078D4" },
  "REST APIs": { Icon: Plug, color: "#0EA5E9" },
  Microservices: { Icon: Boxes, color: "#8B5CF6" },
  "CI/CD": { Icon: SiGithubactions, color: "#2088FF" },
  Workflow: { Icon: Workflow, color: "#6366F1" },

  // project stack
  NestJS: { Icon: SiNestjs, color: "#E0234E" },
  "Nest.js": { Icon: SiNestjs, color: "#E0234E" },
  PostgreSQL: { Icon: SiPostgresql, color: "#4169E1" },
  AWS: { Icon: FaAws, color: "#FF9900" },
  TypeScript: { Icon: SiTypescript, color: "#3178C6" },
  JavaScript: { Icon: SiJavascript, color: "#F7DF1E" },
  HTML: { Icon: SiHtml5, color: "#E34F26" },
  CSS: { Icon: SiCss, color: "#1572B6" },
  "Tailwind CSS": { Icon: SiTailwindcss, color: "#06B6D4" },
  "OpenAI API": { Icon: Sparkles, adaptive: true },
  LightGBM: { Icon: Cpu, color: "#6495ED" },
  XGBoost: { Icon: Cpu, color: "#1A9A5B" },
  CatBoost: { Icon: Cpu, color: "#FFCC00" },
  Pandas: { Icon: Database, color: "#150458" },
  Swift: { Icon: SiSwift, color: "#F05138" },
  SwiftUI: { Icon: SiSwift, color: "#007AFF" },
  CoreML: { Icon: SiApple, adaptive: true },
};

const DEFAULT = { Icon: Code2, adaptive: true };

const hexToRgba = (hex, alpha) => {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const TechBadge = ({ name }) => {
  const meta = TECH_META[name] ?? DEFAULT;
  const { Icon, color, adaptive } = meta;

  if (adaptive) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-sm border border-dashed border-black/15 bg-black/4 px-1 py-px text-[0.5rem] text-foreground/80 dark:border-white/18 dark:bg-white/6 md:px-1.5 md:text-[0.5625rem]">
        <Icon aria-hidden focusable="false" className="h-2 w-2 md:h-2.5 md:w-2.5" />
        {name}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-0.5 rounded-sm border border-dashed px-1 py-px text-[0.5rem] font-medium md:px-1.5 md:text-[0.5625rem]"
      style={{
        backgroundColor: hexToRgba(color, 0.12),
        borderColor: hexToRgba(color, 0.35),
        color,
      }}
    >
      <Icon aria-hidden focusable="false" className="h-2 w-2 md:h-2.5 md:w-2.5" style={{ color }} />
      {name}
    </span>
  );
};
