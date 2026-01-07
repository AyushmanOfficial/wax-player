'use client';

import Sidebar from "@/components/custom/Sidebar";
import TitleAndTrack from "@/components/custom/TitleAndTrack";
import { useWaxPlayerStore } from "@/lib/store";
import { motion, AnimatePresence, spring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BiSolidVolumeFull, BiSolidVolumeLow, BiSolidVolumeMute } from "react-icons/bi";
import { FaPause, FaPlay, FaBackwardStep, FaForwardStep } from "react-icons/fa6";
import {
  RiAlbumFill,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiEqualizerFill,
  RiMoonFill,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
  RiUploadCloudLine,
} from "react-icons/ri";

export default function Home() {
  /* ───────────── store ───────────── */
  const {
    pickDirectory,
    tracks,
    nowPlaying,
    setNowPlaying,
    play,
    pause,
    next,
    isPlaying,
  } = useWaxPlayerStore()

  /* ──────────── waveform ──────────── */
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const peaksRef = useRef<number[]>([]);

  useEffect(() => {
    if (!nowPlaying) return;

    const generateWaveform = async () => {
      const res = await fetch(nowPlaying.url);
      const buffer = await res.arrayBuffer();

      const ctx =
        audioCtxRef.current ??
        (audioCtxRef.current = new AudioContext());

      const audioBuffer = await ctx.decodeAudioData(buffer);
      const data = audioBuffer.getChannelData(0);

      const samples = 1200; // resolution
      const block = Math.floor(data.length / samples);
      const peaks: number[] = [];

      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < block; j++) {
          sum += Math.abs(data[i * block + j]);
        }
        peaks.push(sum / block);
      }

      peaksRef.current = peaks;
      drawWaveform();
    };

    generateWaveform();
  }, [nowPlaying]);

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const peaks = peaksRef.current;
    const barWidth = width / peaks.length;

    peaks.forEach((p, i) => {
      const x = i * barWidth;
      const h = p * height * 1.4;
      const y = (height - h) / 2;

      ctx.fillStyle =
        i / peaks.length <= progress / 100
          ? "#ed6aff"
          : "rgba(255,255,255,0.25)";

      ctx.fillRect(x, y, barWidth * 0.8, h);
    });
  };


  /* ───────────── audio ref ───────────── */
  const audioRef = useRef<HTMLAudioElement | null>(null)

  /* ───────────── player state ───────────── */
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [duration, setDuration] = useState<number>(0)
  const [progress, setProgress] = useState<number>(0)
  const [volume, setVolume] = useState<number>(1)


  /* ─────────── waveform ─────────── */
  useEffect(() => {
    drawWaveform();
  }, [progress]);

  /* ───────────── restore directory ───────────── */
  useEffect(() => {
    useWaxPlayerStore.getState().restoreDirectory()
  }, [])

  /* ───────────── load track & MediaSession ───────────── */
  useEffect(() => {
    if (!audioRef.current || !nowPlaying) return

    audioRef.current.src = nowPlaying.url
    audioRef.current.load()

    // Sync with System Media Overlay (Windows/macOS/Mobile)
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: nowPlaying.title || "Unknown Track",
        artist: nowPlaying.artist || "Unknown Artist",
        album: "Wax Player",
        artwork: nowPlaying.pictureUrl ? [{ src: nowPlaying.pictureUrl, sizes: '512x512', type: 'image/png' }] : []
      });

      // System button handlers
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', () => pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
    }

    if (isPlaying) {
      audioRef.current.play().catch(() => {
        // Handle browsers blocking autoplay if necessary
        pause();
      });
    }
  }, [nowPlaying])

  /* ───────────── native event sync ───────────── */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // These listeners ensure that if the SYSTEM pauses the audio, 
    // our React state (and therefore the UI) updates immediately.
    const handleNativePlay = () => { if (!isPlaying) play(); };
    const handleNativePause = () => { if (isPlaying) pause(); };

    audio.addEventListener('play', handleNativePlay);
    audio.addEventListener('pause', handleNativePause);

    return () => {
      audio.removeEventListener('play', handleNativePlay);
      audio.removeEventListener('pause', handleNativePause);
    };
  }, [isPlaying, play, pause]);

  /* ───────────── play / pause sync ───────────── */
  useEffect(() => {
    if (!audioRef.current) return
    isPlaying ? audioRef.current.play() : audioRef.current.pause()
  }, [isPlaying])

  /* ───────────── handlers ───────────── */
  const handleTimeUpdate = () => {
    if (!audioRef.current) return

    const time = audioRef.current.currentTime
    setCurrentTime(time)
    setProgress((time / duration) * 100 || 0)
  };

  const onLoadedMetadata = () => {
    if (!audioRef.current) return
    setDuration(audioRef.current.duration)
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return

    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    const newTime = percent * duration

    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  };

  const volumeRef = useRef<HTMLDivElement>(null);

  const updateVolume = (clientX: number) => {
    if (!volumeRef.current || !audioRef.current) return;

    const rect = volumeRef.current.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    const newVolume = x / rect.width;

    setVolume(newVolume);
    audioRef.current.volume = newVolume;
  };

  const startVolumeDrag = (e: React.MouseEvent) => {
    updateVolume(e.clientX);
    const move = (e: MouseEvent) => updateVolume(e.clientX);
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  const formatTime = (time: number) => {
    const m = Math.floor(time / 60)
    const s = Math.floor(time % 60)
    return `${m}:${s.toString().padStart(2, "0")}`
  };

  const iconVariants = {
    initial: { scale: 0.5, opacity: 0, rotate: -25 },
    animate: { scale: 1, opacity: 1, rotate: 0 },
    exit: { scale: 0.5, opacity: 0, rotate: 25 },
    transition: {
      type: spring,
      stiffness: 600,
      damping: 30,
      mass: 0.8
    },
  };

  return (
    <div className="flex h-screen">
      <Sidebar />

      <main className="flex-1 bg-white/5 ml-1 m-2 p-2 rounded-2xl flex flex-col">
        {/* Top bar */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex gap-2">
            <button className="rounded-xl text-white/60 p-2 btn-sidebar neu-black">
              <RiArrowLeftLine size={22} />
            </button>
            <button className="rounded-xl text-white/60 p-2 btn-sidebar neu-black">
              <RiArrowRightLine size={22} />
            </button>
          </div>

          <div className="rounded-xl px-4 py-2 gap-3.5 btn-sidebar neu-black flex items-center">
            <RiSearchLine />
            <input
              className="placeholder:text-white/40 focus:outline-none text-white bg-transparent"
              placeholder="Search"
            />
          </div>

          <div className="flex gap-2">
            <button
              className="rounded-xl text-white/60 p-2 btn-sidebar neu-black"
              onClick={pickDirectory}
            >
              <RiUploadCloudLine size={22} />
            </button>
            <button className="rounded-xl text-white/60 p-2 btn-sidebar neu-black">
              <RiMoonFill size={22} />
            </button>
            <button className="rounded-xl text-white/60 p-2 btn-sidebar neu-black">
              <RiEqualizerFill size={22} />
            </button>
          </div>
        </div>

        {/* Library */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          {tracks.length === 0 ? (
            <div className="bg-radial from-purple-900 via-transparent to-transparent flex flex-col items-center justify-center text-center w-full h-full select-none">
              <h2 className="flex items-center text-2xl gap-2 font-semibold text-white/80">
                <RiAlbumFill size={26} /> Your library is empty
              </h2>
              <p className="mt-1 text-sm text-white/40 max-w-xs">
                Spin your first playlist by importing music and start shaping your Wax collection.
              </p>
              <button
                onClick={pickDirectory}
                className="mt-6 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 text-black/80 font-medium neu-white active:scale-[0.98] transition-transform"
              >
                Choose Folder
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {tracks.map(track => {
                const isCurrentTrack = nowPlaying?.id === track.id;
                const isThisPlaying = isPlaying && isCurrentTrack;
                return (
                  <div
                    key={track.id}
                    onClick={() => {
                      if (isCurrentTrack) {
                        isPlaying ? pause() : play();
                      } else {
                        setNowPlaying(track);
                        play();
                      }
                    }}
                    className="neu-black-card-carved group relative bg-black/20 border border-white/5 p-4 rounded-2xl transition-all duration-300"
                  >
                    <div className="relative aspect-square mb-4 overflow-hidden rounded-xl bg-clip-border group cursor-pointer shadow-lg bg-zinc-900">
                      {track.pictureUrl ? (
                        <img src={track.pictureUrl} alt={track.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-zinc-950 via-stone-950 to-purple-950/30 text-white/10">
                          <RiAlbumFill size={80} className="fill-purple-300/50" />
                        </div>
                      )}

                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-linear-to-br from-violet-900 to-[#58275E] rounded-xl opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        <button className="neu-black mb-3 p-4 rounded-full bg-black/10 border border-black/10 transition-transform duration-500 ease-out translate-y-4 group-hover:translate-y-0">
                          {isThisPlaying ? (
                            <RiPauseFill size={32} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                          ) : (
                            <RiPlayFill size={32} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                          )}
                        </button>
                        <span className="text-[11px] font-medium uppercase tracking-[0.5em] text-white transition-transform duration-500 delay-75 ease-out translate-y-4 group-hover:translate-y-0">
                          {isThisPlaying ? "Pause" : "Play"} Track
                        </span>
                        <div className="absolute bottom-6 w-12 h-px bg-white/30 transition-transform duration-700 delay-150 scale-x-0 group-hover:scale-x-100" />
                      </div>
                    </div>
                    <TitleAndTrack track={track} />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Now Playing Footer */}
        {nowPlaying && (
          <div className="mt-4 p-3 neu-black-card-carved bg-black/20 rounded-2xl flex items-center justify-between backdrop-blur-2xl border border-white/5">
            <div className="flex gap-2 min-w-xs">
              <div className="w-14 h-14 rounded-xl overflow-hidden shadow-lg shrink-0">
                {nowPlaying.pictureUrl ? (
                  <img src={nowPlaying.pictureUrl} className="w-full h-full object-cover" alt="cover" />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <RiAlbumFill size={28} className="text-white" />
                  </div>
                )}
              </div>
              <div className="flex flex-col overflow-hidden justify-center w-2/3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold leading-none mb-1">Now Playing</p>
                <div className="marquee-container cursor-default">
                  <div className="relative overflow-hidden @container fade-mask">
                    <div className="relative h-5 overflow-hidden">
                      <p className="absolute left-0 min-w-max whitespace-nowrap scroll-to-end text-sm font-semibold text-white">
                        {nowPlaying.title}
                      </p>
                    </div>
                    <div className="relative h-4 overflow-hidden">
                      <p className="absolute left-0 min-w-max whitespace-nowrap scroll-to-end text-xs text-white/40">
                        {nowPlaying.artist || "Unknown Artist"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center flex-1 max-w-2xl gap-2">
              <audio
                ref={audioRef}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={onLoadedMetadata}
                onEnded={next}
                className="hidden"
              />

              <div className="flex gap-2 items-center justify-between">
                <FaBackwardStep size={16} className="text-white/80 hover:text-white hover:scale-110 transition-all duration-300" />
                <button
                  onClick={() => { isPlaying ? pause() : play() }}
                  className="neu-black bg-black/20 p-2.5 rounded-lg text-white/80 transition-all active:scale-95 hover:text-white hover:bg-black/30"
                >
                  <div className={`transition-all duration-200 transform ${isPlaying ? 'scale-110' : 'scale-100'}`}>
                    {isPlaying ? <FaPause size={12} /> : <FaPlay size={12} />}
                  </div>
                </button>
                <FaForwardStep size={16} className="text-white/80 hover:text-white hover:scale-110 transition-all duration-300" />
              </div>

              <div className="flex items-center w-full gap-3 px-12">
                <span className="text-[10px] font-medium text-white/30 tabular-nums w-8 text-right">{formatTime(currentTime)}</span>
                <div
                  className="flex-1 h-3 cursor-pointer"
                  onClick={handleSeek}
                >
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full"
                  />
                </div>
                <span className="text-[10px] font-medium text-white/30 tabular-nums w-8">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex justify-end items-center gap-4 px-4">
              <div className="flex justify-end items-center gap-4 px-4 select-none">
                <div className="flex items-center gap-3 group/volume">

                  <button
                    onClick={volume === 0 ? () => setVolume(1) : () => setVolume(0)}
                    className="relative flex items-center justify-center w-6 h-6 rounded-full transition-colors active:scale-95"
                  >
                    <AnimatePresence initial={false}>

                      {volume === 0 && (
                        <motion.div
                          key="mute"
                          {...iconVariants}
                          className="absolute"
                        >
                          <BiSolidVolumeMute size={18} className="text-fuchsia-300 transition-colors" />
                        </motion.div>
                      )}

                      {volume > 0 && volume <= 0.5 && (
                        <motion.div
                          key="low"
                          {...iconVariants}
                          className="absolute"
                        >
                          <BiSolidVolumeLow size={18} className="text-indigo-300 transition-colors" />
                        </motion.div>
                      )}

                      {volume > 0.5 && (
                        <motion.div
                          key="full"
                          {...iconVariants}
                          className="absolute"
                        >
                          <BiSolidVolumeFull size={18} className="text-indigo-300 transition-colors" />
                        </motion.div>
                      )}

                    </AnimatePresence>
                  </button>

                  <div
                    ref={volumeRef}
                    onMouseDown={startVolumeDrag}
                    className="relative w-24 h-8 flex items-center cursor-pointer group/slider"
                  >
                    {/* Background Groove */}
                    <div className="absolute inset-x-0 h-1.5 rounded-full bg-zinc-800 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] border-b border-white/5" />

                    {/* Active Fill with Gradient */}
                    <div className="absolute inset-x-0 h-1.5 overflow-hidden rounded-full">
                      <motion.div
                        className="h-full bg-linear-to-r from-violet-400 to-fuchsia-400"
                        animate={{ width: `${volume * 100}%` }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    </div>

                    {/* The Knob */}
                    <motion.div
                      className="absolute h-3 w-3 -ml-2 top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg z-10"
                      animate={{
                        left: `${volume * 100}%`,
                        boxShadow: `0 0 ${10 + (volume * 10)}px ${2 * volume}px rgba(167, 139, 250, 0.6)`
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 1.25 }}
                    >
                      <div className="absolute inset-0 m-auto w-1 h-1 rounded-full bg-violet-600" />
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
        }
      </main >
    </div >
  );
}
