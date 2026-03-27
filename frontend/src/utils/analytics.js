import ReactGA from 'react-ga4';

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_ID || 'G-X9N9E0L72Z';
let isInitialized = false;

export const initGA = () => {
  if (!GA_MEASUREMENT_ID || isInitialized) return;
  ReactGA.initialize(GA_MEASUREMENT_ID);
  isInitialized = true;
};

export const trackPageView = (path) => {
  if (!isInitialized) return;
  ReactGA.send({ hitType: 'pageview', page: path });
};

export const trackEvent = (category, action, label = null) => {
  if (!isInitialized) return;
  ReactGA.event({
    category,
    action,
    label,
  });
};
