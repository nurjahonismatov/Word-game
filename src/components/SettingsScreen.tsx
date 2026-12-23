import React, { useState } from 'react';
import {
  ArrowLeft,
  Info,
  Moon,
  Shield,
  Sun,
  Trash2,
  Vibrate,
  Volume2,
  Music,
} from 'lucide-react';
import { LANGUAGE_META, Translations } from '../data/translations';
import { AudioSettings, Language, ThemeMode } from '../types/game';
import { ResetConfirmModal } from './Modals';

interface SettingsScreenProps {
  t: Translations;
  language: Language;
  theme: ThemeMode;
  audio: AudioSettings;
  onChangeLanguage: (lang: Language) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeAudio: (audio: AudioSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  t,
  language,
  theme,
  audio,
  onChangeLanguage,
  onChangeTheme,
  onChangeAudio,
  onResetProgress,
  onBack,
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <div className="min-h-full w-full flex flex-col">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#F4F1EA]/85 dark:bg-[#101715]/85 border-b border-[#1B2A26]/8 dark:border-white/8">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-1 rounded-xl flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-lg text-[#1B2A26] dark:text-[#F2EFE9]">
            {t.settings}
          </h1>
          <div className="w-10" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5 pb-12">
        {/* Language */}
        <section className="p-5 rounded-2xl bg-white/92 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 shadow-sm">
          <h2 className="text-sm font-bold text-[#1B2A26] dark:text-[#F2EFE9] mb-3">
            {t.language}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {(['uz', 'en', 'ru'] as Language[]).map((lang) => {
              const active = lang === language;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeLanguage(lang)}
                  className={`h-11 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#185C4B] dark:bg-[#23856C] text-white shadow-sm'
                      : 'bg-[#F4F1EA] dark:bg-[#22302C] text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 hover:text-[#1B2A26] dark:hover:text-white'
                  }`}
                >
                  {LANGUAGE_META[lang].native}
                </button>
              );
            })}
          </div>
        </section>

        {/* Appearance */}
        <section className="p-5 rounded-2xl bg-white/92 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 shadow-sm">
          <h2 className="text-sm font-bold text-[#1B2A26] dark:text-[#F2EFE9] mb-3">
            {t.settingsLabels.appearance}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                theme === 'light'
                  ? 'bg-[#185C4B] text-white shadow-sm'
                  : 'bg-[#F4F1EA] dark:bg-[#22302C] text-[#1B2A26]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>{t.settingsLabels.lightMode}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                theme === 'dark'
                  ? 'bg-[#23856C] text-white shadow-sm'
                  : 'bg-[#F4F1EA] dark:bg-[#22302C] text-[#1B2A26]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>{t.settingsLabels.darkMode}</span>
            </button>
          </div>
        </section>

        {/* Audio & Haptics */}
        <section className="p-5 rounded-2xl bg-white/92 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 shadow-sm flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="music-vol"
                className="flex items-center gap-2 text-sm font-semibold text-[#1B2A26] dark:text-[#F2EFE9]"
              >
                <Music className="w-4 h-4 text-[#185C4B] dark:text-[#41BA9A]" />
                {t.settingsLabels.musicVolume}
              </label>
              <span className="text-xs font-bold tabular-nums text-[#1B2A26]/65 dark:text-[#F2EFE9]/65">
                {Math.round(audio.musicVolume * 100)}%
              </span>
            </div>
            <input
              id="music-vol"
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.musicVolume * 100)}
              onChange={(e) =>
                onChangeAudio({ ...audio, musicVolume: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#185C4B] dark:accent-[#34A88A]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="sfx-vol"
                className="flex items-center gap-2 text-sm font-semibold text-[#1B2A26] dark:text-[#F2EFE9]"
              >
                <Volume2 className="w-4 h-4 text-[#185C4B] dark:text-[#41BA9A]" />
                {t.settingsLabels.sfxVolume}
              </label>
              <span className="text-xs font-bold tabular-nums text-[#1B2A26]/65 dark:text-[#F2EFE9]/65">
                {Math.round(audio.sfxVolume * 100)}%
              </span>
            </div>
            <input
              id="sfx-vol"
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.sfxVolume * 100)}
              onChange={(e) =>
                onChangeAudio({ ...audio, sfxVolume: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#185C4B] dark:accent-[#34A88A]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#1B2A26]/8 dark:border-white/8">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#1B2A26] dark:text-[#F2EFE9]">
              <Vibrate className="w-4 h-4 text-[#185C4B] dark:text-[#41BA9A]" />
              {t.settingsLabels.vibration}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={audio.vibration}
              onClick={() => onChangeAudio({ ...audio, vibration: !audio.vibration })}
              className={`w-12 h-7 rounded-full transition-colors p-0.5 flex items-center ${
                audio.vibration ? 'bg-[#185C4B] dark:bg-[#23856C] justify-end' : 'bg-[#1B2A26]/20 dark:bg-white/20 justify-start'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
            </button>
          </div>
        </section>

        {/* About & Privacy */}
        <section className="p-5 rounded-2xl bg-white/92 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 shadow-sm flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-4 h-4 mt-0.5 text-[#185C4B] dark:text-[#41BA9A] shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-[#1B2A26] dark:text-[#F2EFE9]">
                {t.settingsLabels.about}
              </h3>
              <p className="text-xs text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 leading-relaxed mt-1">
                {t.settingsLabels.aboutBody}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1B2A26]/8 dark:border-white/8 flex items-start gap-3">
            <Shield className="w-4 h-4 mt-0.5 text-[#185C4B] dark:text-[#41BA9A] shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-[#1B2A26] dark:text-[#F2EFE9]">
                {t.settingsLabels.privacy}
              </h3>
              <p className="text-xs text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 leading-relaxed mt-1">
                {t.settingsLabels.privacyBody}
              </p>
            </div>
          </div>
        </section>

        {/* Reset Progress */}
        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="w-full h-12 rounded-2xl bg-white/90 dark:bg-[#231918] border border-[#9E3A32]/30 text-[#9E3A32] dark:text-[#E58A83] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#9E3A32]/10 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.settingsLabels.resetProgress}</span>
        </button>
      </main>

      {showResetConfirm && (
        <ResetConfirmModal
          t={t}
          onConfirm={() => {
            setShowResetConfirm(false);
            onResetProgress();
          }}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </div>
  );
};
