/**
 * Graphics rendering, HiDPI backing-store sizing, proportion preservation,
 * and asset-appropriate interpolation utilities for the 2D Studio stage.
 */

const PIXEL_ART_PATTERN = /\b(pixel[-_\s]?art|8[-_\s]?bit|16[-_\s]?bit|pixelated|low[-_\s]?res[-_\s]?sprite)\b/i;

/**
 * Detect whether an asset metadata object or image URL represents intentional pixel art.
 */
export function isPixelArtAsset(assetOrUrl) {
  if (!assetOrUrl) return false;
  if (typeof assetOrUrl === 'object') {
    if (assetOrUrl.pixelArt === true || assetOrUrl.renderMode === 'pixelated') return true;
    const hay = `${assetOrUrl.name || ''} ${assetOrUrl.category || ''} ${assetOrUrl.style || ''} ${(assetOrUrl.tags || []).join(' ')} ${assetOrUrl.url || assetOrUrl.avatar || ''}`;
    return PIXEL_ART_PATTERN.test(hay);
  }
  if (typeof assetOrUrl === 'string') {
    if (assetOrUrl.startsWith('data:')) return false;
    return PIXEL_ART_PATTERN.test(assetOrUrl);
  }
  return false;
}

/**
 * Return the CSS image-rendering hint appropriate for smooth vector/photo art vs pixel art.
 */
export function getImageRenderingCss(assetOrUrl) {
  return isPixelArtAsset(assetOrUrl) ? 'pixelated' : 'auto';
}

/**
 * Compute exact un-zoomed stage dimensions (width, height) that fit inside `(availWidth, availHeight)`
 * while strictly preserving the requested target aspect ratio (`16:9`, `9:16`, or `1:1`).
 */
export function fitStageBaseBox(availWidth, availHeight, aspectRatio = '16:9') {
  let targetRatio = 16 / 9;
  if (aspectRatio === '9:16') {
    targetRatio = 9 / 16;
  } else if (aspectRatio === '1:1') {
    targetRatio = 1;
  }

  const safeW = Math.max(120, Math.floor(Number(availWidth) || 880));
  const safeH = Math.max(90, Math.floor(Number(availHeight) || Math.round(880 / targetRatio)));

  // Scale cleanly to 100% of the limiting stage viewport axis without exceeding either edge
  let width = Math.floor(Math.min(safeW, safeH * targetRatio));
  let height = Math.floor(width / targetRatio);
  if (height > safeH) {
    height = safeH;
    width = Math.floor(height * targetRatio);
  }

  return {
    width: Math.max(120, width),
    height: Math.max(90, height),
    targetRatio
  };
}

/**
 * Compute HiDPI + zoom-aware WebGL backing-store dimensions clamped proportionally
 * within safe GPU limits so pixels stay 1:1 square and never overflow VRAM/renderbuffers.
 */
export function computeHiDpiBackingSize(cssWidth, cssHeight, dpr = 1, renderScale = 1, maxDimension = 4096) {
  const safeCssW = Math.max(1, Number(cssWidth) || 1);
  const safeCssH = Math.max(1, Number(cssHeight) || 1);
  const safeDpr = Math.max(1, Math.min(3, Number(dpr) || 1));
  const safeZoom = Math.max(0.5, Math.min(4, Number(renderScale) || 1));

  // Never allocate fewer internal pixels than 1x DPR CSS layout even when zoomed out (< 100%)
  const multiplier = safeDpr * Math.max(1, safeZoom);
  const rawW = safeCssW * multiplier;
  const rawH = safeCssH * multiplier;
  const peak = Math.max(rawW, rawH);
  const capRatio = peak > maxDimension ? maxDimension / peak : 1;

  return {
    width: Math.max(1, Math.round(rawW * capRatio)),
    height: Math.max(1, Math.round(rawH * capRatio)),
    effectiveScale: multiplier * capRatio
  };
}

/**
 * Compute proportional destination rectangle for drawing an image into a target canvas
 * using `cover` or `contain` without aspect-ratio stretching or distortion.
 */
export function computeProportionalDestRect(srcWidth, srcHeight, dstWidth, dstHeight, fitMode = 'cover') {
  const sW = Math.max(1, Number(srcWidth) || 1);
  const sH = Math.max(1, Number(srcHeight) || 1);
  const dW = Math.max(1, Number(dstWidth) || 1);
  const dH = Math.max(1, Number(dstHeight) || 1);

  if (fitMode === 'fill') {
    return { dx: 0, dy: 0, dw: dW, dh: dH };
  }

  const scale = fitMode === 'contain'
    ? Math.min(dW / sW, dH / sH)
    : Math.max(dW / sW, dH / sH);

  const drawW = sW * scale;
  const drawH = sH * scale;
  return {
    dx: (dW - drawW) / 2,
    dy: (dH - drawH) / 2,
    dw: drawW,
    dh: drawH
  };
}
