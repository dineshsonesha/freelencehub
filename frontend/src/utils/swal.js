/**
 * Dark-mode aware SweetAlert2 helpers.
 * All calls auto-apply the dark theme matching the app's .dark class.
 */
import Swal from 'sweetalert2';

const resolveIsDark = (themeMode) => {
  if (themeMode === 'dark') return true;
  if (themeMode === 'light') return false;
  return document.documentElement.classList.contains('dark');
};

const baseConfig = (themeMode) =>
  resolveIsDark(themeMode)
    ? {
        background: '#1e293b',
        color: '#f1f5f9',
        customClass: {
          popup:             'swal2-dark-popup',
          confirmButton:     'swal2-confirm-custom',
          cancelButton:      'swal2-cancel-custom',
        },
        confirmButtonColor: '#6366f1',
        cancelButtonColor:  '#475569',
      }
    : {
        confirmButtonColor: '#6366f1',
        cancelButtonColor:  '#94a3b8',
      };

const toastBase = (themeMode) =>
  resolveIsDark(themeMode)
    ? {
        toast:              true,
        position:           'top-end',
        showConfirmButton:  false,
        timer:              2800,
        timerProgressBar:   true,
        background:         '#1e293b',
        color:              '#f1f5f9',
        customClass:        {
          popup: 'swal2-dark-toast',
          container: 'swal2-toast-offset',
        },
      }
    : {
        toast:             true,
        position:          'top-end',
        showConfirmButton: false,
        timer:             2800,
        timerProgressBar:  true,
        customClass: {
          container: 'swal2-toast-offset',
        },
      };

const withThemeConfig = (factory, opts = {}) => {
  const { themeMode, ...swalOptions } = opts;
  return { ...factory(themeMode), ...swalOptions };
};

/** Standard modal – success / error / warning / info */
const show = (opts) => Swal.fire(withThemeConfig(baseConfig, opts));

/** Toast notification (top-right, auto-dismiss) */
const toast = (opts) => Swal.fire(withThemeConfig(toastBase, opts));

/** Confirm dialog with cancel button */
const confirm = (opts) =>
  Swal.fire({ ...withThemeConfig(baseConfig, opts), showCancelButton: true });

/** Quick success toast */
const successToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'success', title, text, ...extraOpts });

/** Quick error toast */
const errorToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'error', title, text, ...extraOpts });

/** Quick info toast */
const infoToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'info', title, text, ...extraOpts });

/** Full success modal */
const success = (title, text, extraOpts = {}) =>
  show({ icon: 'success', title, text, ...extraOpts });

/** Full error modal */
const error = (title, text, extraOpts = {}) =>
  show({ icon: 'error', title, text, ...extraOpts });

/** Full warning confirm */
const warnConfirm = (title, html, confirmText = 'Confirm') =>
  confirm({
    icon:               'warning',
    title,
    html,
    confirmButtonText:  confirmText,
    confirmButtonColor: '#ef4444',
    cancelButtonColor:  resolveIsDark() ? '#475569' : '#94a3b8',
  });

export default { show, toast, confirm, successToast, errorToast, infoToast, success, error, warnConfirm };
