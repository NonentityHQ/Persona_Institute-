'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ExternalLink, Play } from 'lucide-react';

const DEFAULT_VIDEO_ID = 'd3UyoUsg-08';

function extractYoutubeId(value?: string): string {
  if (!value) return DEFAULT_VIDEO_ID;
  try {
    const url = new URL(value);
    if (url.hostname.includes('youtu.be')) return url.pathname.split('/').filter(Boolean)[0] || DEFAULT_VIDEO_ID;
    const queryId = url.searchParams.get('v');
    if (queryId) return queryId;
    const parts = url.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live'].includes(parts[0]) && parts[1]) return parts[1];
  } catch {
    // Invalid CMS URL: retain the existing introduction video.
  }
  return DEFAULT_VIDEO_ID;
}

type Props = { videoUrl?: string };

/**
 * Editable from Sanity > Site Settings > Hero.
 * Keep the hero lightweight: the YouTube player (and its third-party scripts)
 * is mounted only after an explicit play action. The poster is the LCP image.
 */
export default function HeroVideo({ videoUrl }: Props) {
  const videoId = useMemo(() => extractYoutubeId(videoUrl), [videoUrl]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const thumbnail = `https://img.youtube.com/vi/${videoId}/${thumbnailFailed ? 'hqdefault' : 'maxresdefault'}.jpg`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <div className="h3d-video-player relative">
      {isPlaying ? (
        <iframe
          key={videoId}
          className="h3d-video relative z-[1] h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&controls=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3`}
          title="Persona Institute introduction video"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          loading="eager"
        />
      ) : (
        <>
          <Image
            src={thumbnail}
            alt="Persona Institute introduction video"
            fill
            priority
            sizes="(max-width: 768px) 94vw, 52vw"
            quality={76}
            className="absolute inset-0 z-0 h-full w-full object-cover"
            onError={() => setThumbnailFailed(true)}
          />
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            className="h3d-video-play absolute inset-0 z-[2] grid place-items-center"
            aria-label="Play Persona Institute introduction video"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-white/90 bg-[#ee1230]/90 text-white shadow-[0_8px_28px_rgba(0,0,0,.28)] transition-transform duration-200 sm:h-[4.5rem] sm:w-[4.5rem]">
              <Play size={25} fill="currentColor" className="ml-1" />
            </span>
          </button>
          <span className="pointer-events-none absolute bottom-3 left-3 z-[2] rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white">
            Watch introduction
          </span>
        </>
      )}
      <a className="h3d-video-fallback" href={watchUrl} target="_blank" rel="noopener noreferrer" aria-label="Open introduction video on YouTube">
        <ExternalLink size={14} /> YouTube
      </a>
    </div>
  );
}
