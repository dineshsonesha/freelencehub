/**
 * Dark-mode aware SweetAlert2 helpers.
 * All calls auto-apply the dark theme matching the app's .dark class.
 */
import Swal from 'sweetalert2';

const isDark = () => document.documentElement.classList.contains('dark');

const baseConfig = () =>
  isDark()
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

const toastBase = () =>
  isDark()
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

/** Standard modal – success / error / warning / info */
const show = (opts) => Swal.fire({ ...baseConfig(), ...opts });

/** Toast notification (top-right, auto-dismiss) */
const toast = (opts) => Swal.fire({ ...toastBase(), ...opts });

/** Confirm dialog with cancel button */
const confirm = (opts) =>
  Swal.fire({ ...baseConfig(), showCancelButton: true, ...opts });

/** Quick success toast */
const successToast = (title, text) =>
  toast({ icon: 'success', title, text });

/** Quick error toast */
const errorToast = (title, text) =>
  toast({ icon: 'error', title, text });

/** Quick info toast */
const infoToast = (title, text) =>
  toast({ icon: 'info', title, text });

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
    cancelButtonColor:  isDark() ? '#475569' : '#94a3b8',
  });

export default { show, toast, confirm, successToast, errorToast, infoToast, success, error, warnConfirm };
