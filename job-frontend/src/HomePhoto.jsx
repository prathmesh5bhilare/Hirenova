import { useEffect, useState } from "react";

const photos = [
  ["/workplace/team.jpg", "Colleagues gathered around a table"],
  ["/hiring-scenes/resume-review.jpg", "Résumés laid out for review"],
  ["/workplace/meeting.jpg", "Colleagues working together at a shared desk"],
  ["/hiring-scenes/shortlisting.jpg", "A candidate shortlist on a laptop"],
  ["/hiring-scenes/interview-planning.jpg", "An interview planning calendar"]
];

export default function HomePhoto() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function schedule() {
      window.clearInterval(timer);
      if (!document.hidden && !preference.matches) {
        timer = window.setInterval(() => setIndex(current => (current + 1) % photos.length), 5000);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, []);
  return <img src={photos[index][0]} alt={photos[index][1]} />;
}
