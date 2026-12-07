import Image from "next/image";
import { cn } from "@/lib/utils";

/** Center hero visual — Loop edutorial / attempt path. */
export default function FeatureBuild({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex h-full min-h-[288px] flex-col", className)}>
      <Image
        src="/developer-pro/aptitude/loop-track-math.jpg"
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 40vw"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c]/90 via-[#0b0b0c]/35 to-transparent" />
      <div className="relative z-[1] mt-auto p-6">
        <p className="font-loop-mono text-[11px] uppercase tracking-[0.2em] text-[#7eb6ff]">
          [02] Loop path
        </p>
        <p className="mt-2 font-loop text-[22px] font-medium leading-snug tracking-[-0.02em] text-white">
          Attempt the stem → read the edutorial
        </p>
        <p className="mt-2 font-loop text-[13px] leading-5 text-white/65">
          Same shape as DSA: practice under OA pressure, then a detailed walkthrough.
        </p>
      </div>
    </div>
  );
}
