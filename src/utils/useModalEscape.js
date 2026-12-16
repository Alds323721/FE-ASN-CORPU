import { useEffect, useRef } from 'react';

const escapeStack = [];
let windowListenerAttached = false;

const handleWindowKeyDown = (event) => {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
    return;
  }

  if (typeof document !== 'undefined' && document.querySelector('.swal2-container')) {
    return;
  }

  const topmostEntry = escapeStack[escapeStack.length - 1];
  if (!topmostEntry) {
    return;
  }

  if (!topmostEntry.disabled) {
    event.preventDefault();
    topmostEntry.onCloseRef.current?.();
  }
};

const syncWindowListener = () => {
  if (typeof window === 'undefined') return;

  if (escapeStack.length > 0 && !windowListenerAttached) {
    window.addEventListener('keydown', handleWindowKeyDown);
    windowListenerAttached = true;
  } else if (escapeStack.length === 0 && windowListenerAttached) {
    window.removeEventListener('keydown', handleWindowKeyDown);
    windowListenerAttached = false;
  }
};

export function useModalEscape(isOpen, onClose, options = {}) {
  const { disabled = false } = options;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const entryRef = useRef({
    onCloseRef,
    disabled,
  });

  useEffect(() => {
    entryRef.current.disabled = disabled;
  }, [disabled]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const entry = entryRef.current;
    escapeStack.push(entry);
    syncWindowListener();

    return () => {
      const idx = escapeStack.lastIndexOf(entry);
      if (idx !== -1) {
        escapeStack.splice(idx, 1);
      }
      syncWindowListener();
    };
  }, [isOpen]);
}

export default useModalEscape;
