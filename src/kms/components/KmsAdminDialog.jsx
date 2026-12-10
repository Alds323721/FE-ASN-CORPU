import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function KmsAdminDialog({
  open,
  onClose,
  title,
  description = '',
  size = 'sm',
  closedby = 'any',
  closeButtonLabel = 'Tutup dialog',
  children,
  footer = null,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (dialog.open || dialog.hasAttribute('open')) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open || closedby !== 'any') return undefined;
    if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
      return undefined;
    }

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        if (typeof dialog.close === 'function') dialog.close();
        else onClose();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [open, closedby, onClose]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close('cancel');
    } else {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby }}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={handleClose}
      className={`kms-dialog ${size === 'sm' ? 'kms-dialog-sm' : ''}`}
    >
      <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F8FAFC] flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 id={titleId} className="text-base sm:text-lg font-extrabold text-[#1D315F] leading-snug">
            {title}
          </h1>
          {description && (
            <p id={descId} className="text-xs text-[#4B5563] leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={requestClose}
          aria-label={closeButtonLabel}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1D315F] hover:border-[#1D315F] hover:bg-[#F4F7FB] transition-colors shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 bg-white overflow-y-auto flex-1">
        {children}
      </div>

      {footer && (
        <div className="px-5 py-3.5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex flex-wrap items-center justify-end gap-2.5">
          {footer}
        </div>
      )}
    </dialog>
  );
}
