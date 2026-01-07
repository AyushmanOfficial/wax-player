interface Track {
  title: string;
  artist?: string;
}

interface TitleAndTrackProps {
  track: Track;
}

export default function TitleAndTrack({ track }: TitleAndTrackProps) {
  return (
    <div className="marquee-container w-full cursor-default">
      <div className="relative overflow-hidden @container fade-mask">
        <div className="relative h-5 overflow-hidden">
          <p className="absolute left-0 min-w-max whitespace-nowrap scroll-to-end text-sm font-semibold text-white">
            {track.title}
          </p>
        </div>
        <div className="relative h-4 overflow-hidden">
          <p className="absolute left-0 min-w-max whitespace-nowrap scroll-to-end text-xs text-white/40">
            {track.artist || "Unknown Artist"}
          </p>
        </div>
      </div>
    </div>
  );
}
