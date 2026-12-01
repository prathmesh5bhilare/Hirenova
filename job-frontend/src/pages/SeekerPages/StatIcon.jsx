import React from "react";

const shapes = {
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12q9 5 18 0"/></>,
  send: <><path d="m21 3-7 18-4-8-8-4 19-6ZM10 13 21 3"/></>,
  bookmark: <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>,
  "currency-rupee": <path d="M6 5h13M6 9h13M9 5c7 0 7 9-1 9H6l9 7"/>,
  "graph-up-arrow": <path d="M3 4v16h18M6 15l5-5 3 3 6-7m-5 0h5v5"/>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/></>
};

export default function StatIcon({name}) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="22" height="22"
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
