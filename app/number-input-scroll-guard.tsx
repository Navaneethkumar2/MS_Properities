"use client";

import { useEffect } from "react";

export default function NumberInputScrollGuard() {
  useEffect(() => {
    const stopNumberInputWheel = (event: WheelEvent) => {
      if (
        event.target instanceof HTMLInputElement &&
        event.target.type === "number" &&
        document.activeElement === event.target
      ) {
        event.preventDefault();
      }
    };

    document.addEventListener("wheel", stopNumberInputWheel, {
      capture: true,
      passive: false,
    });
    return () =>
      document.removeEventListener("wheel", stopNumberInputWheel, true);
  }, []);

  return null;
}
