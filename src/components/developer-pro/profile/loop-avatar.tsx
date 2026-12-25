import { loopAvatarSrc } from "@/lib/developer-pro/loop-avatar";
import { cn } from "@/lib/utils";

export function LoopAvatar({
  userId,
  name,
  imageUrl,
  size = 40,
  className,
}: {
  userId: string;
  name: string;
  imageUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const src = loopAvatarSrc(userId, imageUrl);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      title={name}
      className={cn("loop-profile-avatar", className)}
      style={{ width: size, height: size }}
    />
  );
}
