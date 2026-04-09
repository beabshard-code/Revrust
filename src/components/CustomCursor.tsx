"use client";

import React, { useEffect, useState } from "react";

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsHidden(false);
      
      const target = e.target as HTMLElement;
      setIsPointer(
        window.getComputedStyle(target).cursor === "pointer" ||
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("button") !== null ||
        target.closest("a") !== null
      );
    };

    const onMouseLeave = () => setIsHidden(true);
    const onMouseEnter = () => setIsHidden(false);

    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  if (isHidden) return null;

  return (
    <>
      {/* Main cursor dot */}
      <div
        className="fixed top-0 left-0 w-2 h-2 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference transition-transform duration-100 ease-out"
        style={{
          transform: `translate3d(${position.x - 4}px, ${position.y - 4}px, 0) scale(${isPointer ? 2.5 : 1})`,
        }}
      />
      
      {/* Ghostly trail / outer ring */}
      <div
        className="fixed top-0 left-0 w-8 h-8 border border-revenant-cyan/30 rounded-full pointer-events-none z-[9998] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${position.x - 16}px, ${position.y - 16}px, 0) scale(${isPointer ? 1.5 : 1})`,
          boxShadow: isPointer ? '0 0 15px rgba(6,182,212,0.4)' : 'none',
          backgroundColor: isPointer ? 'rgba(6,182,212,0.05)' : 'transparent',
        }}
      />

      {/* Ghostly blur effect */}
      <div
        className="fixed top-0 left-0 w-12 h-12 bg-revenant-cyan/5 blur-xl rounded-full pointer-events-none z-[9997] transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${position.x - 24}px, ${position.y - 24}px, 0) scale(${isPointer ? 2 : 1})`,
        }}
      />
    </>
  );
}
