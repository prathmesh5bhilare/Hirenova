import { useEffect, useState } from "react";

const stories = [
  {photo:"team", alt:"Colleagues gathered around a table", role:"Job seeker", title:"Know the package before you apply.", quote:"Seeing the location and annual package together helps me decide which openings fit."},
  {photo:"meeting", alt:"Team members working together at a shared desk", role:"Recruiter", title:"Keep candidates and résumés together.", quote:"I can review applications for a single role and shortlist candidates in the same workspace."},
  {photo:"studio", alt:"A bright shared office with desks and seating", role:"Applicant", title:"Follow your application.", quote:"I can check my application status without having to keep a separate spreadsheet."}
];

export default function WorkplaceStories() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % stories.length), 6500);
    return () => window.clearInterval(timer);
  }, [playing]);
  function move(direction) {
    setPlaying(false);
    setIndex(i => (i + direction + stories.length) % stories.length);
  }
  const story = stories[index];
  return <aside className="hn-story" aria-label="Workplace stories" aria-roledescription="carousel">
    <img src={"/workplace/" + story.photo + ".jpg"} alt={story.alt} width="1000" height="590" />
    <div className="hn-story-copy" aria-live={playing ? "off" : "polite"}>
      <small>{story.role} · Illustrative feedback</small><h2>{story.title}</h2><blockquote>“{story.quote}”</blockquote>
    </div>
    <div className="hn-story-controls">
      <span>{index + 1} / {stories.length}</span>
      <button type="button" onClick={() => move(-1)} aria-label="Previous story">←</button>
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
      <button type="button" onClick={() => move(1)} aria-label="Next story">→</button>
    </div>
  </aside>;
}