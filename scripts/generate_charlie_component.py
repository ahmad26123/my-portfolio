#!/usr/bin/env python3
"""Generate CharlieMascot.tsx from the unchanged local HTML prototype.

The original PNG layers and pointer-tracking implementation are the source of
truth. This script performs no image transformation and writes only to a
temporary TypeScript file until separate validation has passed.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import re
import struct
import tempfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_HTML = ROOT / "task1" / "charlie_mouse_follow_v2.html"
OUTPUT = ROOT / "src" / "components" / "CharlieMascot.generated.tsx"
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"


def extract_layers(html: str) -> list[str]:
    stage_match = re.search(
        r'<div class="stage"[^>]*>(.*?)</div>\s*</main>', html, re.DOTALL
    )
    if not stage_match:
        raise RuntimeError("Could not locate the original Charlie stage markup")
    stage = stage_match.group(1)
    images = re.findall(r'<img[^>]+src="(data:image/png;base64,[^"]+)"', stage)
    if len(images) != 2:
        raise RuntimeError(f"Expected exactly 2 Charlie PNG layers, found {len(images)}")
    if not re.search(
        r'<div class="layer">\s*<img[^>]+src="data:image/png;base64,[^"]+"\s*>\s*</div>',
        stage,
        re.DOTALL,
    ):
        raise RuntimeError("Original body-layer mapping was not found")
    if not re.search(
        r'<div class="layer head"[^>]*>\s*<img[^>]+src="data:image/png;base64,[^"]+"',
        stage,
        re.DOTALL,
    ):
        raise RuntimeError("Original head-layer mapping was not found")
    return images


def validate_png(data_uri: str, label: str) -> tuple[int, int]:
    prefix = "data:image/png;base64,"
    if not data_uri.startswith(prefix):
        raise RuntimeError(f"{label}: invalid PNG data URI")
    try:
        raw = base64.b64decode(data_uri[len(prefix) :], validate=True)
    except (binascii.Error, ValueError) as exc:
        raise RuntimeError(f"{label}: invalid Base64: {exc}") from exc
    if not raw.startswith(PNG_SIGNATURE):
        raise RuntimeError(f"{label}: invalid PNG signature")

    offset = len(PNG_SIGNATURE)
    width = height = 0
    idat = bytearray()
    saw_iend = False
    while offset < len(raw):
        if offset + 12 > len(raw):
            raise RuntimeError(f"{label}: truncated PNG chunk")
        length = struct.unpack(">I", raw[offset : offset + 4])[0]
        chunk_type = raw[offset + 4 : offset + 8]
        chunk_data = raw[offset + 8 : offset + 8 + length]
        expected_crc = struct.unpack(">I", raw[offset + 8 + length : offset + 12 + length])[0]
        actual_crc = zlib.crc32(chunk_type + chunk_data) & 0xFFFFFFFF
        if actual_crc != expected_crc:
            raise RuntimeError(f"{label}: CRC mismatch in {chunk_type!r}")
        offset += 12 + length
        if chunk_type == b"IHDR":
            width, height, depth, color_type, compression, filtering, interlace = struct.unpack(
                ">IIBBBBB", chunk_data
            )
            if depth != 8 or color_type not in (0, 2, 4, 6) or compression != 0 or filtering != 0 or interlace != 0:
                raise RuntimeError(
                    f"{label}: unsupported PNG format (depth={depth}, color={color_type}, interlace={interlace})"
                )
        elif chunk_type == b"IDAT":
            idat.extend(chunk_data)
        elif chunk_type == b"IEND":
            saw_iend = True
            break

    if width == 0 or height == 0 or not saw_iend:
        raise RuntimeError(f"{label}: incomplete PNG structure")
    if not idat:
        raise RuntimeError(f"{label}: PNG has no image data")

    channels = {0: 1, 2: 3, 4: 2, 6: 4}[color_type]
    row_bytes = width * channels
    expected_size = height * (row_bytes + 1)
    try:
        decoded = zlib.decompress(bytes(idat))
    except zlib.error as exc:
        raise RuntimeError(f"{label}: PNG pixel data cannot be decompressed: {exc}") from exc
    if len(decoded) != expected_size:
        raise RuntimeError(
            f"{label}: decoded pixel size mismatch ({len(decoded)} != {expected_size})"
        )

    # Fully unfilter every scanline to prove that the image data is decodable.
    previous = bytearray(row_bytes)
    position = 0
    for _ in range(height):
        filter_type = decoded[position]
        position += 1
        row = bytearray(decoded[position : position + row_bytes])
        position += row_bytes
        bpp = channels
        for index in range(row_bytes):
            left = row[index - bpp] if index >= bpp else 0
            up = previous[index]
            upper_left = previous[index - bpp] if index >= bpp else 0
            if filter_type == 1:
                row[index] = (row[index] + left) & 0xFF
            elif filter_type == 2:
                row[index] = (row[index] + up) & 0xFF
            elif filter_type == 3:
                row[index] = (row[index] + ((left + up) // 2)) & 0xFF
            elif filter_type == 4:
                predictor = left + up - upper_left
                distance_left = abs(predictor - left)
                distance_up = abs(predictor - up)
                distance_upper_left = abs(predictor - upper_left)
                paeth = left if distance_left <= distance_up and distance_left <= distance_upper_left else (
                    up if distance_up <= distance_upper_left else upper_left
                )
                row[index] = (row[index] + paeth) & 0xFF
            elif filter_type != 0:
                raise RuntimeError(f"{label}: unsupported PNG row filter {filter_type}")
        previous = row
    return width, height


TEMPLATE = r'''import { useEffect, useRef } from 'react';

const CHARLIE_BASE_IMAGE = "__CHARLIE_BASE_IMAGE__";
const CHARLIE_HEAD_IMAGE = "__CHARLIE_HEAD_IMAGE__";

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
'''


def main() -> None:
    original_bytes = SOURCE_HTML.read_bytes()
    original_hash = hashlib.sha256(original_bytes).hexdigest()
    html = original_bytes.decode("utf-8")
    layers = extract_layers(html)

    dimensions = []
    for index, layer in enumerate(layers):
        dimensions.append(validate_png(layer, f"layer {index}"))

    generated = TEMPLATE.replace("__CHARLIE_BASE_IMAGE__", layers[0]).replace(
        "__CHARLIE_HEAD_IMAGE__", layers[1]
    )
    OUTPUT.write_text(generated, encoding="utf-8", newline="\n")

    written = OUTPUT.read_text(encoding="utf-8")
    embedded = re.findall(r'const CHARLIE_(?:BASE|HEAD)_IMAGE = "([^"]+)";', written)
    if embedded != layers:
        raise RuntimeError("Embedded image data does not exactly match the original HTML layers")
    for index, image in enumerate(embedded):
        validate_png(image, f"embedded layer {index}")

    if hashlib.sha256(SOURCE_HTML.read_bytes()).hexdigest() != original_hash:
        raise RuntimeError("The original HTML prototype changed during generation")

    print(f"source={SOURCE_HTML.relative_to(ROOT)}")
    print(f"source_sha256={original_hash}")
    print(f"output={OUTPUT.relative_to(ROOT)}")
    print(f"output_bytes={OUTPUT.stat().st_size}")
    print(f"layers={len(layers)} dimensions={dimensions}")
    print("embedded_exact_match=true")
    print("png_decode=true")


if __name__ == "__main__":
    main()
