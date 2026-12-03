import { useState } from "react";
import type { CharacterProfile } from "../types/game";

interface CharacterAvatarProps {
  character: CharacterProfile;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  highlight?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps["size"]>, string> = {
  xs: "w-9 h-9 text-xs",
  sm: "w-11 h-11 text-sm",
  md: "w-16 h-16 text-base",
  lg: "w-24 h-24 text-xl",
  xl: "w-32 h-32 text-2xl",
};

export function CharacterAvatar({
  character,
  size = "md",
  className = "",
  highlight = false,
}: CharacterAvatarProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border-2 ${
        highlight
          ? "border-amber-500 shadow-md ring-2 ring-amber-200"
          : "border-[#D9C5AD]"
      } ${character.accentBg} ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgError ? (
        <img
          src={character.image}
          alt={`Chân dung ${character.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center font-display font-bold ${character.accentText}`}
        >
          {character.initials}
        </div>
      )}
    </div>
  );
}
