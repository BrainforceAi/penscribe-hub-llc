import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Pause, Play, Search } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Btn } from "@/components/site/Btn";
import { CATEGORIES, REGIONS } from "@/lib/catalog";

const HERO_IMAGE =
  "/media/94f46ad96cdab8c0ed9adda94e598ef2_generated_image.png";

// Looping offshore footage behind the hero: an offshore support vessel at sea at sunset (free stock video from Pexels).
// Phones get a smaller file (about 2.5 MB instead of 6.5 MB) so it starts fast on mobile data. To change the video,
// upload looping .mp4 files to the app's media library and paste their URLs here.
const HERO_VIDEO =
  "/media/eece40c2fa30d77e712938178eafe8ca_offshore-hero.mp4";
const HERO_VIDEO_PHONE =
  "/media/3b35f703dbc5d2f3f9050f76cb863676_offshore-hero-mobile.mp4";

export function Hero({ jobCount = 0 }) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [src, setSrc] = useState("");
  const [playing, setPlaying] = useState(false);
  // True when the browser would not start the video by itself (Data Saver, Low Power Mode, reduced motion).
  const [held, setHeld] = useState(false);

  const stats = [
    { value: jobCount, label: "Open vacancies" },
    { value: 26, label: "Offshore locations" },
    { value: CATEGORIES.length, label: "Job categories" },
    { value: REGIONS.length, label: "Regions covered" },
  ];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const countries = REGIONS.flatMap((region) => region.countries);

  // Pick the file after the page loads, so server and browser always render the same thing first.
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const saver = navigator.connection?.saveData === true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSrc(phone ? HERO_VIDEO_PHONE : HERO_VIDEO);
    if (saver || reduce) setHeld(true);
  }, []);

  // Phones only autoplay a video that is really muted and inline, and React does not always set that on first render.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || held) return;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    const attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(() => setHeld(true));
  }, [src, held]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      video
        .play()
        .then(() => setHeld(false))
        .catch(() => setHeld(true));
    } else {
      video.pause();
    }
  };

  const submit = (event) => {
    event.preventDefault();
    navigate({
      to: "/jobs",
      search: {
        q: query || undefined,
        cat: category || undefined,
        loc: location || undefined,
      },
    });
  };

  return (
    <section className="relative border-b border-border">
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={HERO_IMAGE}
          alt="Offshore drilling platform at golden hour"
          className="h-full w-full object-cover"
          focalPointX={0.58}
          focalPointY={0.45}
        />
        {src && (
          <video
            ref={videoRef}
            key={src}
            className="absolute inset-0 h-full w-full object-cover"
            src={src}
            poster={HERO_IMAGE}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            onPlaying={() => {
              setPlaying(true);
              setHeld(false);
            }}
            onPause={() => setPlaying(false)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2545]/95 via-[#0B2545]/70 to-[#0B2545]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/80 via-transparent to-[#0B2545]/40" />
      </div>

      {src && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/55"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      )}

      <div className="page relative flex min-h-[78vh] flex-col justify-end pb-14 pt-28">
        <div className="label flex flex-wrap items-center gap-3 text-sky-200">
          <span className="h-1.5 w-6 rounded-full bg-sky-300" />
          Offshore recruitment
          <span className="text-white/30">/</span>
          <span className="text-white/70">6 regions · 26 locations</span>
        </div>

        <h1 className="display mt-6 max-w-4xl text-[clamp(2.4rem,6.4vw,5rem)] text-white">
          Your next <span className="text-sky-300">offshore</span> career starts here
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
          Live vacancies with oil, gas and marine operators worldwide. Apply once with one short
          form, and our team submits your application for you.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Btn to="/jobs">Browse open jobs</Btn>
          <Btn to="/document-services" variant="ghost">
            Check my documents
          </Btn>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/20 pt-7 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="pr-4">
              <div className="text-[clamp(1.8rem,3.4vw,2.8rem)] font-bold leading-none text-white">
                {stat.value}
              </div>
              <div className="mt-2 text-xs font-medium text-white/70">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="page relative z-20 -mt-6 pb-0">
        <form
          onSubmit={submit}
          className="grid gap-px overflow-hidden rounded-xl border border-border bg-border shadow-xl md:grid-cols-[1.6fr_1fr_1fr_auto]"
        >
          <label className="flex items-center gap-3 bg-card px-4 py-4">
            <Search className="h-4 w-4 shrink-0 text-accent" />
            <span className="sr-only">Job title or keyword</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Job title or keyword, e.g. Driller"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="bg-card px-4 py-4">
            <span className="sr-only">Location</span>
            <select
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="w-full cursor-pointer appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="">All locations</option>
              {countries.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="bg-accent px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-foreground"
          >
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
