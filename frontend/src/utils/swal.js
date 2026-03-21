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

const show = (opts) => Swal.fire(withThemeConfig(baseConfig, opts));

const toast = (opts) => Swal.fire(withThemeConfig(toastBase, opts));

const confirm = (opts) =>
  Swal.fire({ ...withThemeConfig(baseConfig, opts), showCancelButton: true });

const successToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'success', title, text, ...extraOpts });

const errorToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'error', title, text, ...extraOpts });

const infoToast = (title, text, extraOpts = {}) =>
  toast({ icon: 'info', title, text, ...extraOpts });

const success = (title, text, extraOpts = {}) =>
  show({ icon: 'success', title, text, ...extraOpts });

const error = (title, text, extraOpts = {}) =>
  show({ icon: 'error', title, text, ...extraOpts });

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
