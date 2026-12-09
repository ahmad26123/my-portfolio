import { useEffect, useRef } from 'react';

const CHARLIE_BASE_IMAGE = `${import.meta.env.BASE_URL}charlie/base.png`;
const CHARLIE_HEAD_IMAGE = `${import.meta.env.BASE_URL}charlie/head.png`;

const IMG_W = 1006;
const IMG_H = 992;
const PIVOT = { x: 235, y: 330 };
const HEAD_CENTER = { x: 225, y: 175 };
const MAX_ROT = 5.5;
const MAX_SHIFT_X = 3;
const MAX_SHIFT_Y = 6;

type PointerPosition = { x: number; y: number };

export default function CharlieMascot() {
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<HTMLSpanElement>(null);
  const rightPupilRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const head = headRef.current;
    const leftPupil = leftPupilRef.current;
    const rightPupil = rightPupilRef.current;
    if (!stage || !head || !leftPupil || !rightPupil) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const eyes = [
      { el: leftPupil, cx: 224.5, cy: 162.5, rx: 15, ry: 15, x: 0, y: 0 },
      { el: rightPupil, cx: 295.5, cy: 160, rx: 11, ry: 12, x: 0, y: 0 },
    ];

    let rect = stage.getBoundingClientRect();
    let pointer: PointerPosition | null = null;
    let hx = 0;
    let hy = 0;
    let hr = 0;
    let running = false;
    let last = 0;
    let frameId = 0;

    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));
    const updateRect = () => {
      rect = stage.getBoundingClientRect();
    };

    const resizeObserver = new ResizeObserver(updateRect);
    resizeObserver.observe(stage);
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('resize', updateRect);

    const onPointerMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      start();
    };
    const onPointerDown = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      start();
    };
    const onPointerLeave = () => {
      pointer = null;
      start();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    const frame = (time: number) => {
      const dt = Math.min(64, time - (last || time));
      last = time;
      const still = reduceMotion.matches;
      const eyeEase = still ? 1 : 1 - Math.pow(1 - 0.22, dt / 16.67);
      const headEase = still ? 1 : 1 - Math.pow(1 - 0.12, dt / 16.67);
      const scale = rect.width / IMG_W;
      const reach = rect.width * 0.4;

      let targetHx = 0;
      let targetHy = 0;
      let targetHr = 0;
      if (pointer && !still) {
        const headX = rect.left + HEAD_CENTER.x * scale;
        const headY = rect.top + HEAD_CENTER.y * scale;
        targetHx = clamp((pointer.x - headX) / reach, -1, 1);
        targetHy = clamp((pointer.y - headY) / reach, -1, 1);
        targetHr = targetHx;
      }
      hx += (targetHx - hx) * headEase;
      hy += (targetHy - hy) * headEase;
      hr += (targetHr - hr) * headEase;
      head.style.setProperty('--hx', `${(hx * MAX_SHIFT_X * scale).toFixed(2)}px`);
      head.style.setProperty('--hy', `${(hy * MAX_SHIFT_Y * scale).toFixed(2)}px`);
      head.style.setProperty('--hr', `${(hr * MAX_ROT).toFixed(2)}deg`);

      const angle = hr * MAX_ROT * (Math.PI / 180);
      const cosR = Math.cos(angle);
      const sinR = Math.sin(angle);
      let settled =
        Math.abs(hx) + Math.abs(hy) + Math.abs(hr) > 0.002 && pointer ? false : true;
      for (const eye of eyes) {
        let targetDx = 0;
        let targetDy = 0;
        if (pointer) {
          const relativeX = eye.cx - PIVOT.x;
          const relativeY = eye.cy - PIVOT.y;
          const eyeX =
            (PIVOT.x + relativeX * cosR - relativeY * sinR + hx * MAX_SHIFT_X) * scale +
            rect.left;
          const eyeY =
            (PIVOT.y + relativeX * sinR + relativeY * cosR + hy * MAX_SHIFT_Y) * scale +
            rect.top;
          let dx = (pointer.x - eyeX) / reach;
          let dy = (pointer.y - eyeY) / reach;
          const length = Math.hypot(dx, dy);
          if (length > 1) {
            dx /= length;
            dy /= length;
          }
          targetDx = dx * cosR + dy * sinR;
          targetDy = dy * cosR - dx * sinR;
          const targetLength = Math.hypot(targetDx, targetDy);
          if (targetLength > 1) {
            targetDx /= targetLength;
            targetDy /= targetLength;
          }
        }
        eye.x += (targetDx - eye.x) * eyeEase;
        eye.y += (targetDy - eye.y) * eyeEase;
        eye.el.style.setProperty('--dx', `${(eye.x * eye.rx * scale).toFixed(2)}px`);
        eye.el.style.setProperty('--dy', `${(eye.y * eye.ry * scale).toFixed(2)}px`);
        if (Math.abs(targetDx - eye.x) + Math.abs(targetDy - eye.y) > 0.002) {
          settled = false;
        }
      }

      if (!pointer && settled) {
        running = false;
        last = 0;
        return;
      }
      if (document.hidden) {
        running = false;
        last = 0;
        return;
      }
      frameId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = 0;
      frameId = window.requestAnimationFrame(frame);
    };
    const onVisibilityChange = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    start();

    return () => {
      running = false;
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <>
      <style>{`
        .charlie-mascot-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 1006 / 992;
          margin-inline: auto;
          isolation: isolate;
          filter: drop-shadow(0 22px 30px #0009);
        }
        .charlie-mascot-layer {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .charlie-mascot-layer img {
          display: block;
          width: 100%;
          height: 100%;
          user-select: none;
          -webkit-user-drag: none;
        }
        .charlie-mascot-head {
          transform-origin: 23.4% 33.3%;
          transform: translate(var(--hx, 0px), var(--hy, 0px)) rotate(var(--hr, 0deg));
          will-change: transform;
        }
        .charlie-mascot-pupil {
          position: absolute;
          left: var(--x);
          top: var(--y);
          width: 1.4%;
          height: 1.8%;
          background: #07140d;
          border: 1px solid #142b19;
          border-radius: 40% 40% 36% 36%;
          box-shadow: 1px 1px 0 #315b36;
          transform: translate(-50%, -50%) translate(var(--dx, 0px), var(--dy, 0px));
          will-change: transform;
        }
        .charlie-mascot-pupil::after {
          content: '';
          position: absolute;
          width: 24%;
          height: 24%;
          top: 16%;
          left: 20%;
          border-radius: 50%;
          background: #d9f9b9;
        }
        .charlie-mascot-left-eye { --x: 22.32%; --y: 16.38%; }
        .charlie-mascot-right-eye { --x: 29.37%; --y: 16.13%; }
      `}</style>
      <div
        ref={stageRef}
        className="charlie-mascot-stage"
        role="img"
        aria-label="Charlie, an original pixel-art developer mascot that follows the pointer with its head and eyes"
      >
        <div className="charlie-mascot-layer">
          <img src={CHARLIE_BASE_IMAGE} alt="" draggable={false} />
        </div>
        <div ref={headRef} className="charlie-mascot-layer charlie-mascot-head">
          <img src={CHARLIE_HEAD_IMAGE} alt="" draggable={false} />
          <span ref={leftPupilRef} className="charlie-mascot-pupil charlie-mascot-left-eye" />
          <span ref={rightPupilRef} className="charlie-mascot-pupil charlie-mascot-right-eye" />
        </div>
      </div>
    </>
  );
}
