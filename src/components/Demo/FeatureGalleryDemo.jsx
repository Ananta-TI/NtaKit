import { useNavigate } from "react-router-dom";
import {
  Boxes,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import FeatureGallery from "../registry/FeatureGallery";

const ITEMS = [
  {
    title: "Design tokens",
    text: "Keep color, type, and spacing decisions aligned across every surface.",
    icon: Palette,
  },
  {
    title: "Motion presets",
    text: "Reusable spring and easing patterns keep interactions feeling consistent.",
    icon: Sparkles,
  },
  {
    title: "Accessible by default",
    text: "Keyboard navigation, focus handling, and reduced-motion support are built in.",
    icon: ShieldCheck,
  },
  {
    title: "Composable layouts",
    text: "Explore features as a 3D stack or switch to a responsive grid instantly.",
    icon: Boxes,
  },
  {
    title: "Theme aware",
    text: "Light and dark themes are driven by your existing brand tokens.",
    icon: Wand2,
  },
  {
    title: "Ship faster",
    text: "Copy the source, install it with jsrepo, and adapt it to your product.",
    icon: Rocket,
  },
];

const PALETTE = [
  "#A27B5C",
  "#0F9D72",
  "#B56576",
  "#5B8C6E",
  "#C08A3E",
  "#6C7A89",
];

export default function FeatureGalleryDemo({ preview = false, ...props }) {
  const navigate = useNavigate();

  return (
    <div className={preview ? "h-full w-full" : "h-[820px] w-full"}>
      <FeatureGallery
        items={ITEMS}
        eyebrow="Feature gallery"
        title="Showcase every feature in one place."
        description="A theme-aware gallery with a draggable 3D card stack, a responsive grid view, and a keyboard-friendly detail modal."
        palette={PALETTE}
        ctaLabel="Install NtaKit"
        onCta={() => navigate("/installation")}
        className={preview ? "rounded-2xl" : "rounded-3xl"}
        {...props}
      />
    </div>
  );
}
