"use client";

import { useEffect, useState } from "react";

function embedSrc(id: string, origin?: string) {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    autoplay: "0",
  });
  if (origin) params.set("origin", origin);
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function EdutorialHeroVideo({
  youtubeId,
  title,
  company,
}: {
  youtubeId?: string;
  title: string;
  company: string;
}) {
  const [origin, setOrigin] = useState<string>();

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <figure className="edutorial-hero-video mt-6 sm:mt-8">
      <div className="edutorial-hero-video-frame">
        {youtubeId ? (
          <iframe
            src={embedSrc(youtubeId, origin)}
            title={`${title} walkthrough on Hash and Hashmap`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        ) : (
          <div className="edutorial-hero-video-empty">
            <p className="edutorial-label" style={{ color: "rgba(255,255,255,0.45)" }}>
              Walkthrough
            </p>
            <p className="mt-2 max-w-md font-loop text-[18px] leading-6 text-white sm:text-[22px]">
              {title}
            </p>
            <p className="mt-2 font-loop text-[13px] leading-5 text-white/55">
              {company} video lands in this frame when it is published.
            </p>
          </div>
        )}
      </div>
      {youtubeId ? (
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="edutorial-label">Hash and Hashmap · YouTube</span>
          <a
            href={`https://www.youtube.com/watch?v=${youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="font-loop text-[12px] text-[var(--edu-mute)] underline-offset-2 hover:text-[var(--edu-ink)] hover:underline"
          >
            Watch on YouTube
          </a>
        </figcaption>
      ) : (
        <figcaption className="edutorial-label mt-2">Walkthrough frame</figcaption>
      )}
    </figure>
  );
}
