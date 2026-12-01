import Swal from 'sweetalert2';

export const ADMIN_SWAL_CUSTOM_CLASS = {
  container: 'admin-swal-container',
  popup: 'admin-swal-popup',
  title: 'admin-swal-title',
  htmlContainer: 'admin-swal-html',
  actions: 'admin-swal-actions',
  confirmButton: 'admin-swal-confirm',
  cancelButton: 'admin-swal-cancel',
  closeButton: 'admin-swal-close',
};

export const ADMIN_TOAST_CUSTOM_CLASS = {
  container: 'admin-swal-toast-container',
  popup: 'admin-swal-toast',
  title: 'admin-swal-toast-title',
  htmlContainer: 'admin-swal-toast-html',
  timerProgressBar: 'admin-swal-toast-progress',
};

/**
 * Menutup popup/toast SweetAlert2 yang masih aktif agar tidak terjadi SweetAlert2 ganda.
 */
export const closeActiveSwal = () => {
  if (
    typeof Swal?.isVisible === 'function' &&
    Swal.isVisible() &&
    typeof Swal?.close === 'function'
  ) {
    Swal.close();
  }
};

/**
 * Membuat instance Toast tunggal bertema glassmorphism untuk Admin BKPSDM.
 * Tetap kompatibel dengan mock Vitest yang hanya me-mock Swal.mixin atau Swal.fire.
 */
export const createAdminToast = () => {
  if (typeof Swal?.mixin === 'function') {
    const mixinInstance = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      customClass: ADMIN_TOAST_CUSTOM_CLASS,
      didOpen: (toast) => {
        if (typeof Swal?.stopTimer === 'function') {
          toast.addEventListener('mouseenter', Swal.stopTimer);
        }
        if (typeof Swal?.resumeTimer === 'function') {
          toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
      },
    });

    // Jika mock mengembalikan instance tanpa Swal.close, teruskan langsung agar assertion test tetap identik
    if (typeof Swal?.close !== 'function') {
      return mixinInstance;
    }

    return {
      ...mixinInstance,
      fire: (options = {}) => {
        closeActiveSwal();
        return mixinInstance.fire(options);
      },
    };
  }

  return {
    fire: (options = {}) =>
      adminToastFire(options),
  };
};

/**
 * Menampilkan modal konfirmasi/informasi SweetAlert2 dengan satu tema glassmorphism konsisten.
 * Menghapus override inline (background/color/buttonColor) agar tidak bentrok dengan tema CSS.
 */
export const adminSwalFire = (options = {}) => {
  closeActiveSwal();

  const {
    confirmTone = 'primary',
    customClass = {},
    toast = false,
    ...rest
  } = options;

  for (const key of ['background', 'color', 'confirmButtonColor', 'cancelButtonColor']) {
    delete rest[key];
  }

  const baseClass = toast ? ADMIN_TOAST_CUSTOM_CLASS : ADMIN_SWAL_CUSTOM_CLASS;
  const confirmClass = toast
    ? undefined
    : confirmTone === 'danger'
    ? 'admin-swal-confirm-danger'
    : 'admin-swal-confirm';

  return Swal.fire({
    buttonsStyling: false,
    toast,
    ...rest,
    customClass: {
      ...baseClass,
      ...(confirmClass ? { confirmButton: confirmClass } : {}),
      ...customClass,
    },
  });
};

/**
 * Menampilkan toast SweetAlert2 tunggal dengan posisi kanan atas tanpa overlay backdrop.
 */
export const adminToastFire = (options = {}) => {
  return adminSwalFire({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    ...options,
  });
};
