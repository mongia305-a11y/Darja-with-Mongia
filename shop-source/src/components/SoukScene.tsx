import { useEffect, useRef, useState } from "react";
import scene from "../souk-scene.svg?raw";

// The medina souk under the page title. It rests while it is off screen.
export function SoukScene() {
  const box = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [away, setAway] = useState(false);
  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window)) return;
    const watcher = new IntersectionObserver(([entry]) =>
      setAway(!entry.isIntersecting),
    );
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);
  return (
    <div
      ref={box}
      className={"souk-scene" + (still || away ? " is-still" : "")}
    >
      <div
        className="souk-stage"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: scene }}
      />
      <button
        type="button"
        className="souk-pause"
        aria-pressed={still}
        aria-label="Pause the moving picture"
        onClick={() => setStill(!still)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={still ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} />
        </svg>
      </button>
    </div>
  );
}
