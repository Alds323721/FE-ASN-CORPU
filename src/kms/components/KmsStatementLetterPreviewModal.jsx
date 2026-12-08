import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, Download, ExternalLink, FileCheck2, Loader2, X } from 'lucide-react';
import kmsApi from '../services/kmsApi';

export const formatStatementFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

export default function KmsStatementLetterPreviewModal({
  open,
  onClose,
  attachment = null,
  localFileUrl = '',
  localFileName = '',
  localFileSize = 0,
  knowledgeTitle = '',
  contributorName = '',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);

  const previewUrl = attachment?.attachment_id
    ? kmsApi.getAttachmentPreviewUrl(attachment.attachment_id)
    : localFileUrl;
  const displayName = attachment?.original_name || localFileName || 'Surat_Pernyataan.pdf';
  const displaySize = attachment?.file_size_bytes || localFileSize || 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setIframeLoaded(false);
      setDownloadError('');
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

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return undefined;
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
  }, [open, onClose]);

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const handleCloseButton = () => {
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close('close');
    } else {
      onClose();
    }
  };

  const handleDownload = async () => {
    if (!attachment?.attachment_id) return;
    setDownloading(true);
    setDownloadError('');
    try {
      await kmsApi.downloadAttachment(attachment.attachment_id, displayName);
    } catch (err) {
      setDownloadError(err?.response?.data?.message || 'Gagal mengunduh berkas Surat Pernyataan.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: 'any' }}
      aria-labelledby={titleId}
      onClose={handleDialogClose}
      className="kms-dialog"
    >
      <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F4F7FB] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#006A63] shrink-0" aria-hidden="true" />
            <h1 id={titleId} className="text-base sm:text-lg font-bold text-[#1D315F] truncate">
              Pratinjau Surat Pernyataan
            </h1>
          </div>
          <p className="text-xs text-[#4B5563] truncate">
            {displayName}
            {displaySize > 0 ? ` (${formatStatementFileSize(displaySize)})` : ''}
            {attachment?.revision_number ? ` | v${attachment.revision_number}` : ''}
            {knowledgeTitle ? ` | ${knowledgeTitle}` : ''}
            {contributorName ? ` | ${contributorName}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1D315F] hover:border-[#1D315F]"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Buka Tab Baru</span>
            </a>
          )}

          {attachment?.attachment_id && (
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-[#006A63] text-white text-xs font-semibold hover:bg-[#00554F] disabled:opacity-60"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{downloading ? 'Mengunduh...' : 'Unduh PDF'}</span>
            </button>
          )}

          <button
            type="button"
            autoFocus
            onClick={handleCloseButton}
            aria-label="Tutup pratinjau surat pernyataan"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1D315F] hover:border-[#1D315F]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {downloadError && (
        <div role="alert" className="mx-5 mt-4 rounded-lg border border-red-200 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{downloadError}</span>
        </div>
      )}

      <div className="p-4 sm:p-5 bg-white flex-1 overflow-y-auto">
        {!previewUrl ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F4F7FB] p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#1D315F]">Berkas Surat Pernyataan tidak tersedia</p>
            <p className="text-xs text-[#4B5563]">
              Pengajuan ini belum memiliki berkas Surat Pernyataan PDF yang dapat ditampilkan.
            </p>
          </div>
        ) : (
          <div className="relative rounded-xl border border-[#E5E7EB] overflow-hidden bg-[#F4F7FB]">
            {!iframeLoaded && (
              <div
                role="status"
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F4F7FB] text-xs font-semibold text-[#1D315F] z-10 pointer-events-none"
              >
                <Loader2 className="w-5 h-5 motion-safe:animate-spin text-[#006A63]" aria-hidden="true" />
                <span>Memuat pratinjau PDF Surat Pernyataan...</span>
              </div>
            )}
            {open && (
              <iframe
                title={`Pratinjau ${displayName}`}
                src={`${previewUrl}#toolbar=1&navpanes=0&view=FitH`}
                width="960"
                height="680"
                onLoad={() => setIframeLoaded(true)}
                className="w-full h-[65dvh] min-h-[380px] border-0 bg-white block"
              />
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
