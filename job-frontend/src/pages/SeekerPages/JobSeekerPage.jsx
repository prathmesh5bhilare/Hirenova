import { useEffect, useState } from "react";
import jwtDecode from "jwt-decode";
import JobList from "../../JobSeeker/JobList";
import "../../JobSeeker/HireNovaSeeker.css";

/* ── Slideshow images ──────────────────────────────────── */
const HERO_IMAGES = [
  {
    url: "/hiring-scenes/resume-review.jpg",
    alt: "Resumes and a highlighter laid out for screening",
  },
  {
    url: "/hiring-scenes/shortlisting.jpg",
    alt: "Laptop displaying a candidate shortlisting board",
  },
  {
    url: "/hiring-scenes/interview-planning.jpg",
    alt: "Desk calendar with interview time slots marked",
  },
];

export default function JobSeekerPage() {
  const { userName } = jwtDecode(localStorage.getItem("token"));
  const firstName = userName?.trim().split(/\s+/)[0] || "there";

  /* slideshow state */
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    document.title = "Find jobs | HireNova";
  }, []);

  /* auto-rotate every 3.5 s with a fade transition */
  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % HERO_IMAGES.length);
        setFade(true);
      }, 400); // fade-out duration
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const goTo = (idx) => {
    setFade(false);
    setTimeout(() => {
      setCurrent(idx);
      setFade(true);
    }, 300);
  };

  return (
    <div className="hn-seeker-root">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="hn-seeker-hero">
        <div className="hn-seeker-hero-text">
          <p className="hn-welcome">
            Welcome, <strong>{firstName}</strong>
          </p>
          <h1 className="hn-headline">
            Find your<br />
            <em>next</em> role.
          </h1>
          <p className="hn-hero-message">
            Find a role that fits your skills and your goals.
          </p>
          <p className="hn-hero-support">
            Explore employers, compare openings, and track every application in one place.
          </p>
        </div>

        {/* circular hero slideshow */}
        <div className="hn-seeker-hero-img">
          <div className="hn-hero-circle-bg">
            <img
              src={HERO_IMAGES[current].url}
              alt={HERO_IMAGES[current].alt}
              className={fade ? "hn-slide-in" : "hn-slide-out"}
            />
          </div>

          {/* dot indicators */}
          <div className="hn-slide-dots">
            {HERO_IMAGES.map((_, i) => (
              <button
                key={i}
                className={`hn-dot ${i === current ? "hn-dot-active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* JobList handles search bar, filters and cards */}
      <JobList />
    </div>
  );
}
