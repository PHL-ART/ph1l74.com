'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { useState } from 'react';
import phlArtLogo from '@/assets/phl-art-logo.svg';
import type { AuroraState } from '@/widgets/aurora-canvas/presets';
import styles from './preview.module.css';

const AuroraCanvas = dynamic(() => import('@/widgets/aurora-canvas'), { ssr: false });
const underlineTransition = { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const };
const SECTIONS = [
  { id: 'art', title: 'ART', url: 'https://art.ph1l74.com', ru: 'Интернет-зин: кино, тексты, подкасты и искусство.', en: 'Online zine: film, writing, podcasts and art.' },
  { id: 'dev', title: 'DEV', url: 'https://dev.ph1l74.com', ru: 'Фронтенд-разработка: проекты, опыт и резюме.', en: 'Frontend development: projects, experience and CV.' },
  { id: 'photo', title: 'PHOTO', url: 'https://photo.ph1l74.com', ru: 'Уличная и архитектурная фотография с 2008 года.', en: 'Street and architectural photography since 2008.' },
  { id: 'music', title: 'MUSIC', url: 'https://filatique.ru', ru: 'FILATIQUE: релизы и треки.', en: 'FILATIQUE: releases and tracks.' },
] as const;

type PreviewSection = (typeof SECTIONS)[number]['id'];

export function AuroraPreview({ locale }: { locale: string }) {
  const [hovered, setHovered] = useState<PreviewSection | null>(null);
  const [focused, setFocused] = useState<PreviewSection | null>(null);
  const [lang, setLang] = useState<'ru' | 'en'>(locale === 'ru' ? 'ru' : 'en');
  const state: AuroraState = hovered ?? focused ?? 'idle';

  return (
    <main
      className={styles.preview}
      lang={lang}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setHovered(null);
          setFocused(null);
        }
      }}
    >
      <AuroraCanvas state={state} />
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <header className={styles.header}>
            <h1 className={styles.name}>{lang === 'ru' ? 'ФИЛАТ АСТАХОВ' : 'FILAT ASTAKHOV'}</h1>
            <button
              type="button"
              className={styles.languages}
              aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}
              lang={lang === 'ru' ? 'en' : 'ru'}
              onClick={() => setLang((previous) => previous === 'ru' ? 'en' : 'ru')}
            >
              {(['en', 'ru'] as const).map((language) => (
                <span key={language} data-active={lang === language} aria-hidden="true">
                  {language.toUpperCase()}
                  {lang === language && (
                    <motion.span
                      layoutId="aurora-language-underline"
                      className={styles.underline}
                      transition={underlineTransition}
                    />
                  )}
                </span>
              ))}
            </button>
          </header>
          <div className={styles.sections} role="group" aria-label={lang === 'ru' ? 'Состояния волны' : 'Wave states'}>
            {SECTIONS.map(({ id, title, url, ...descriptions }) => (
              <a
                className={styles.section}
                key={id}
                href={url}
                aria-label={title}
                aria-describedby={state === id ? `aurora-description-${id}` : undefined}
                data-preview-active={state === id}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHovered(id);
                }}
                onPointerLeave={() => setHovered(null)}
                onPointerCancel={() => setHovered(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) setFocused(id);
                }}
                onBlur={() => setFocused(null)}
              >
                <span className={styles.title}>
                  {title}
                  {state === id && (
                    <motion.span
                      layoutId="aurora-underline"
                      className={styles.underline}
                      transition={underlineTransition}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span id={`aurora-description-${id}`} className={styles.description} aria-hidden="true">
                  {descriptions[lang]}
                </span>
              </a>
            ))}
          </div>
        </LayoutGroup>
      </MotionConfig>
      <footer className={styles.footer}>
        <a className={styles.credit} href="https://github.com/PHL-ART">
          <span>POWERED BY PHL-ART</span>
          <Image src={phlArtLogo} alt="" width={18} height={18} />
          <span>2026</span>
        </a>
      </footer>
    </main>
  );
}
