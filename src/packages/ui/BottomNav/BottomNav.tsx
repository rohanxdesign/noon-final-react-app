import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  HomeDefault, HomeSelected,
  CategoriesDefault, CategoriesSelected,
  DealsDefault, DealsSelected,
  ProfileDefault, ProfileSelected,
  CartDefault, CartSelected,
} from './BottomNavIcons';
import './BottomNav.css';

const HIDE_AFTER_PX = 24;
const DELTA_PX = 6;

export type Tab = 'home' | 'categories' | 'deals' | 'profile' | 'cart';

export type BottomNavProps = {
  activeTab?: Tab;
  showDeals?: boolean;
  cartCount?: number;
  onTabChange?: (tab: Tab) => void;
};

const COLOR_ACTIVE = 'var(--color-text-action, #0f61ff)';
const COLOR_DEFAULT = 'var(--color-text-tertiary, #666d85)';

function TabIcon({ id, active }: { id: Tab; active: boolean }) {
  const Selected = {
    home: HomeSelected,
    categories: CategoriesSelected,
    deals: DealsSelected,
    profile: ProfileSelected,
    cart: CartSelected,
  }[id];
  const Default = {
    home: HomeDefault,
    categories: CategoriesDefault,
    deals: DealsDefault,
    profile: ProfileDefault,
    cart: CartDefault,
  }[id];
  return (
    <span className="bottom-nav__icon-stack">
      <motion.span
        className="bottom-nav__icon-layer"
        animate={{ opacity: active ? 0 : 1 }}
        initial={false}
        transition={iconTransition}
      >
        <Default color={COLOR_DEFAULT} />
      </motion.span>
      <motion.span
        className="bottom-nav__icon-layer"
        animate={{ opacity: active ? 1 : 0 }}
        initial={false}
        transition={iconTransition}
      >
        <Selected color={COLOR_ACTIVE} />
      </motion.span>
    </span>
  );
}

const TABS: Tab[] = ['home', 'categories', 'deals', 'profile', 'cart'];
const TAB_LABELS: Record<Tab, string> = {
  home: 'Home',
  categories: 'Categories',
  deals: 'Deals',
  profile: 'Profile',
  cart: 'Cart',
};

// Apple-style ease (mirrors field-ds BottomNav). Same curve drives the
// highlight scale-in, icon pop, icon crossfade, and label fade so the
// selection reads as a single motion.
const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SELECT_DURATION = 0.26;
const iconTransition = { duration: SELECT_DURATION, ease: APPLE_EASE };

export function BottomNav({
  activeTab = 'home',
  showDeals = true,
  cartCount = 0,
  onTabChange,
}: BottomNavProps) {
  const [hidden, setHidden] = useState(false);
  const lastTopsRef = useRef(new WeakMap<Element, number>());

  useEffect(() => {
    let ticking = false;
    function onScroll(e: Event) {
      const target = e.target as Element | null;
      if (!target || target.nodeType !== 1) return;
      const top =
        (target as Element & { scrollTop?: number }).scrollTop ??
        (target as unknown as Document).documentElement?.scrollTop ??
        0;
      const lastTops = lastTopsRef.current;
      const last = lastTops.get(target) ?? 0;
      const dy = top - last;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          if (Math.abs(dy) > DELTA_PX) {
            if (dy > 0 && top > HIDE_AFTER_PX) setHidden(true);
            else if (dy < 0) setHidden(false);
            lastTops.set(target, top);
          } else if (top <= HIDE_AFTER_PX) {
            setHidden(false);
            lastTops.set(target, top);
          }
          ticking = false;
        });
      }
    }
    document.addEventListener('scroll', onScroll, true);
    return () => document.removeEventListener('scroll', onScroll, true);
  }, []);

  const tabs = showDeals ? TABS : TABS.filter((t) => t !== 'deals');

  return (
    <nav className={`bottom-nav ${hidden ? 'bottom-nav--hidden' : ''}`}>
      <div className="bottom-nav__bar">
        {tabs.map((id) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`bottom-nav__tab ${isActive ? 'bottom-nav__tab--active' : ''}`}
              onClick={() => onTabChange?.(id)}
              aria-label={TAB_LABELS[id]}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Highlight bar — scaleX 0.4 → 1 + opacity (subtler entry than 0 → 1) */}
              <motion.div
                className="bottom-nav__highlight"
                animate={{
                  scaleX: isActive ? 1 : 0.4,
                  opacity: isActive ? 1 : 0,
                }}
                initial={false}
                transition={{ duration: SELECT_DURATION, ease: APPLE_EASE }}
                style={{ originX: 0.5 }}
              />

              <div className="bottom-nav__content">
                {/* Icon — cross-fade default/selected + tiny pop on activation */}
                <motion.div
                  className="bottom-nav__icon"
                  animate={{ scale: isActive ? [1, 1.08, 1] : 1 }}
                  initial={false}
                  transition={{ duration: SELECT_DURATION, ease: APPLE_EASE, times: [0, 0.6, 1] }}
                >
                  {id === 'cart' && cartCount > 0 ? (
                    <span className="bottom-nav__badge-wrap">
                      <TabIcon id={id} active={isActive} />
                      <span className="bottom-nav__badge">
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    </span>
                  ) : (
                    <TabIcon id={id} active={isActive} />
                  )}
                </motion.div>

                {/* Label — animate color + weight */}
                <motion.span
                  className="bottom-nav__label"
                  animate={{
                    color: isActive
                      ? 'var(--color-text-action, #0f61ff)'
                      : 'var(--color-text-tertiary, #666d85)',
                    fontWeight: isActive ? 700 : 500,
                  }}
                  initial={false}
                  transition={{ duration: SELECT_DURATION, ease: APPLE_EASE }}
                >
                  {TAB_LABELS[id]}
                </motion.span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="bottom-nav__home-bar">
        <div className="bottom-nav__home-bar-pill" />
      </div>
    </nav>
  );
}
