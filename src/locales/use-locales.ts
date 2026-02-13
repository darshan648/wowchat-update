import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useState, useEffect, useCallback } from 'react';

import { toast } from 'src/components/snackbar';
import { useSettingsContext } from 'src/components/settings';

import { allLangs } from './all-langs';
import { fallbackLng, changeLangMessages as messages } from './locales-config';

import type { LanguageValue } from './locales-config';

// ----------------------------------------------------------------------

const LOCAL_STORAGE_KEY = 'app_language';

export function useTranslate(ns?: string) {
  const { t, i18n } = useTranslation(ns);
  const settings = useSettingsContext();

  const fallback = allLangs.find((lang) => lang.value === fallbackLng)!;

  const [currentLang, setCurrentLang] = useState(
    () =>
      allLangs.find((lang) => lang.value === localStorage.getItem(LOCAL_STORAGE_KEY)) ||
      allLangs.find((lang) => lang.value === i18n.resolvedLanguage) ||
      fallback
  );

  // Update i18n language on mount if localStorage has a value
  useEffect(() => {
    const storedLang = localStorage.getItem(LOCAL_STORAGE_KEY) as LanguageValue;
    if (storedLang && storedLang !== i18n.language) {
      i18n.changeLanguage(storedLang);
      const updatedLang = allLangs.find((lang) => lang.value === storedLang);
      if (updatedLang) {
        setCurrentLang(updatedLang);
        dayjs.locale(updatedLang.adapterLocale);
        // Apply RTL direction on mount
        const rtlLanguages = ['ar', 'he'];
        const direction = rtlLanguages.includes(storedLang) ? 'rtl' : 'ltr';
        settings.setState({ direction });
      }
    } else {
      const rtlLanguages = ['ar', 'he'];
      const direction = rtlLanguages.includes(storedLang) ? 'rtl' : 'ltr';
      settings.setState({ direction });
    }
  }, [i18n]);

  const onChangeLang = useCallback(
    async (newLang: LanguageValue) => {
      try {
        const langChangePromise = i18n.changeLanguage(newLang);
        const currentMessages = messages[newLang] || messages.en;

        const rtlLanguages = ['ar', 'he'];
        const newDirection = rtlLanguages.includes(newLang) ? 'rtl' : 'ltr';

        toast.promise(langChangePromise, {
          loading: currentMessages.loading,
          success: () => currentMessages.success,
          error: currentMessages.error,
        });

        await langChangePromise;

        // Update settings, dayjs, and state
        settings.setState({ direction: newDirection });

        const updatedLang = allLangs.find((lang) => lang.value === newLang);
        if (updatedLang) {
          dayjs.locale(updatedLang.adapterLocale);
          setCurrentLang(updatedLang);
        }

        // Store in localStorage
        localStorage.setItem(LOCAL_STORAGE_KEY, newLang);
      } catch (error) {
        console.error(error);
      }
    },
    [i18n, settings]
  );

  return {
    t,
    i18n,
    onChangeLang,
    currentLang: currentLang ?? fallback,
  };
}
