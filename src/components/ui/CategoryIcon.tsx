import {
  Briefcase,
  Clapperboard,
  Folder,
  Gamepad2,
  Globe,
  GraduationCap,
  Heart,
  Mail,
  Music,
  Shield,
  ShoppingBag,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  globe: Globe,
  wallet: Wallet,
  briefcase: Briefcase,
  user: User,
  "shopping-bag": ShoppingBag,
  "graduation-cap": GraduationCap,
  clapperboard: Clapperboard,
  gamepad: Gamepad2,
  heart: Heart,
  shield: Shield,
  mail: Mail,
  music: Music,
};

export const CATEGORY_COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f59e0b",
  "#84cc16",
  "#10b981",
  "#06b6d4",
  "#64748b",
  "#a855f7",
];

export function CategoryIcon({ icon, size = 16, className }: { icon: string; size?: number; className?: string }) {
  const Icon = CATEGORY_ICONS[icon] ?? Folder;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
