/**
 * =====================================================
 * アフィリエイト広告枠コントローラー
 * =====================================================
 *
 * afbの審査完了前は、広告コード・リンク・計測タグを読み込まず、広告枠の
 * 表示条件だけを管理します。審査完了後はdata-affiliate-contentを持つ要素へ
 * 広告クリエイティブを追加してください。
 *
 * 表示方針:
 * - スマートフォン／小型タブレット: 全ページのフッター直上だけ
 * - 横幅に余裕があるタブレット: ホームだけ左右サイド＋フッター直上
 * - パソコン: 全ページの左右サイド＋フッター直上
 *
 * @module AffiliateAds
 */

const SLOT_SELECTOR = '[data-affiliate-slot]';
const SIDE_SLOT_SELECTOR = '[data-affiliate-placement^="sidebar-"]';
const ACTIVE_PAGE_SELECTOR = '.page.active';

const TABLET_MEDIA = window.matchMedia('(min-width: 768px) and (max-width: 1279px)');
const TABLET_SIDE_MEDIA = window.matchMedia('(min-width: 1120px) and (max-width: 1279px)');
const DESKTOP_MEDIA = window.matchMedia('(min-width: 1280px)');

let initialized = false;

/**
 * 現在表示中のSPAページIDを返します。
 * @returns {string}
 */
function getActivePageId() {
  return document.querySelector(ACTIVE_PAGE_SELECTOR)?.id || 'home';
}

/**
 * 画面幅を広告レイアウト用の区分へ変換します。
 * @returns {'mobile'|'tablet'|'desktop'}
 */
function getViewportMode() {
  if (DESKTOP_MEDIA.matches) return 'desktop';
  if (TABLET_MEDIA.matches) return 'tablet';
  return 'mobile';
}

/**
 * 現在のページと画面幅に応じて、左右広告枠の表示可否を同期します。
 * 小型タブレットでは本文と広告が重ならないよう、フッター枠だけを表示します。
 * @returns {void}
 */
function syncAffiliateLayout() {
  const pageId = getActivePageId();
  const viewportMode = getViewportMode();
  const showDesktopSides = viewportMode === 'desktop';
  const showTabletHomeSides = TABLET_SIDE_MEDIA.matches && pageId === 'home';
  const showSideSlots = showDesktopSides || showTabletHomeSides;

  document.body.dataset.affiliatePage = pageId;
  document.body.dataset.affiliateViewport = viewportMode;
  document.body.classList.toggle('affiliate-sides-visible', showSideSlots);

  document.querySelectorAll(SIDE_SLOT_SELECTOR).forEach((slot) => {
    slot.hidden = !showSideSlots;
    slot.setAttribute('aria-hidden', String(!showSideSlots));
  });
}

/**
 * 広告枠が表示領域へ近づいた時だけフェード表示します。
 * IntersectionObserver非対応環境では即時表示します。
 * @param {NodeListOf<HTMLElement>} slots
 * @returns {void}
 */
function observeAffiliateSlots(slots) {
  if (!('IntersectionObserver' in window)) {
    slots.forEach((slot) => slot.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: '120px 0px',
    threshold: 0.08
  });

  slots.forEach((slot) => observer.observe(slot));
}

/**
 * SPAの表示ページ変更を監視し、広告配置を更新します。
 * @returns {void}
 */
function observePageChanges() {
  const pages = document.querySelectorAll('.page');
  if (!pages.length || !('MutationObserver' in window)) return;

  const observer = new MutationObserver((mutations) => {
    if (mutations.some((mutation) => mutation.attributeName === 'class')) {
      syncAffiliateLayout();
    }
  });

  pages.forEach((page) => {
    observer.observe(page, { attributes: true, attributeFilter: ['class'] });
  });
}

/**
 * 画面幅の変更に応じて広告配置を更新します。
 * @returns {void}
 */
function observeViewportChanges() {
  [TABLET_MEDIA, TABLET_SIDE_MEDIA, DESKTOP_MEDIA].forEach((mediaQuery) => {
    mediaQuery.addEventListener?.('change', syncAffiliateLayout);
  });
}

/**
 * 広告枠の初期化を一度だけ行います。
 * @returns {void}
 */
export function initAffiliateAds() {
  if (initialized) return;

  const slots = document.querySelectorAll(SLOT_SELECTOR);
  if (!slots.length) return;

  initialized = true;
  document.body.classList.add('affiliate-enhanced');
  syncAffiliateLayout();
  observeAffiliateSlots(slots);
  observePageChanges();
  observeViewportChanges();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAffiliateAds, { once: true });
} else {
  initAffiliateAds();
}
