import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUp,
  Clock3,
  Facebook,
  Heart,
  Instagram,
  Languages,
  MapPin,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  X
} from 'lucide-react';

import {
  categories,
  getVariants,
  type Lang,
  type MenuItem,
  displayCategory,
  displayName,
  transliterate
} from './data/menu';

import './styles.css';


/* =========================================================
   RESTAURANT INFORMATION
   ========================================================= */

const ADDRESS =
  '3-1-45, Undi Road, Balusumoodi, Somavaram, Bhimavaram, Andhra Pradesh 534202.';

const RESTAURANT_PHONE =
  '+918886233333';

const SUPPORT_PHONE =
  '+918985579991';

const EMAIL =
  'chocodew@outlook.com';

const MAP_URL =
  'https://maps.google.com/?q=Chocodew+Bhimavaram';

const FACEBOOK_URL =
  'https://www.facebook.com/chocodew.in/';

const INSTAGRAM_URL =
  'https://www.instagram.com/chocodew_bvrm/';


/* =========================================================
   EXPECTED PREPARATION TIMES
   ========================================================= */

const WAIT_TIMES: Record<string, string> = {
  appetizers: '10–15 min',
  salads: '5–10 min',
  omlet: '8–12 min',
  maggi: '8–12 min',
  'fried-chicken': '15–20 min',
  'white-pasta': '15–20 min',
  'red-pasta': '15–20 min',
  burger: '15–20 min',
  sandwich: '10–15 min',
  subs: '10–15 min',
  wraps: '10–15 min',
  pizza: '20–25 min',
  'fruit-juices': '5–10 min',
  'ice-creams': '5–10 min',
  desserts: '8–12 min',
  mocktails: '5–10 min',
  beverages: '5–10 min',
  'stone-base': '10–15 min'
};


/* =========================================================
   TYPES
   ========================================================= */

type CartVariant = {
  label: string;
  price: number;
};

type CartItem = {
  key: string;
  item: MenuItem;
  categoryId: string;
  categoryName: string;
  variant: CartVariant;
  quantity: number;
};

type Selected = {
  item: MenuItem;
  categoryId: string;
  categoryName: string;
};


/*
 * This is the catalog used by the external live-search
 * suggestion layer.
 *
 * Keeping it on window means search-suggestions.js can
 * access the complete menu even when React is currently
 * displaying only one category.
 */
type SearchCatalogItem = {
  name: string;
  price: string;
  image: string;
  categoryId: string;
  categoryName: string;
  aliases: string[];
};


/* =========================================================
   SAFE STORAGE HELPERS
   ========================================================= */

function readJsonArray<T>(
  key: string,
  fallback: T[]
): T[] {
  try {
    const value = JSON.parse(
      localStorage.getItem(key) || 'null'
    );

    return Array.isArray(value)
      ? value
      : fallback;
  } catch {
    return fallback;
  }
}


function writeStorage(
  key: string,
  value: string
) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /*
     * Storage is optional.
     * The menu must continue working even when
     * browser storage is unavailable.
     */
  }
}


/* =========================================================
   HELPERS
   ========================================================= */

function money(value: number) {
  return `₹${value}`;
}


/*
 * Publish the complete menu catalog for the live-search
 * script.
 *
 * This function is deliberately independent from the
 * currently selected category.
 */
function buildSearchCatalog(
  lang: Lang
): SearchCatalogItem[] {
  return categories.flatMap(category =>
    category.items.map(item => {
      const variants =
        getVariants(item, category.id);

      const firstVariant =
        variants[0];

      const translatedName =
        displayName(item.name, lang);

      const translatedCategory =
        displayCategory(category, lang);

      return {
        name: translatedName,

        price:
          firstVariant
            ? money(firstVariant.price)
            : '',

        image:
          item.image ||
          category.image ||
          '',

        categoryId:
          category.id,

        categoryName:
          translatedCategory,

        aliases: [
          item.name,
          transliterate(item.name),
          translatedName
        ].filter(Boolean)
      };
    })
  );
}


/* =========================================================
   APP
   ========================================================= */

function App() {

  /*
   * Language
   */
  const [lang, setLang] =
    useState<Lang>(() => {
      try {
        return localStorage.getItem(
          'chocodew-lang'
        ) === 'te'
          ? 'te'
          : 'en';
      } catch {
        return 'en';
      }
    });


  /*
   * Search query.
   */
  const [query, setQuery] =
    useState('');


  /*
   * Currently selected category.
   */
  const [active, setActive] =
    useState('all');


  /*
   * Favourite items.
   */
  const [favourites, setFavourites] =
    useState<string[]>(
      () =>
        readJsonArray<string>(
          'chocodew-favourites',
          []
        )
    );


  /*
   * Selected dish detail.
   */
  const [selected, setSelected] =
    useState<Selected | null>(null);


  /*
   * Selected variant in the detail dialog.
   */
  const [variantIndex, setVariantIndex] =
    useState(0);


  /*
   * Order/cart.
   */
  const [cart, setCart] =
    useState<CartItem[]>(
      () =>
        readJsonArray<unknown>(
          'chocodew-cart',
          []
        ).filter(
          (
            item
          ): item is CartItem =>
            !!item &&
            typeof item === 'object' &&
            'key' in item &&
            'quantity' in item &&
            'variant' in item
        )
    );


  /*
   * Cart drawer.
   */
  const [cartOpen, setCartOpen] =
    useState(false);


  /*
   * Waiter-view state.
   */
  const [waiterView, setWaiterView] =
    useState(false);


  /* =======================================================
     STORAGE
     ======================================================= */

  useEffect(() => {
    writeStorage(
      'chocodew-lang',
      lang
    );

    document.documentElement.lang =
      lang;
  }, [lang]);


  useEffect(() => {
    writeStorage(
      'chocodew-favourites',
      JSON.stringify(favourites)
    );
  }, [favourites]);


  useEffect(() => {
    writeStorage(
      'chocodew-cart',
      JSON.stringify(cart)
    );
  }, [cart]);


  /* =======================================================
     PUBLISH COMPLETE SEARCH CATALOG
     ======================================================= */

  useEffect(() => {
    const catalog =
      buildSearchCatalog(lang);

    /*
     * Use a type assertion here instead of requiring a
     * separate global TypeScript declaration file.
     *
     * This keeps the change contained to main.tsx.
     */
    const browserWindow =
      window as Window & {
        __CHOCODEW_SEARCH_CATALOG__?: SearchCatalogItem[];
      };

    browserWindow.__CHOCODEW_SEARCH_CATALOG__ =
      catalog;

    /*
     * Tell the external search layer that the catalog
     * changed. This happens when the language changes.
     */
    window.dispatchEvent(
      new CustomEvent(
        'chocodew:search-catalog-updated'
      )
    );

  }, [lang]);


  /* =======================================================
     KEYBOARD CONTROLS
     ======================================================= */

  useEffect(() => {

    const onKeyDown =
      (event: KeyboardEvent) => {

        /*
         * Ctrl + K / Cmd + K opens search.
         */
        if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === 'k'
        ) {
          event.preventDefault();

          document
            .querySelector<HTMLInputElement>(
              '.hero-search input'
            )
            ?.focus();
        }


        /*
         * Escape closes dialogs.
         */
        if (
          event.key === 'Escape'
        ) {
          setSelected(null);
          setCartOpen(false);
        }
      };


    window.addEventListener(
      'keydown',
      onKeyDown
    );


    return () =>
      window.removeEventListener(
        'keydown',
        onKeyDown
      );

  }, []);


  /* =======================================================
     FILTERED MENU
     ======================================================= */

  const filtered =
    useMemo(() => {

      const normalizedQuery =
        query
          .trim()
          .toLowerCase();


      return categories

        /*
         * Filter by selected category.
         */
        .filter(
          category =>
            active === 'all' ||
            category.id === active
        )

        /*
         * Filter dishes by search query.
         */
        .map(category => ({
          ...category,

          items:
            category.items.filter(item => {

              if (!normalizedQuery) {
                return true;
              }


              const originalName =
                item.name
                  .toLowerCase();


              const transliteratedName =
                transliterate(item.name)
                  .toLowerCase();


              const translatedName =
                displayName(
                  item.name,
                  lang
                ).toLowerCase();


              return (
                originalName.includes(
                  normalizedQuery
                ) ||
                transliteratedName.includes(
                  normalizedQuery
                ) ||
                translatedName.includes(
                  normalizedQuery
                )
              );
            })
        }))

        /*
         * Remove empty categories.
         */
        .filter(
          category =>
            category.items.length > 0
        );

    }, [
      active,
      query,
      lang
    ]);


  /* =======================================================
     CART TOTALS
     ======================================================= */

  /*
   * These values are derived directly from React state.
   *
   * Therefore the count updates immediately when:
   * + is clicked
   * - is clicked
   * an item is added
   * an item is removed
   */
  const cartCount =
    cart.reduce(
      (sum, item) =>
        sum + item.quantity,
      0
    );


  const cartTotal =
    cart.reduce(
      (sum, item) =>
        sum +
        (
          Number(
            item.variant?.price
          ) || 0
        ) *
        item.quantity,
      0
    );


  /* =======================================================
     FAVOURITES
     ======================================================= */

  const toggleFavourite =
    (id: string) => {

      setFavourites(
        current =>
          current.includes(id)
            ? current.filter(
                itemId =>
                  itemId !== id
              )
            : [
                ...current,
                id
              ]
      );
    };


  /* =======================================================
     ADD TO CART
     ======================================================= */

  const addToCart = (
    item: MenuItem,
    categoryId: string,
    categoryName: string,
    variantIndexToAdd = 0
  ) => {

    const variants =
      getVariants(
        item,
        categoryId
      );


    const variant =
      variants[
        variantIndexToAdd
      ] || variants[0];


    if (!variant) {
      return;
    }


    const key =
      `${categoryId}:${item.id}:${variant.label}:${variant.price}`;


    /*
     * Functional state update guarantees that the
     * newest cart value is used.
     */
    setCart(
      current => {

        const existing =
          current.find(
            row =>
              row.key === key
          );


        /*
         * Existing item:
         * increase quantity.
         */
        if (existing) {

          return current.map(
            row =>
              row.key === key
                ? {
                    ...row,
                    quantity:
                      row.quantity + 1
                  }
                : row
          );
        }


        /*
         * New item.
         */
        return [
          ...current,
          {
            key,
            item,
            categoryId,
            categoryName,
            variant,
            quantity: 1
          }
        ];
      }
    );
  };


  /* =======================================================
     CHANGE CART QUANTITY
     ======================================================= */

  const changeQuantity = (
    key: string,
    delta: number
  ) => {

    setCart(
      current =>
        current
          .map(row => {

            if (row.key !== key) {
              return row;
            }

            return {
              ...row,
              quantity:
                row.quantity + delta
            };
          })

          /*
           * Automatically remove an item when quantity
           * reaches zero.
           */
          .filter(
            row =>
              row.quantity > 0
          )
    );
  };


  /* =======================================================
     REMOVE CART ITEM
     ======================================================= */

  const removeCartItem =
    (key: string) => {

      setCart(
        current =>
          current.filter(
            row =>
              row.key !== key
          )
      );
    };


  /* =======================================================
     OPEN DISH
     ======================================================= */

  const openDish = (
    item: MenuItem,
    categoryId: string,
    categoryName: string
  ) => {

    setSelected({
      item,
      categoryId,
      categoryName
    });

    setVariantIndex(0);
  };


  /* =======================================================
     ADD SELECTED DISH
     ======================================================= */

  const addSelected = () => {

    if (!selected) {
      return;
    }


    addToCart(
      selected.item,
      selected.categoryId,
      selected.categoryName,
      variantIndex
    );


    /*
     * Close detail and open the order list.
     */
    setSelected(null);
    setCartOpen(true);
    setWaiterView(false);
  };


  /* =======================================================
     RENDER
     ======================================================= */

  return (

    <div className="app">

      {/* ===================================================
          VARIANT PICKER
          =================================================== */}

      <style>
        {`
          .variant-picker {
            margin: 20px 0;
          }

          .variant-picker label {
            display: block;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: var(--muted);
            margin-bottom: 9px;
          }

          .variant-options {
            display: grid;
            gap: 8px;
          }

          .variant-options button {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 13px;
            border: 1px solid var(--line);
            border-radius: 12px;
            background: #fff;
            color: var(--ink);
            text-align: left;
          }

          .variant-options button.selected {
            border-color: var(--caramel);
            background: #f7eadc;
            box-shadow:
              inset 0 0 0 1px var(--caramel);
          }

          .variant-options strong {
            margin: 0 !important;
            font-size: 13px !important;
            color: var(--caramel) !important;
          }
        `}
      </style>


      {/* ===================================================
          HERO
          =================================================== */}

      <header
        className="hero"
        id="top"
      >

        <div className="grain" />


        <nav>

          {/* -----------------------------------------------
              HEADER BRAND
              ----------------------------------------------- */}

          <a
            className="brand-logo"
            href="#top"
            aria-label="Chocodew The Bakeshop"
          >
            <img
              src="/chocodew-brand.jpeg"
              alt="Chocodew the bakeshop"
            />
          </a>


          {/* -----------------------------------------------
              HEADER ACTIONS
              ----------------------------------------------- */}

          <div className="nav-actions">

            <button
              className="lang-switch"
              onClick={() =>
                setLang(
                  lang === 'en'
                    ? 'te'
                    : 'en'
                )
              }
              aria-label="Switch language"
            >

              <Languages size={14} />

              <span
                className={
                  lang === 'en'
                    ? 'selected'
                    : ''
                }
              >
                EN
              </span>

              <i>/</i>

              <span
                className={
                  lang === 'te'
                    ? 'selected'
                    : ''
                }
              >
                తెలుగు
              </span>

            </button>


            <button
              className="cart-pill"
              onClick={() => {
                setCartOpen(true);
                setWaiterView(false);
              }}
              aria-label="Open my order"
            >

              <ShoppingBag size={16} />

              <span>
                {
                  lang === 'te'
                    ? 'నా ఆర్డర్'
                    : 'My Order'
                }
              </span>

              <b>
                {cartCount}
              </b>

            </button>

          </div>

        </nav>


        {/* =================================================
            HERO COPY
            ================================================= */}

        <div
          className="hero-copy"
          id="hero-content"
        >

          <span className="restaurant-name">
            Chocodew <b>•</b> The Bakeshop
          </span>


          <span className="overline">
            {
              lang === 'te'
                ? 'ప్రీమియం డిజిటల్ మెనూ'
                : 'Premium Digital Menu'
            }
          </span>


          {/* -----------------------------------------------
              REAL BRAND IMAGE
              ----------------------------------------------- */}

          <div className="hero-wordmark">

            <img
              src="/chocodew-brand.jpeg"
              alt="Chocodew the bakeshop"
            />

          </div>


          <p>
            {
              lang === 'te'
                ? 'మెనూను సులభంగా బ్రౌజ్ చేయండి, మీకు నచ్చినవి ఎంచుకోండి మరియు వెయిటర్ వచ్చినప్పుడు మీ ఆర్డర్ లిస్ట్‌ను చూపించండి.'
                : 'Browse the menu effortlessly, choose your favourites, and keep a simple order list ready to show your waiter.'
            }
          </p>

        </div>


        {/* =================================================
            SEARCH
            ================================================= */}

        <div className="hero-search">

          <Search size={18} />

          <input
            value={query}
            onChange={event =>
              setQuery(
                event.target.value
              )
            }
            placeholder={
              lang === 'te'
                ? 'మెనూలో వెతకండి...'
                : 'Search dishes, drinks & desserts...'
            }
            aria-label="Search menu"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            inputMode="search"
            enterKeyHint="search"
          />


          {
            query ? (

              <button
                className="clear-search"
                onClick={() =>
                  setQuery('')
                }
                aria-label="Clear search"
                type="button"
              >
                <X size={16} />
              </button>

            ) : (

              <kbd>
                Ctrl K
              </kbd>

            )
          }

        </div>

      </header>


      {/* ===================================================
          STICKY CATEGORY NAVIGATION
          =================================================== */}

      <div className="sticky-nav">

        <div className="chips">

          {/* -----------------------------------------------
              ALL
              ----------------------------------------------- */}

          <button
            type="button"
            data-category-id="all"
            className={
              active === 'all'
                ? 'active'
                : ''
            }
            onClick={() =>
              setActive('all')
            }
          >
            {
              lang === 'te'
                ? 'అన్ని'
                : 'All'
            }
          </button>


          {/* -----------------------------------------------
              CATEGORIES
              ----------------------------------------------- */}

          {categories.map(
            category => (

              <button
                key={category.id}
                type="button"
                data-category-id={
                  category.id
                }
                className={
                  active === category.id
                    ? 'active'
                    : ''
                }
                onClick={() =>
                  setActive(
                    category.id
                  )
                }
              >
                {
                  displayCategory(
                    category,
                    lang
                  )
                }
              </button>

            )
          )}

        </div>

      </div>


      {/* ===================================================
          MENU
          =================================================== */}

      <main>

        {
          filtered.length ? (

            filtered.map(
              category => (

                <section
                  className="menu-section"
                  id={category.id}
                  key={category.id}
                >

                  {/* -----------------------------------------
                      SECTION HEADER
                      ----------------------------------------- */}

                  <div className="section-head">

                    <div>

                      <span>
                        {category.eyebrow}
                      </span>

                      <h2>
                        {
                          displayCategory(
                            category,
                            lang
                          )
                        }
                      </h2>

                    </div>


                    {
                      category.image && (

                        <img
                          src={category.image}
                          alt=""
                          loading="lazy"
                        />

                      )
                    }

                  </div>


                  {/* -----------------------------------------
                      MENU CARDS
                      ----------------------------------------- */}

                  <div className="grid">

                    {category.items.map(
                      (item, index) => {

                        const variants =
                          getVariants(
                            item,
                            category.id
                          );

                        const isFav =
                          favourites.includes(
                            item.id
                          );

                        const first =
                          variants[0];

                        const wait =
                          WAIT_TIMES[
                            category.id
                          ] ||
                          '10–15 min';


                        return (

                          <article
                            className={
                              index === 0 &&
                              category.items.length > 6
                                ? 'card featured'
                                : 'card'
                            }
                            key={`${category.id}-${item.id}`}
                            tabIndex={0}
                            role="button"
                            onClick={() =>
                              openDish(
                                item,
                                category.id,
                                category.name
                              )
                            }
                            onKeyDown={event => {

                              if (
                                event.key === 'Enter' ||
                                event.key === ' '
                              ) {

                                event.preventDefault();

                                openDish(
                                  item,
                                  category.id,
                                  category.name
                                );
                              }
                            }}
                          >

                            {/* ---------------------------------
                                CARD IMAGE
                                --------------------------------- */}

                            <div className="card-image">

                              <img
                                src={
                                  item.image ||
                                  category.image ||
                                  ''
                                }
                                alt={item.name}
                                loading={
                                  index < 4
                                    ? 'eager'
                                    : 'lazy'
                                }
                              />


                              {/* -------------------------------
                                  FAVOURITE
                                  ------------------------------- */}

                              <button
                                className={
                                  `like ${
                                    isFav
                                      ? 'liked'
                                      : ''
                                  }`
                                }
                                onClick={event => {

                                  event.stopPropagation();

                                  toggleFavourite(
                                    item.id
                                  );
                                }}
                                aria-label={
                                  isFav
                                    ? `Remove ${item.name} from favourites`
                                    : `Add ${item.name} to favourites`
                                }
                                aria-pressed={
                                  isFav
                                }
                                type="button"
                              >

                                <Heart
                                  size={16}
                                  fill={
                                    isFav
                                      ? 'currentColor'
                                      : 'none'
                                  }
                                />

                              </button>

                            </div>


                            {/* ---------------------------------
                                CARD INFORMATION
                                --------------------------------- */}

                            <div className="card-info">

                              <div className="card-copy">

                                <h3>
                                  {
                                    displayName(
                                      item.name,
                                      lang
                                    )
                                  }
                                </h3>


                                {
                                  item.note && (

                                    <p>
                                      {
                                        displayName(
                                          item.note,
                                          lang
                                        )
                                      }
                                    </p>

                                  )
                                }


                                <span className="card-wait">

                                  <Clock3 size={11} />

                                  {wait}

                                </span>

                              </div>


                              {/* -------------------------------
                                  PRICE
                                  ------------------------------- */}

                              <div className="price">

                                <strong>
                                  {
                                    money(
                                      first?.price || 0
                                    )
                                  }
                                </strong>


                                {
                                  variants.length > 1 && (

                                    <small>
                                      {
                                        lang === 'te'
                                          ? 'నుండి'
                                          : 'from'
                                      }
                                    </small>

                                  )
                                }

                              </div>

                            </div>


                            {/* ---------------------------------
                                ADD BUTTON
                                --------------------------------- */}

                            <button
                              className="add"
                              type="button"
                              onClick={event => {

                                event.stopPropagation();

                                addToCart(
                                  item,
                                  category.id,
                                  category.name
                                );
                              }}
                            >

                              <Plus size={14} />

                              {
                                lang === 'te'
                                  ? 'ఆర్డర్ లిస్ట్‌కి యాడ్'
                                  : 'Add to my order'
                              }

                            </button>

                          </article>

                        );
                      }
                    )}

                  </div>

                </section>

              )
            )

          ) : (

            /* ---------------------------------------------
               NO RESULTS
               --------------------------------------------- */

            <div className="no-results">

              <Search size={30} />

              <h2>
                {
                  lang === 'te'
                    ? 'ఏ డిష్ దొరకలేదు'
                    : 'No dishes found'
                }
              </h2>

              <p>
                {
                  lang === 'te'
                    ? 'వేరే పేరు లేదా కేటగిరీతో ప్రయత్నించండి.'
                    : 'Try another dish name or category.'
                }
              </p>

            </div>

          )
        }

      </main>


      {/* ===================================================
          FOOTER
          =================================================== */}

      <footer>

        <div className="footer-brand">

          <img
            src="/chocodew-brand.jpeg"
            alt="Chocodew the bakeshop"
          />

          <p>
            {
              lang === 'te'
                ? 'మీ టేబుల్ వద్ద సులభమైన డిజిటల్ మెనూ అనుభవం.'
                : 'A simpler digital menu experience for your table.'
            }
          </p>

        </div>


        <div className="footer-grid">

          {/* -----------------------------------------------
              ADDRESS
              ----------------------------------------------- */}

          <div>

            <span className="footer-label">

              <MapPin size={13} />

              Address

            </span>


            <p>
              {ADDRESS}
            </p>


            <a
              href={MAP_URL}
              target="_blank"
              rel="noreferrer"
            >

              {
                lang === 'te'
                  ? 'మ్యాప్‌లో చూడండి'
                  : 'Open in Maps'
              }

              <span>
                ↗
              </span>

            </a>

          </div>


          {/* -----------------------------------------------
              CONTACT
              ----------------------------------------------- */}

          <div>

            <span className="footer-label">

              <Phone size={13} />

              Contact

            </span>


            <a
              href={`tel:${RESTAURANT_PHONE}`}
            >
              {RESTAURANT_PHONE}
            </a>


            <a
              href={`mailto:${EMAIL}`}
            >
              {EMAIL}
            </a>

          </div>


          {/* -----------------------------------------------
              SOCIAL
              ----------------------------------------------- */}

          <div>

            <span className="footer-label">
              Social
            </span>


            <div className="socials">

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={17} />
              </a>


              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={17} />
              </a>

            </div>

          </div>

        </div>


        {/* -----------------------------------------------
            SUPPORT
            ----------------------------------------------- */}

        <a
          className="support-button"
          href={`tel:${SUPPORT_PHONE}`}
        >

          <Phone size={16} />

          <span>
            {
              lang === 'te'
                ? 'సపోర్ట్‌కు కాల్ చేయండి'
                : 'Call Support'
            }
          </span>

          <strong>
            {SUPPORT_PHONE}
          </strong>

        </a>

      </footer>


      {/* ===================================================
          BACK TO TOP
          =================================================== */}

      <button
        className="top"
        type="button"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: 'auto'
          })
        }
        aria-label="Back to top"
      >

        <ArrowUp size={18} />

      </button>


      {/* ===================================================
          DISH DETAIL MODAL
          =================================================== */}

      {
        selected && (

          <div
            className="overlay"
            onClick={() =>
              setSelected(null)
            }
          >

            <div
              className="detail"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dish-title"
              onClick={event =>
                event.stopPropagation()
              }
            >

              {/* -------------------------------------------
                  CLOSE
                  ------------------------------------------- */}

              <button
                className="close"
                type="button"
                onClick={() =>
                  setSelected(null)
                }
                aria-label="Close"
              >
                <X size={18} />
              </button>


              {/* -------------------------------------------
                  DISH IMAGE
                  ------------------------------------------- */}

              <img
                src={
                  selected.item.image ||
                  categories.find(
                    category =>
                      category.id ===
                      selected.categoryId
                  )?.image ||
                  ''
                }
                alt={
                  selected.item.name
                }
              />


              {/* -------------------------------------------
                  DETAIL CONTENT
                  ------------------------------------------- */}

              <div className="detail-copy">

                <span>
                  {
                    displayCategory(
                      {
                        id:
                          selected.categoryId,
                        name:
                          selected.categoryName
                      },
                      lang
                    )
                  }
                </span>


                <h2 id="dish-title">

                  {
                    displayName(
                      selected.item.name,
                      lang
                    )
                  }

                </h2>


                {
                  selected.item.note && (

                    <p>
                      {
                        displayName(
                          selected.item.note,
                          lang
                        )
                      }
                    </p>

                  )
                }


                {/* -----------------------------------------
                    WAIT TIME
                    ----------------------------------------- */}

                <div className="detail-wait">

                  <Clock3 size={14} />

                  <span>

                    {
                      lang === 'te'
                        ? 'అంచనా తయారీ సమయం'
                        : 'Expected preparation time'
                    }

                    :

                    <strong>
                      {
                        WAIT_TIMES[
                          selected.categoryId
                        ] ||
                        '10–15 min'
                      }
                    </strong>

                  </span>

                </div>


                {/* -----------------------------------------
                    VARIANTS
                    ----------------------------------------- */}

                {
                  getVariants(
                    selected.item,
                    selected.categoryId
                  ).length > 1 && (

                    <div className="variant-picker">

                      <label>
                        {
                          lang === 'te'
                            ? 'సైజ్ / ఆప్షన్ ఎంచుకోండి'
                            : 'Choose size / option'
                        }
                      </label>


                      <div className="variant-options">

                        {
                          getVariants(
                            selected.item,
                            selected.categoryId
                          ).map(
                            (variant, index) => (

                              <button
                                key={`${variant.label}-${variant.price}`}
                                type="button"
                                className={
                                  variantIndex === index
                                    ? 'selected'
                                    : ''
                                }
                                onClick={() =>
                                  setVariantIndex(
                                    index
                                  )
                                }
                              >

                                <span>
                                  {
                                    lang === 'te'
                                      ? transliterate(
                                          variant.label
                                        )
                                      : variant.label
                                  }
                                </span>


                                <strong>
                                  {
                                    money(
                                      variant.price
                                    )
                                  }
                                </strong>

                              </button>

                            )
                          )
                        }

                      </div>

                    </div>

                  )
                }


                {/* -----------------------------------------
                    DETAIL ACTION
                    ----------------------------------------- */}

                <div className="detail-bottom">

                  <strong>

                    {
                      money(
                        getVariants(
                          selected.item,
                          selected.categoryId
                        )[variantIndex]?.price ||
                        getVariants(
                          selected.item,
                          selected.categoryId
                        )[0]?.price ||
                        0
                      )
                    }

                  </strong>


                  <button
                    className="primary"
                    type="button"
                    onClick={addSelected}
                  >

                    <Plus size={16} />

                    {
                      lang === 'te'
                        ? 'నా ఆర్డర్‌కి యాడ్ చేయండి'
                        : 'Add to my order'
                    }

                  </button>

                </div>

              </div>

            </div>

          </div>

        )
      }


      {/* ===================================================
          CART / MY ORDER
          =================================================== */}

      {
        cartOpen && (

          <div
            className="overlay cart-overlay"
            onClick={() =>
              setCartOpen(false)
            }
          >

            <div
              className="order-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-title"
              onClick={event =>
                event.stopPropagation()
              }
            >

              {/* -------------------------------------------
                  ORDER HEADER
                  ------------------------------------------- */}

              <div className="order-head">

                <div>

                  <span>
                    YOUR TABLE LIST
                  </span>

                  <h2 id="order-title">
                    {
                      lang === 'te'
                        ? 'నా ఆర్డర్'
                        : 'My Order'
                    }
                  </h2>

                </div>


                <button
                  className="close"
                  type="button"
                  onClick={() =>
                    setCartOpen(false)
                  }
                  aria-label="Close"
                >

                  <X size={18} />

                </button>

              </div>


              {
                cart.length ? (

                  <>

                    {/* ---------------------------------------
                        ORDER ITEMS
                        --------------------------------------- */}

                    <div className="order-items">

                      {
                        cart.map(row => (

                          <div
                            className="order-row"
                            key={row.key}
                          >

                            <div className="order-item-copy">

                              <strong>
                                {
                                  displayName(
                                    row.item.name,
                                    lang
                                  )
                                }
                              </strong>


                              <small>
                                {
                                  row.variant.label
                                }

                                {' · '}

                                {
                                  money(
                                    row.variant.price
                                  )
                                }
                              </small>

                            </div>


                            {/* ---------------------------------
                                QUANTITY
                                --------------------------------- */}

                            <div
                              className="qty"
                              aria-label={`Quantity for ${row.item.name}`}
                            >

                              <button
                                type="button"
                                onClick={() =>
                                  changeQuantity(
                                    row.key,
                                    -1
                                  )
                                }
                                aria-label="Decrease"
                              >
                                −
                              </button>


                              <b>
                                {row.quantity}
                              </b>


                              <button
                                type="button"
                                onClick={() =>
                                  changeQuantity(
                                    row.key,
                                    1
                                  )
                                }
                                aria-label="Increase"
                              >
                                +
                              </button>

                            </div>


                            {/* ---------------------------------
                                REMOVE
                                --------------------------------- */}

                            <button
                              className="remove"
                              type="button"
                              onClick={() =>
                                removeCartItem(
                                  row.key
                                )
                              }
                              aria-label="Remove item"
                            >
                              ×
                            </button>

                          </div>

                        ))
                      }

                    </div>


                    {/* ---------------------------------------
                        TOTAL
                        --------------------------------------- */}

                    <div className="order-total">

                      <span>
                        {
                          lang === 'te'
                            ? 'మొత్తం'
                            : 'Total'
                        }
                      </span>

                      <strong>
                        {
                          money(
                            cartTotal
                          )
                        }
                      </strong>

                    </div>


                    {/* ---------------------------------------
                        ORDER ACTIONS
                        --------------------------------------- */}

                    <div className="order-actions">

                      <button
                        className="secondary"
                        type="button"
                        onClick={() =>
                          setWaiterView(
                            true
                          )
                        }
                      >
                        {
                          lang === 'te'
                            ? 'వెయిటర్ వ్యూ'
                            : 'Show waiter view'
                        }
                      </button>


                      <button
                        className="primary"
                        type="button"
                        onClick={() =>
                          setCartOpen(
                            false
                          )
                        }
                      >
                        {
                          lang === 'te'
                            ? 'పూర్తయింది'
                            : 'Done'
                        }
                      </button>

                    </div>


                    {/* ---------------------------------------
                        WAITER NOTE
                        --------------------------------------- */}

                    {
                      waiterView && (

                        <div className="waiter-note">

                          {
                            lang === 'te'
                              ? 'ఆర్డర్ చేయడానికి ఈ లిస్ట్‌ను మీ వెయిటర్‌కు చూపించండి.'
                              : 'Please show this list to your waiter to place the order.'
                          }

                        </div>

                      )
                    }

                  </>

                ) : (

                  /* -----------------------------------------
                     EMPTY ORDER
                     ----------------------------------------- */

                  <div className="empty-order">

                    <ShoppingBag size={34} />

                    <h3>
                      {
                        lang === 'te'
                          ? 'మీ ఆర్డర్ ఖాళీగా ఉంది'
                          : 'Your order is empty'
                      }
                    </h3>


                    <p>
                      {
                        lang === 'te'
                          ? 'మెనూ నుండి డిష్‌లను జోడించండి.'
                          : 'Add dishes from the menu and they will appear here.'
                      }
                    </p>


                    <button
                      className="primary"
                      type="button"
                      onClick={() =>
                        setCartOpen(
                          false
                        )
                      }
                    >
                      {
                        lang === 'te'
                          ? 'మెనూను చూడండి'
                          : 'Browse menu'
                      }
                    </button>

                  </div>

                )
              }

            </div>

          </div>

        )
      }

    </div>
  );
}


/* ===========================================================
   REACT START
   =========================================================== */

const rootElement =
  document.getElementById('root');


if (!rootElement) {
  throw new Error(
    'Chocodew: #root element was not found.'
  );
}


createRoot(rootElement).render(
  <App />
);
