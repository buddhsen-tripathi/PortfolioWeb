import {
  Activity01Icon,
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Book04Icon,
  Calendar03Icon,
  Copy01Icon,
  CpuIcon,
  CloudIcon,
  ContainerIcon,
  DatabaseIcon,
  File02Icon,
  FireIcon,
  Layers01Icon,
  Link02Icon,
  Loading03Icon,
  Location01Icon,
  Mail01Icon,
  Mortarboard02Icon,
  MusicNote02Icon,
  NeuralNetworkIcon,
  PackageIcon,
  PauseIcon,
  PlayIcon,
  Plug01Icon,
  Brain02Icon,
  Rocket01Icon,
  Route01Icon,
  Search01Icon,
  SecurityCheckIcon,
  SourceCodeIcon,
  SparklesIcon,
  StarIcon,
  Tick02Icon,
  UserGroupIcon,
  ViewIcon,
  VolumeHighIcon,
  WorkflowSquare06Icon,
} from "@hugeicons/core-free-icons";
import { createGlassIcon } from "./glass-icon";

// The site's icon set: Hugeicons (MIT) in the glass style. The second argument
// lists which of the icon's shapes get the glass fill.

// Arrows and marks: strokes only
export const ArrowUpRight = createGlassIcon(ArrowUpRight01Icon, [], "ArrowUpRight");
export const ArrowRight = createGlassIcon(ArrowRight02Icon, [], "ArrowRight");
export const ArrowLeft = createGlassIcon(ArrowLeft02Icon, [], "ArrowLeft");
export const ChevronDown = createGlassIcon(ArrowDown01Icon, [], "ChevronDown");
export const Check = createGlassIcon(Tick02Icon, [], "Check");
export const Loader2 = createGlassIcon(Loading03Icon, [], "Loader2");
export const Code2 = createGlassIcon(SourceCodeIcon, [], "Code2");
export const Link2 = createGlassIcon(Link02Icon, [], "Link2");

// Interface
export const Search = createGlassIcon(Search01Icon, [1], "Search");
export const Copy = createGlassIcon(Copy01Icon, [0], "Copy");
export const Eye = createGlassIcon(ViewIcon, [0], "Eye");
export const Star = createGlassIcon(StarIcon, [0], "Star");
export const Mail = createGlassIcon(Mail01Icon, [1], "Mail");
export const MapPin = createGlassIcon(Location01Icon, [0], "MapPin");
export const CalendarDays = createGlassIcon(Calendar03Icon, [1], "CalendarDays");
export const FileText = createGlassIcon(File02Icon, [2], "FileText");
export const GraduationCap = createGlassIcon(Mortarboard02Icon, [0], "GraduationCap");
export const Book = createGlassIcon(Book04Icon, [0], "Book");
export const Users = createGlassIcon(UserGroupIcon, [1], "Users");
export const Play = createGlassIcon(PlayIcon, [0], "Play");
export const Pause = createGlassIcon(PauseIcon, [0, 1], "Pause");

// Tech badge fallbacks
export const Database = createGlassIcon(DatabaseIcon, [0], "Database");
export const Sparkles = createGlassIcon(SparklesIcon, [0, 1], "Sparkles");
export const Brain = createGlassIcon(Brain02Icon, [1], "Brain");
export const Boxes = createGlassIcon(PackageIcon, [0], "Boxes");
export const Network = createGlassIcon(NeuralNetworkIcon, [], "Network");
export const Activity = createGlassIcon(Activity01Icon, [0], "Activity");
export const Flame = createGlassIcon(FireIcon, [0], "Flame");
export const Cpu = createGlassIcon(CpuIcon, [0], "Cpu");
export const Cloud = createGlassIcon(CloudIcon, [0], "Cloud");
export const Rocket = createGlassIcon(Rocket01Icon, [0], "Rocket");
export const Volume2 = createGlassIcon(VolumeHighIcon, [0], "Volume2");
export const Plug = createGlassIcon(Plug01Icon, [1], "Plug");
export const Workflow = createGlassIcon(WorkflowSquare06Icon, [0, 1, 2], "Workflow");
export const ShieldCheck = createGlassIcon(SecurityCheckIcon, [0], "ShieldCheck");
export const Route = createGlassIcon(Route01Icon, [0, 1], "Route");
export const Layers = createGlassIcon(Layers01Icon, [0], "Layers");
export const Container = createGlassIcon(ContainerIcon, [0], "Container");
export const Music = createGlassIcon(MusicNote02Icon, [1], "Music");
