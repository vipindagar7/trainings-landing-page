"use client";

// Magic UI "Confetti", converted to JavaScript and cut down to one burst on mount.
import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";

export function Confetti({ options, ...props }) {
  const canvasRef = useRef(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    const fire = confetti.create(canvasRef.current, {
      resize: true,
      useWorker: true,
      disableForReducedMotion: true,
    });
    fire(optionsRef.current);
    return () => fire.reset();
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" {...props} />;
}
