declare global {
  interface Window {
    Moyasar: any;
  }

  // also allow direct usage (window.Moyasar vs Moyasar)
  const Moyasar: any;
}

export {};
