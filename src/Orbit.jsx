import React, { useRef, useEffect } from "react";
// Project a rippling torus onto the card, with depth-dependent point sizes.
export default function Orbit() {
  const ref = useRef();
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    if (!ctx) return;
    const { sin, cos } = Math;
    let frame,
      last = -100;
    function draw(t) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        frame = requestAnimationFrame(draw);
      if (t - last < 42) return;
      last = t;
      ctx.clearRect(0, 0, 600, 360);
      ctx.save();
      ctx.translate(310, 174);
      ctx.rotate(-0.42);
      for (let i = 0; i < 160; i++) {
        let a = (i * Math.PI) / 80,
          w = sin(3 * a + t * 0.001),
          v = cos(a);
        ctx.fillStyle =
          "hsl(" + (177 + 42 * (1 + v)) + ",100%," + (65 + 12 * w) + "%)";
        for (let j = 0; j < 56; j++) {
          let b = (j * Math.PI) / 28 + t * 0.0004,
            r = 135 + cos(b) * (49 + w * 16),
            z = sin(b) * 55 + 35 * w,
            y = r * sin(a),
            d = 1 + (y * 0.65 - z * 0.7) / 650;
          ctx.globalAlpha = Math.max(0.13, d - 0.51);
          ctx.fillRect(r * v * d, (y * 0.62 + z * 0.78) * d, 2.6 * d, 2.6 * d);
        }
      }
      ctx.restore();
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas aria-hidden ref={ref} width="600" height="360" />;
}
