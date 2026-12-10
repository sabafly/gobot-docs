import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

function buildMediaId(id, animatedSrc, posterSrc) {
  if (id) {
    return id;
  }
  const source = String(animatedSrc || posterSrc || 'demo');
  let hash = 0;
  for (let i = 0; i < source.length; i += 1) {
    hash = (hash * 31 + source.charCodeAt(i)) | 0;
  }
  return `accessible-demo-media-${Math.abs(hash).toString(36)}`;
}

export default function AccessibleDemoMedia({
  id,
  posterSrc,
  animatedSrc,
  alt,
  durationLabel,
  caption,
  children,
  className,
}) {
  // Default to paused on initial load so moving content never starts automatically.
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setIsPlaying(false);
    }
    const handleChange = (event) => {
      if (event.matches) {
        setIsPlaying(false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const mediaId = buildMediaId(id, animatedSrc, posterSrc);

  const handleTogglePlay = () => {
    if (isHidden) {
      setIsHidden(false);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleToggleVisibility = () => {
    setIsHidden((prev) => {
      const nextHidden = !prev;
      if (nextHidden) {
        setIsPlaying(false);
      }
      return nextHidden;
    });
  };

  let statusLabel = '一時停止中';
  if (isHidden) {
    statusLabel = '非表示中';
  } else if (isPlaying) {
    statusLabel = '再生中';
  }

  const statusText = durationLabel
    ? `${statusLabel} ・ ${durationLabel}`
    : statusLabel;

  const hasDescription = Boolean(caption || children);

  return (
    <figure className={clsx('accessible-demo-media', styles.figure, className)}>
      <div className={styles.card}>
        <div id={mediaId} className={styles.mediaViewport}>
          {!isHidden ? (
            <img
              src={isPlaying ? animatedSrc : posterSrc}
              alt={alt}
              className={styles.mediaImage}
              loading="lazy"
            />
          ) : (
            <div className={styles.hiddenNotice}>
              デモ画像は非表示になっています。「デモを表示」を押すと静止画を表示できます。
            </div>
          )}
        </div>

        <div className={styles.controlBar}>
          <div className={styles.buttonGroup}>
            <button
              type="button"
              className={clsx(styles.button, styles.primaryButton)}
              aria-pressed={isPlaying}
              aria-controls={mediaId}
              onClick={handleTogglePlay}>
              <span aria-hidden="true" className={styles.buttonIcon}>
                {isPlaying ? '⏸' : '▶'}
              </span>
              {isPlaying ? '一時停止' : 'デモを再生'}
            </button>

            <button
              type="button"
              className={clsx(styles.button, styles.secondaryButton)}
              aria-expanded={!isHidden}
              aria-controls={mediaId}
              onClick={handleToggleVisibility}>
              {isHidden ? 'デモを表示' : 'デモを非表示'}
            </button>
          </div>

          <span className={styles.statusText} aria-live="polite">
            {statusText}
          </span>
        </div>
      </div>

      {hasDescription && (
        <figcaption className={styles.figcaption}>
          {caption && <p className={styles.captionText}>{caption}</p>}
          {children}
        </figcaption>
      )}
    </figure>
  );
}
