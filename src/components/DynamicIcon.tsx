import {
  Code2,
  Database,
  Globe,
  MapPin,
  MessageCircle,
  Plane,
  Server,
  Sparkles,
  Sprout,
  Target,
  Wrench,
  Zap,
} from "lucide-react";
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from "@/components/Icons";
import type { SocialPlatform } from "@/lib/homepage-types";

export function SocialIcon({
  platform,
  className = "size-4",
}: {
  platform?: SocialPlatform | string;
  className?: string;
}) {
  switch ((platform || "").toLowerCase()) {
    case "linkedin":
      return <LinkedInIcon className={className} />;
    case "github":
      return <GitHubIcon className={className} />;
    case "facebook":
      return <FacebookIcon className={className} />;
    case "instagram":
      return <InstagramIcon className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export function DynamicLucideIcon({
  name,
  className = "size-5",
}: {
  name?: string;
  className?: string;
}) {
  switch (name) {
    case "Code2":
      return <Code2 className={className} />;
    case "Server":
      return <Server className={className} />;
    case "Database":
      return <Database className={className} />;
    case "Wrench":
      return <Wrench className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Sprout":
      return <Sprout className={className} />;
    case "Target":
      return <Target className={className} />;
    case "MessageCircle":
      return <MessageCircle className={className} />;
    case "Plane":
      return <Plane className={className} />;
    case "MapPin":
      return <MapPin className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
