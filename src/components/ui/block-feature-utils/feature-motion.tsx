import Image from "next/image";
import { cn } from "@/lib/utils";

/** Bottom-right visual — company aptitude packs. */
export default function FeatureMotion({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex h-full min-h-[264px] flex-col", className)}>
      <Image
        src="/developer-pro/aptitude/loop-track-company.jpg"
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 33vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c]/90 via-[#0b0b0c]/30 to-transparent" />
      <div className="relative z-[1] mt-auto p-6">
        <p className="font-loop-mono text-[11px] uppercase tracking-[0.18em] text-[#7eb6ff]">
          Company packs
        </p>
        <p className="mt-2 font-loop text-[18px] font-medium tracking-[-0.02em] text-white">
          Service & product OA non-coding sets
        </p>
      </div>
    </div>
  );
}
