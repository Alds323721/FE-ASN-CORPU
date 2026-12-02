import React, { useEffect, useRef, useState } from 'react';

/**
 * Smooth count-up / count-transition display for GET-fetched metrics.
 * Uses requestAnimationFrame and automatically respects prefers-reduced-motion.
 */
const AnimatedNumber = ({
  value = 0,
  decimals = null,
  duration = 500,
  prefix = '',
  suffix = '',
  useLocale = false,
  className = '',
}) => {
  const numericTarget = Number(value);
  const isValidNumber = value !== null && value !== undefined && value !== '' && Number.isFinite(numericTarget);

  const inferredDecimals = (() => {
    if (decimals !== null && decimals !== undefined) return Math.max(0, Number(decimals) || 0);
    if (!isValidNumber) return 0;
    const str = String(value);
    const dotIndex = str.indexOf('.');
    return dotIndex >= 0 ? Math.min(2, str.length - dotIndex - 1) : 0;
  })();

  const [displayValue, setDisplayValue] = useState(0);
  const currentValRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isValidNumber) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      currentValRef.current = numericTarget;
      setDisplayValue(numericTarget);
      return undefined;
    }

    const startValue = currentValRef.current;
    if (startValue === numericTarget) {
      setDisplayValue(numericTarget);
      return undefined;
    }

    const startTime = performance.now();

    const step = () => {
      const elapsed = Math.max(0, performance.now() - startTime);
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = startValue + (numericTarget - startValue) * eased;

      currentValRef.current = nextVal;
      setDisplayValue(nextVal);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        currentValRef.current = numericTarget;
        setDisplayValue(numericTarget);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isValidNumber, numericTarget, duration]);

  if (!isValidNumber) {
    return (
      <span className={`tabular-nums ${className}`}>
        {prefix}{value ?? '-'}{suffix}
      </span>
    );
  }

  const factor = Math.pow(10, inferredDecimals);
  const rounded = Math.round(displayValue * factor) / factor;

  const formatted = useLocale
    ? rounded.toLocaleString(undefined, {
        minimumFractionDigits: inferredDecimals,
        maximumFractionDigits: inferredDecimals,
      })
    : inferredDecimals > 0
      ? rounded.toFixed(inferredDecimals)
      : String(Math.round(rounded));

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
};

export default AnimatedNumber;
