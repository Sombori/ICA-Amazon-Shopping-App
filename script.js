/* ============================================================================
   Amazon Shopping App — Unified Team Application Script (script.js)
   BINF 301 Consolidated Deliverable: Home + 7 Member Features + Live API
   ============================================================================ */

(() => {
  "use strict";

  /* --------------------------------------------------------------------------
     1. Storage Keys & Constants
     -------------------------------------------------------------------------- */
  const STORAGE_KEYS = {
    cart: "ica_cart_items_v1",
    wishlist: "ica_wishlist_items_v1",
    orders: "ica_orders_v1",
    addresses: "ica_addresses_v1",
    notifications: "ica_notifications_v1",
    reviews: "ica_reviews_v1",
    currency: "ica_currency_v1",
    location: "ica_location_v1",
    ratesCache: "ica_rates_cache_v1"
  };

  const MAX_QTY = 10;
  const SHIPPING_COST_USD = 0;
  const PROMO_CODES = {
    GIU10: 0.10,
    WHITEFRIDAY: 0.15
  };

  const EXCHANGE_API_URL = "https://open.er-api.com/v6/latest/USD";
  const FALLBACK_RATES = {
    USD: 1,
    EGP: 49.50,
    EUR: 0.92,
    GBP: 0.79,
    SAR: 3.75,
    AED: 3.67
  };

  const CURRENCY_META = {
    USD: { symbol: "$", name: "US Dollar", decimals: 2, global: true },
    EGP: { symbol: "EGP ", name: "Egyptian Pound", decimals: 2, global: true },
    EUR: { symbol: "€", name: "Euro", decimals: 2, global: true },
    GBP: { symbol: "£", name: "British Pound", decimals: 2, global: true },
    SAR: { symbol: "SAR ", name: "Saudi Riyal", decimals: 2, global: true },
    AED: { symbol: "AED ", name: "UAE Dirham", decimals: 2, global: false }
  };

  const ORDER_STAGES = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Out for delivery",
    "Delivered"
  ];

  const CATEGORIES = [
    "All",
    "Electronics",
    "Mobiles",
    "Sports",
    "Stationery",
    "Beauty",
    "Grocery",
    "Toys",
    "Baby"
  ];

  const VIEW_META = {
    home: { title: "Amazon Store", subtitle: () => `Home · ${state.location}` },
    search: { title: "Search & Browse", subtitle: () => "Find deals across all categories" },
    product: { title: "Product Details", subtitle: () => getActiveProduct().category },
    cart: { title: "Shopping Cart", subtitle: () => `${getCartTotalQty()} ${pluralize(getCartTotalQty(), "item")} in bag` },
    checkout: { title: "Checkout", subtitle: () => `${getCartTotalQty()} ${pluralize(getCartTotalQty(), "item")} · Free shipping` },
    orders: { title: "Orders & Tracking", subtitle: () => `${state.orders.length} ${pluralize(state.orders.length, "order")} tracked` },
    wishlist: { title: "Wishlist", subtitle: () => `${state.wishlist.length} saved ${pluralize(state.wishlist.length, "item")}` },
    notifications: { title: "Notifications", subtitle: () => `${getUnreadNotifCount()} unread ${pluralize(getUnreadNotifCount(), "alert")}` },
    info: { title: "Account & Info", subtitle: () => "Live Exchange API · Team Directory" }
  };

  const AGE_MS = {
    min: 60 * 1000,
    hour: 60 * 60 * 1000
  };

  /* --------------------------------------------------------------------------
     2. Unified Product Catalog (Consistent Unsplash URLs + SVG Fallback)
     -------------------------------------------------------------------------- */
  const PRODUCTS = [
    {
      id: "prod-101",
      title: "Sony WH-1000XM5 Wireless Noise-Cancelling Headphones",
      category: "Electronics",
      price: 279.99,
      oldPrice: 349.99,
      discount: 20,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Angle 1", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80" },
        { label: "Angle 2", url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80" },
        { label: "Angle 3", url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Industry-leading noise cancellation with dual processors, 30-hour battery life, crystal-clear hands-free calling, and lightweight memory-foam comfort.",
      keywords: ["sony", "headphones", "wireless", "audio", "noise cancelling"]
    },
    {
      id: "p-airpods",
      title: "Airpods Pro",
      category: "Electronics",
      price: 249.99,
      oldPrice: 279.99,
      discount: 11,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Earbuds", url: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?auto=format&fit=crop&w=800&q=80" },
        { label: "Charging Case", url: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio, and MagSafe charging case with up to 30 hours of listening time.",
      keywords: ["airpods", "airpods pro", "airpods pro 2", "airpods pro 3", "earbuds", "apple"]
    },
    {
      id: "p-jordans",
      title: "Nike Air Jordans",
      category: "Sports",
      price: 149.99,
      oldPrice: 179.99,
      discount: 17,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Side View", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Classic high-traction basketball sneakers featuring responsive heel cushioning, breathable upper paneling, and durable rubber outsole support.",
      keywords: ["nike", "jordans", "shoes", "sneakers", "footwear", "sports"]
    },
    {
      id: "p-tv",
      title: "65 Inch Smart TV",
      category: "Electronics",
      price: 349.99,
      oldPrice: 449.99,
      discount: 22,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Front Display", url: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Ultra-HD 4K frameless display with HDR10+, Dolby audio support, built-in streaming apps, triple HDMI inputs, and voice-assistant remote.",
      keywords: ["tv", "smart tv", "65 inch", "4k", "screen", "home theater"]
    },
    {
      id: "p-airpods-case",
      title: "AirPods Pro Silicone Case",
      category: "Mobiles",
      price: 19.99,
      oldPrice: 24.99,
      discount: 20,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Case", url: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Shock-absorbing matte silicone protective cover compatible with AirPods Pro 2 and 3. Supports wireless charging with dust-cap seal and carabiner clip.",
      keywords: ["airpods pro 3 case", "airpods pro 2 case", "airpods case", "cover", "accessories"]
    },
    {
      id: "w-1",
      title: "Wireless Headphones",
      category: "Electronics",
      price: 89.99,
      oldPrice: 129.99,
      discount: 30,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Front", url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80" },
        { label: "Profile", url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Foldable over-ear wireless headphones with deep bass tuning, Bluetooth 5.3 multipoint pairing, USB-C fast charging, and 28-hour playback.",
      keywords: ["wireless", "headphones", "audio", "bluetooth", "offer"]
    },
    {
      id: "w-2",
      title: "Everyday Backpack",
      category: "Stationery",
      price: 49.00,
      oldPrice: 59.00,
      discount: 17,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Exterior", url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Water-resistant campus and commuter backpack with a padded 16-inch laptop sleeve, hidden passport pocket, and ergonomic breathable shoulder straps.",
      keywords: ["backpack", "bag", "laptop", "university", "stationery"]
    },
    {
      id: "w-3",
      title: "Smart Watch",
      category: "Mobiles",
      price: 129.99,
      oldPrice: 159.99,
      discount: 19,
      inStock: true,
      featured: true,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Dial View", url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Always-on AMOLED display smartwatch featuring heart-rate monitoring, GPS workout tracking, instant notifications, and 7-day battery endurance.",
      keywords: ["watch", "smart watch", "wearable", "mobiles", "fitness"]
    },
    {
      id: "w-4",
      title: "Portable Speaker",
      category: "Electronics",
      price: 39.99,
      oldPrice: 49.99,
      discount: 20,
      inStock: false,
      featured: false,
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Speaker", url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "IP67 waterproof pocket Bluetooth speaker delivering 360-degree stereo output and up to 14 hours of outdoor battery life.",
      keywords: ["speaker", "portable", "bluetooth", "audio"]
    },
    {
      id: "p-bottle",
      title: "Stainless Steel Water Bottle",
      category: "Sports",
      price: 19.60,
      oldPrice: 24.50,
      discount: 20,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Bottle", url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Double-wall vacuum-insulated 750ml bottle engineered to keep drinks icy cold for 24 hours or piping hot for 12 hours without condensation.",
      keywords: ["bottle", "water bottle", "gym", "sports", "insulated"]
    },
    {
      id: "p-lamp",
      title: "Smart LED Desk Lamp",
      category: "Stationery",
      price: 29.25,
      oldPrice: 39.00,
      discount: 25,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Lamp", url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Eye-care dimmable study lamp with 5 color temperatures, stepless touch brightness bar, adjustable aluminum arm, and built-in USB charging port.",
      keywords: ["lamp", "desk lamp", "led", "study", "stationery"]
    },
    {
      id: "p-keyboard",
      title: "Mechanical Keyboard",
      category: "Electronics",
      price: 75.65,
      oldPrice: 89.00,
      discount: 15,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Top Layout", url: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Compact 75% hot-swappable mechanical keyboard with tactile switches, aluminum frame, subtle warm backlight, and detachable braided USB-C cable.",
      keywords: ["keyboard", "mechanical", "typing", "coding", "gaming"]
    },
    {
      id: "p-skincare",
      title: "Hydrating Vitamin C Serum",
      category: "Beauty",
      price: 24.99,
      oldPrice: 29.99,
      discount: 17,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Bottle", url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Dermatologist-tested daily brightening serum infused with 15% Vitamin C and hyaluronic acid for smooth, hydrated skin.",
      keywords: ["beauty", "skincare", "serum", "vitamin c"]
    },
    {
      id: "p-coffee",
      title: "Arabica Roast Coffee Beans",
      category: "Grocery",
      price: 18.50,
      oldPrice: 22.00,
      discount: 16,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Pack", url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Single-origin medium-roast 500g whole Arabica beans with balanced notes of cocoa, toasted hazelnut, and bright citrus.",
      keywords: ["grocery", "coffee", "beans", "espresso", "drinks"]
    },
    {
      id: "p-controller",
      title: "Wireless Gaming Controller",
      category: "Toys",
      price: 54.99,
      oldPrice: 64.99,
      discount: 15,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Front", url: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Low-latency dual-mode Bluetooth/USB controller with textured grips, adaptive triggers, and rechargeable 20-hour battery.",
      keywords: ["toys", "gaming", "controller", "gamepad", "console"]
    },
    {
      id: "p-baby",
      title: "Organic Cotton Baby Care Kit",
      category: "Baby",
      price: 32.00,
      oldPrice: 39.99,
      discount: 20,
      inStock: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
      gallery: [
        { label: "Set", url: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80" }
      ],
      description:
        "Gentle hypoallergenic newborn essentials bundle featuring 100% organic cotton swaddles, washcloths, and soft wooden brush.",
      keywords: ["baby", "organic", "cotton", "infant", "gift"]
    }
  ];

  const SEARCH_SUGGESTIONS = [
    { text: "airpods pro 3", icon: "search", productId: "p-airpods" },
    { text: "airpods pro 3 case", icon: "package", productId: "p-airpods-case" },
    { text: "airpods pro 2", icon: "search", productId: "p-airpods" },
    { text: "airpods pro", icon: "headphones", productId: "p-airpods" },
    { text: "airpods pro 2 case", icon: "package", productId: "p-airpods-case" },
    { text: "sony wh-1000xm5 headphones", icon: "headphones", productId: "prod-101" },
    { text: "nike air jordans", icon: "footprints", productId: "p-jordans" },
    { text: "65 inch smart tv", icon: "tv", productId: "p-tv" },
    { text: "smart watch", icon: "watch", productId: "w-3" },
    { text: "mechanical keyboard", icon: "keyboard", productId: "p-keyboard" }
  ];

  const PAYMENT_METHODS = [
    {
      id: "pay-card",
      title: "Credit or debit card",
      subtitle: "Visa ending 4242",
      icon: "credit-card"
    },
    {
      id: "pay-cod",
      title: "Cash on delivery",
      subtitle: "Pay at the door",
      icon: "banknote"
    },
    {
      id: "pay-valu",
      title: "valu* Installments",
      subtitle: "0% interest up to 12 months",
      icon: "badge-percent"
    }
  ];

  const TEAM_DIRECTORY = [
    {
      tag: "Home Page",
      title: "Storefront & Deals Hub",
      author: "Abdelrahman Sameh · T2-19006344",
      description: "Quick search bar, Cairo delivery selector, White Friday valu* banners, and 8-category showcase.",
      icon: "home",
      view: "home"
    },
    {
      tag: "Feature 1",
      title: "Search & Browse",
      author: "Abdelrahman Sameh · T2-19006344",
      description: "Live instant suggestions (AirPods Pro lineup), category filtering, sorting, and empty-state recovery.",
      icon: "search",
      view: "search"
    },
    {
      tag: "Feature 2",
      title: "Product Details & Reviews",
      author: "Mahmoud Kalash · T8-19005706",
      description: "Multi-angle gallery, live currency conversion API, stock toggle simulator, and customer review form.",
      icon: "tag",
      view: "product"
    },
    {
      tag: "Feature 3",
      title: "Shopping Cart",
      author: "Adam Mohamed · T5-19004861",
      description: "Quantity steppers (1–10), item deletion, promo code support, persisted totals, and sample restore.",
      icon: "shopping-cart",
      view: "cart"
    },
    {
      tag: "Feature 4",
      title: "Checkout & Payment",
      author: "Abdulrahman Izazi · T7-19008996",
      description: "Selectable delivery addresses with add-new form, payment method selector, and live order placement.",
      icon: "credit-card",
      view: "checkout"
    },
    {
      tag: "Feature 5",
      title: "Orders & Tracking",
      author: "Abdelrahman Ghazal · T5-19004556",
      description: "Order [19-4556] five-stage delivery timeline, GIU shipping address card, items breakdown, and step stepper.",
      icon: "package-check",
      view: "orders"
    },
    {
      tag: "Feature 6",
      title: "Wishlist",
      author: "Saeed Ahmed · T7-19004293",
      description: "Stock status badges, out-of-stock guard, one-tap Move to Cart, filter dropdown, and restore defaults.",
      icon: "heart",
      view: "wishlist"
    },
    {
      tag: "Feature 7",
      title: "Notifications Center",
      author: "Omar Gohar · T7-19008090",
      description: "All/Orders/Offers chip filters, unread dot counters, deep links to offers/orders, and live demo triggers.",
      icon: "bell",
      view: "notifications"
    }
  ];

  /* --------------------------------------------------------------------------
     3. Default Seeds (Preserving Every Teammate's Original Sample Content)
     -------------------------------------------------------------------------- */
  function createDefaultCart() {
    return ["p-airpods", "p-jordans", "p-tv"].map((id) => {
      const p = findProduct(id);
      return {
        id: p.id,
        title: p.title,
        price: p.price,
        qty: 1,
        image: p.image
      };
    });
  }

  function createDefaultWishlist() {
    return ["w-1", "w-2", "w-3", "w-4"].map((id) => {
      const p = findProduct(id);
      return {
        id: p.id,
        title: p.title,
        price: p.price,
        inStock: p.inStock,
        image: p.image
      };
    });
  }

  function createDefaultAddresses() {
    return [
      {
        id: "addr-home",
        label: "Home",
        lines: ["12 Tahrir St, Cairo", "Cairo Governorate, Egypt"],
        phone: "01012345678"
      },
      {
        id: "addr-work",
        label: "Work",
        lines: ["5 Nile Corniche, Giza", "Giza Governorate, Egypt"],
        phone: "01098765432"
      },
      {
        id: "addr-giu",
        label: "GIU Campus",
        lines: [
          "Administrative Capital, Regional Ring Rd, Cairo Governorate 4824208",
          "German International University"
        ],
        phone: "01123456789"
      }
    ];
  }

  function createDefaultOrders() {
    const items = createDefaultCart();
    return [
      {
        id: "ord-19-4556",
        code: "[19-4556]",
        placedDate: "9/11/2026",
        estDelivery: "13/11/2026",
        stage: 2,
        stepDates: ["9/11/2026", "9/11/2026", "10/11/2026", "12/11/2026", "13/11/2026"],
        paymentLabel: "Visa ending 4242",
        addressLines: [
          "Administrative Capital, Regional Ring Rd, Cairo Governorate Desert, Cairo Governorate 4824208",
          "German International University",
          "Cairo, New Administrative Capital, Egypt",
          "Phone Number: 01123456789"
        ],
        items,
        subtotal: 749.97,
        discount: 0,
        shipping: 0,
        total: 749.97
      }
    ];
  }

  function createDefaultNotifications() {
    const now = Date.now();
    return [
      {
        id: 1,
        type: "offer",
        title: "Price drop",
        productId: "w-1",
        unread: true,
        at: now - 12 * AGE_MS.min
      },
      {
        id: 2,
        type: "order",
        title: "Order shipped",
        text: "Order [19-4556] is on its way. Estimated delivery: 13/11/2026.",
        orderId: "ord-19-4556",
        unread: true,
        at: now - 3 * AGE_MS.hour
      },
      {
        id: 3,
        type: "order",
        title: "Order confirmed",
        text: "Thanks! Order [19-4556] was placed successfully.",
        orderId: "ord-19-4556",
        unread: false,
        at: now - 26 * AGE_MS.hour
      }
    ];
  }

  function createDefaultReviews() {
    return {
      "prod-101": [
        {
          name: "Sarah M.",
          rating: 5,
          comment: "Amazing sound quality and blocks out all noise while studying.",
          date: "2 days ago"
        },
        {
          name: "Omar K.",
          rating: 4,
          comment: "Super comfortable ear pads and battery lasts all week.",
          date: "1 week ago"
        }
      ],
      "p-airpods": [
        {
          name: "Youssef H.",
          rating: 5,
          comment: "Instant pairing and noise cancellation works great on the campus bus.",
          date: "4 days ago"
        }
      ],
      "p-jordans": [
        {
          name: "Karim A.",
          rating: 5,
          comment: "True to size, crisp finish, and fast free shipping to New Cairo.",
          date: "5 days ago"
        }
      ],
      "p-tv": [
        {
          name: "Nour E.",
          rating: 4,
          comment: "Sharp 4K colors and effortless setup with streaming apps.",
          date: "1 week ago"
        }
      ]
    };
  }

  /* --------------------------------------------------------------------------
     4. Safe Storage & State Hydration
     -------------------------------------------------------------------------- */
    function readStorage(key, fallbackFn) {
    const getFallback = () => (typeof fallbackFn === "function" ? fallbackFn() : fallbackFn);
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return getFallback();
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : getFallback();
    } catch {
      return getFallback();
    }
  }


  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Ignore storage quota or private-mode errors */
    }
  }

  function hydrateCart() {
    const raw = readStorage(STORAGE_KEYS.cart, null);
    if (raw === null) {
      const seed = createDefaultCart();
      writeStorage(STORAGE_KEYS.cart, seed);
      return seed;
    }
    if (!Array.isArray(raw)) return createDefaultCart();
    if (raw.length === 1 && raw[0].id === "c-init") {
      const seed = createDefaultCart();
      writeStorage(STORAGE_KEYS.cart, seed);
      return seed;
    }
    return raw.map((item) => {
      const catalog = findProduct(String(item.id));
      return {
        id: String(item.id),
        title: String(item.title || item.name || (catalog ? catalog.title : "Product")),
        price: Number.isFinite(Number(item.price)) ? Number(item.price) : (catalog ? catalog.price : 0),
        qty: Math.min(MAX_QTY, Math.max(1, parseInt(item.qty ?? item.quantity ?? 1, 10) || 1)),
        image: item.image && !item.image.startsWith("images/")
          ? item.image
          : (catalog ? catalog.image : "")
      };
    });
  }

  function hydrateWishlist() {
    const raw = readStorage(STORAGE_KEYS.wishlist, null);
    if (raw === null) {
      const seed = createDefaultWishlist();
      writeStorage(STORAGE_KEYS.wishlist, seed);
      return seed;
    }
    if (!Array.isArray(raw)) return createDefaultWishlist();
    return raw.map((item) => {
      const catalog = findProduct(String(item.id));
      const hasLegacyPlaceholder = typeof item.image === "string" && item.image.includes("via.placeholder.com");
      return {
        id: String(item.id),
        title: String(item.title || item.name || (catalog ? catalog.title : "Saved Item")),
        price: Number.isFinite(Number(item.price)) ? Number(item.price) : (catalog ? catalog.price : 0),
        inStock: item.inStock !== false,
        image: item.image && !hasLegacyPlaceholder ? item.image : (catalog ? catalog.image : "")
      };
    });
  }

  const cachedRatesObj = readStorage(STORAGE_KEYS.ratesCache, null);
  const initialOrders = (() => {
    const stored = readStorage(STORAGE_KEYS.orders, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    const seed = createDefaultOrders();
    writeStorage(STORAGE_KEYS.orders, seed);
    return seed;
  })();

  const initialAddresses = (() => {
    const stored = readStorage(STORAGE_KEYS.addresses, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    const seed = createDefaultAddresses();
    writeStorage(STORAGE_KEYS.addresses, seed);
    return seed;
  })();

  const initialNotifications = (() => {
    const stored = readStorage(STORAGE_KEYS.notifications, null);
    if (Array.isArray(stored)) return stored;
    const seed = createDefaultNotifications();
    writeStorage(STORAGE_KEYS.notifications, seed);
    return seed;
  })();

  const state = {
    currentView: "home",
    history: [],
    location: readStorage(STORAGE_KEYS.location, () => "New Cairo City"),
    currency: readStorage(STORAGE_KEYS.currency, () => "USD"),
    rates: (cachedRatesObj && cachedRatesObj.rates) ? { ...FALLBACK_RATES, ...cachedRatesObj.rates } : { ...FALLBACK_RATES },
    ratesUpdatedAt: cachedRatesObj && cachedRatesObj.updatedAt ? cachedRatesObj.updatedAt : "",
    ratesSource: "loading", // "loading" | "live" | "fallback"
    searchQuery: "",
    searchCategory: "All",
    searchSort: "featured",
    searchNote: "",
    activeProductId: "prod-101",
    activeImageIndex: 0,
    simulatedOutOfStock: false,
    cart: hydrateCart(),
    promoCode: "",
    addresses: initialAddresses,
    selectedAddressId: initialAddresses[0].id,
    selectedPaymentId: PAYMENT_METHODS[0].id,
    orders: initialOrders,
    selectedOrderId: initialOrders[0].id,
    demoOrderCounter: 0,
    wishlist: hydrateWishlist(),
    wishlistFilter: "all",
    notifications: initialNotifications,
    notifFilter: "all",
    reviewsByProduct: readStorage(STORAGE_KEYS.reviews, createDefaultReviews)
  };

  if (!CURRENCY_META[state.currency] || !CURRENCY_META[state.currency].global) {
    state.currency = "USD";
  }

  let toastTimer = null;
  let pdFeedbackTimer = null;

  /* --------------------------------------------------------------------------
     5. Utility Helpers
     -------------------------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);

  function findProduct(id) {
    return PRODUCTS.find((p) => p.id === id) || null;
  }

  function getActiveProduct() {
    return findProduct(state.activeProductId) || PRODUCTS[0];
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pluralize(count, singular, plural = `${singular}s`) {
    return count === 1 ? singular : plural;
  }

  function formatMoney(usdAmount, currencyCode = state.currency) {
    const code = CURRENCY_META[currencyCode] ? currencyCode : "USD";
    const meta = CURRENCY_META[code];
    const rate = Number(state.rates[code]) || FALLBACK_RATES[code] || 1;
    const converted = Number(usdAmount || 0) * rate;
    return `${meta.symbol}${converted.toLocaleString("en-US", {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals
    })}`;
  }

  function formatDateShort(date) {
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  function addDays(date, days) {
    const next = new Date(date.getTime());
    next.setDate(next.getDate() + days);
    return next;
  }

  function timeAgo(timestamp) {
    const diffMin = Math.max(0, Math.round((Date.now() - timestamp) / AGE_MS.min));
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.round(diffHr / 24)}d ago`;
  }

  function buildFallbackSvg(label) {
    const clean = String(label || "Product").slice(0, 22).replace(/[<>&"']/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#E5E7EB"/>
      <rect x="150" y="130" width="100" height="92" rx="16" fill="#CBD5E1"/>
      <path d="M174 130v-12a26 26 0 0 1 52 0v12" fill="none" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
      <text x="200" y="268" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="600" fill="#475569">${clean}</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function getProductImage(productOrItem) {
    if (productOrItem && productOrItem.image) return productOrItem.image;
    return buildFallbackSvg(productOrItem ? productOrItem.title : "Product");
  }

  function getProductReviews(productId) {
    const list = state.reviewsByProduct[productId];
    if (Array.isArray(list) && list.length > 0) return list;
    return [
      {
        name: "Verified Buyer",
        rating: 5,
        comment: "Great quality, accurate description, and smooth delivery experience.",
        date: "2 weeks ago"
      }
    ];
  }

  function getProductRatingStats(productId) {
    const list = getProductReviews(productId);
    const total = list.reduce((sum, rev) => sum + Number(rev.rating || 5), 0);
    return {
      average: (total / list.length).toFixed(1),
      count: list.length
    };
  }

  function renderStarsHTML(ratingNumber) {
    const filledCount = Math.round(Number(ratingNumber) || 0);
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<i data-lucide="star" class="${i <= filledCount ? "star-filled" : "star-empty"}" aria-hidden="true"></i>`;
    }
    return html;
  }

  function getCartTotalQty() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountRate = PROMO_CODES[state.promoCode] || 0;
    const discount = subtotal * discountRate;
    const shipping = state.cart.length > 0 ? SHIPPING_COST_USD : 0;
    const total = Math.max(0, subtotal - discount + shipping);
    return { subtotal, discountRate, discount, shipping, total };
  }

  function getUnreadNotifCount() {
    return state.notifications.filter((n) => n.unread).length;
  }

  function isInWishlist(productId) {
    return state.wishlist.some((item) => item.id === productId);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function showToast(message) {
    const toast = $("globalToast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      toast.hidden = true;
    }, 2800);
  }

  function showProductFeedback(message, type = "success") {
    const el = $("pdFeedbackMsg");
    if (!el) return;
    el.className = `alert-banner alert-${type}`;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(pdFeedbackTimer);
    pdFeedbackTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     6. Global Navigation, History & Mobile Drawer
     -------------------------------------------------------------------------- */
  function openDrawer() {
    const drawer = $("navDrawer");
    const backdrop = $("drawerBackdrop");
    const menuBtn = $("menuToggleBtn");
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
  }

  function closeDrawer() {
    const drawer = $("navDrawer");
    const backdrop = $("drawerBackdrop");
    const menuBtn = $("menuToggleBtn");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  }

  function updateHeaderBar() {
    const meta = VIEW_META[state.currentView] || VIEW_META.home;
    const titleEl = $("headerTitle");
    const subEl = $("headerSubtitle");
    const backBtn = $("globalBackBtn");
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle();
    if (backBtn) {
      backBtn.hidden = state.currentView === "home";
    }
  }

  function updateNavActiveStates() {
    const targets = document.querySelectorAll(".side-link[data-nav], .bottom-nav-btn[data-nav]");
    targets.forEach((btn) => {
      const targetView = btn.dataset.nav;
      const isDirectMatch = targetView === state.currentView;
      const isBottomSubMatch =
        btn.classList.contains("bottom-nav-btn") &&
        ((state.currentView === "product" && targetView === "search") ||
          (state.currentView === "checkout" && targetView === "cart") ||
          ((state.currentView === "wishlist" || state.currentView === "notifications") && targetView === "info"));

      const active = isDirectMatch || isBottomSubMatch;
      btn.classList.toggle("active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function updateBadges() {
    const counts = {
      cart: getCartTotalQty(),
      wishlist: state.wishlist.length,
      notifications: getUnreadNotifCount()
    };

    document.querySelectorAll("[data-badge]").forEach((badge) => {
      const key = badge.dataset.badge;
      const value = counts[key] ?? 0;
      badge.textContent = value > 99 ? "99+" : String(value);
      if (badge.classList.contains("icon-badge")) {
        badge.hidden = value === 0;
      }
    });

    const statCart = $("statCartCount");
    const statWish = $("statWishlistCount");
    const statOrders = $("statOrdersCount");
    const statAlerts = $("statAlertsCount");
    if (statCart) statCart.textContent = String(counts.cart);
    if (statWish) statWish.textContent = String(counts.wishlist);
    if (statOrders) statOrders.textContent = String(state.orders.length);
    if (statAlerts) statAlerts.textContent = String(counts.notifications);
  }

  function navigateTo(viewName, options = {}) {
    if (!VIEW_META[viewName]) viewName = "home";

    const { pushHistory = true, category = null, query = null, scrollTop = true } = options;

    if (pushHistory && state.currentView !== viewName) {
      state.history.push(state.currentView);
      if (state.history.length > 25) state.history.shift();
    }

    if (category !== null && CATEGORIES.includes(category)) {
      state.searchCategory = category;
    }
    if (query !== null) {
      state.searchQuery = query;
      const input = $("mainSearchInput");
      if (input) input.value = query;
    }

    state.currentView = viewName;
    closeDrawer();
    closeLocationPicker();

    document.querySelectorAll(".view[data-view]").forEach((section) => {
      const isActive = section.dataset.view === viewName;
      section.hidden = !isActive;
      section.classList.toggle("active", isActive);
    });

    renderView(viewName);
    updateHeaderBar();
    updateNavActiveStates();
    updateBadges();
    refreshIcons();

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      const main = $("mainContent");
      if (main) main.scrollTop = 0;
    }
  }

  function goBack() {
    if (state.history.length > 0) {
      const previous = state.history.pop();
      navigateTo(previous, { pushHistory: false });
    } else if (state.currentView !== "home") {
      navigateTo("home", { pushHistory: false });
    }
  }

  function openProduct(productId) {
    const product = findProduct(productId);
    if (!product) {
      showToast("Product unavailable.");
      return;
    }
    state.activeProductId = product.id;
    state.activeImageIndex = 0;
    state.simulatedOutOfStock = !product.inStock;
    const feedback = $("pdFeedbackMsg");
    if (feedback) feedback.hidden = true;
    navigateTo("product");
  }

  /* --------------------------------------------------------------------------
     7. Live Public REST API — Open ExchangeRate API (Lab 10)
     -------------------------------------------------------------------------- */
  function syncCurrencySelects() {
    ["headerCurrencySelect", "drawerCurrencySelect", "homeCurrencySelect", "pdCurrencySelect"].forEach((id) => {
      const select = $(id);
      if (select) select.value = state.currency;
    });
  }

  function setCurrency(nextCurrency) {
    if (!CURRENCY_META[nextCurrency] || !CURRENCY_META[nextCurrency].global) return;
    state.currency = nextCurrency;
    writeStorage(STORAGE_KEYS.currency, state.currency);
    syncCurrencySelects();
    renderCurrencyWidgets();
    renderView(state.currentView);
    refreshIcons();
    showToast(`Prices switched to ${state.currency}`);
  }

  function setRefreshSpinning(isSpinning) {
    ["homeRateRefreshBtn", "pdRefreshRateBtn", "apiDashboardRefreshBtn"].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.disabled = isSpinning;
      btn.classList.toggle("is-spinning", isSpinning);
    });
  }

  async function fetchLiveExchangeRates(userTriggered = false) {
    state.ratesSource = "loading";
    setRefreshSpinning(true);
    renderCurrencyWidgets();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(EXCHANGE_API_URL, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data || data.result !== "success" || !data.rates) {
        throw new Error("Unexpected exchange rate API payload");
      }

      const picked = {};
      Object.keys(CURRENCY_META).forEach((code) => {
        if (Number.isFinite(Number(data.rates[code]))) {
          picked[code] = Number(data.rates[code]);
        }
      });

      state.rates = { ...FALLBACK_RATES, ...picked, USD: 1 };
      state.ratesUpdatedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      state.ratesSource = "live";
      writeStorage(STORAGE_KEYS.ratesCache, {
        rates: state.rates,
        updatedAt: state.ratesUpdatedAt
      });

      if (userTriggered) {
        showToast("Live exchange rates refreshed");
      }
    } catch {
      state.ratesSource = "fallback";
      if (!state.ratesUpdatedAt) {
        state.ratesUpdatedAt = "Cached default";
      }
      if (userTriggered) {
        showToast("Unable to reach API — using fallback rates");
      }
    } finally {
      setRefreshSpinning(false);
      renderCurrencyWidgets();
      renderView(state.currentView);
      refreshIcons();
    }
  }

  function updateRateCalculator() {
    const amountInput = $("calcAmountInput");
    const targetSelect = $("calcTargetSelect");
    const output = $("calcResultValue");
    if (!amountInput || !targetSelect || !output) return;
    const raw = parseFloat(amountInput.value);
    const amount = Number.isFinite(raw) && raw >= 0 ? raw : 0;
    output.textContent = formatMoney(amount, targetSelect.value);
  }

  function renderCurrencyWidgets() {
    syncCurrencySelects();

    const statusText =
      state.ratesSource === "loading"
        ? "Fetching live USD rates…"
        : state.ratesSource === "live"
          ? `Live rate · Updated ${state.ratesUpdatedAt}`
          : "Offline · Using cached fallback rates";

    const homeStatus = $("homeRateStatus");
    const pdStatus = $("pdApiStatus");
    const dashStatus = $("apiDashboardStatus");
    const dashUpdated = $("apiDashboardUpdated");
    const errorBox = $("apiErrorBox");

    if (homeStatus) homeStatus.textContent = statusText;
    if (pdStatus) {
      pdStatus.textContent =
        state.currency === "USD"
          ? statusText
          : `1 USD = ${formatMoney(1, state.currency)} · ${statusText}`;
    }
    if (dashStatus) {
      dashStatus.textContent =
        state.ratesSource === "loading"
          ? "Loading latest rates from open.er-api.com…"
          : state.ratesSource === "live"
            ? "Connected to live Open ExchangeRate REST API (Base: 1 USD)"
            : "Live endpoint unreachable — displaying fallback rates";
    }
    if (dashUpdated) {
      dashUpdated.textContent = state.ratesUpdatedAt ? `Last synced: ${state.ratesUpdatedAt}` : "";
    }
    if (errorBox) {
      errorBox.hidden = state.ratesSource !== "fallback";
    }

    const homePills = $("homeRatePills");
    if (homePills) {
      const codes = ["USD", "EGP", "EUR", "GBP", "SAR"];
      homePills.innerHTML = codes
        .map((code) => {
          const active = code === state.currency ? "active" : "";
          const rateVal = (state.rates[code] || FALLBACK_RATES[code]).toFixed(2);
          return `
            <button type="button" class="rate-pill ${active}" data-set-currency="${code}">
              <strong>${code}</strong>
              <span>${code === "USD" ? "1.00 base" : `${rateVal} / $`}</span>
            </button>
          `;
        })
        .join("");
    }

    const ratesGrid = $("apiRatesGrid");
    if (ratesGrid) {
      if (state.ratesSource === "loading" && !state.ratesUpdatedAt) {
        ratesGrid.innerHTML = Array.from({ length: 6 })
          .map(() => `<div class="rate-card rate-card-loading" aria-hidden="true">Loading…</div>`)
          .join("");
      } else {
        ratesGrid.innerHTML = Object.entries(CURRENCY_META)
          .map(([code, meta]) => {
            const val = (state.rates[code] || FALLBACK_RATES[code]).toFixed(2);
            const active = code === state.currency ? "active" : "";
            const hint = meta.global ? "Tap to apply store-wide" : "Tap to load converter";
            return `
              <button type="button" class="rate-card ${active}" data-rate-card="${code}">
                <span class="rate-card-code">${code}</span>
                <span class="rate-card-name">${meta.name}</span>
                <strong class="rate-card-value">${meta.symbol}${val}</strong>
                <span class="rate-card-sub">${hint}</span>
              </button>
            `;
          })
          .join("");
      }
    }

    updateRateCalculator();
  }

  /* --------------------------------------------------------------------------
     8. Shared Product Card Builder
     -------------------------------------------------------------------------- */
  function buildProductCardHTML(product) {
    const rating = getProductRatingStats(product.id);
    const saved = isInWishlist(product.id);
    const stockClass = product.inStock ? "in-stock" : "out-of-stock";
    const stockText = product.inStock ? "In Stock" : "Out of Stock";

    return `
      <article class="product-card" data-product-id="${escapeHTML(product.id)}">
        <div class="product-card-media">
          ${product.discount > 0 ? `<span class="product-card-badge">${product.discount}% OFF</span>` : ""}
          <button
            type="button"
            class="product-card-wishlist ${saved ? "saved" : ""}"
            data-toggle-wishlist="${escapeHTML(product.id)}"
            aria-label="${saved ? "Remove from wishlist" : "Save to wishlist"}"
          >
            <i data-lucide="heart" aria-hidden="true"></i>
          </button>
          <button type="button" class="media-click-area" data-open-product="${escapeHTML(product.id)}" aria-label="View ${escapeHTML(product.title)}">
            <img src="${escapeHTML(getProductImage(product))}" alt="${escapeHTML(product.title)}" loading="lazy" />
          </button>
        </div>
        <div class="product-card-body">
          <span class="product-card-cat">${escapeHTML(product.category)}</span>
          <button type="button" class="product-card-title" data-open-product="${escapeHTML(product.id)}">
            ${escapeHTML(product.title)}
          </button>
          <div class="product-card-rating">
            <span class="rating-stars" aria-hidden="true">${renderStarsHTML(rating.average)}</span>
            <span>${rating.average}</span>
            <span class="muted-text">(${rating.count})</span>
          </div>
          <div class="product-card-pricing">
            <strong class="product-card-price">${formatMoney(product.price)}</strong>
            ${product.oldPrice > product.price ? `<s class="old-price">${formatMoney(product.oldPrice)}</s>` : ""}
          </div>
          <div class="product-card-footer">
            <span class="status-dot ${stockClass}">${stockText}</span>
            <button
              type="button"
              class="btn-primary btn-sm"
              data-quick-add="${escapeHTML(product.id)}"
              ${product.inStock ? "" : "disabled"}
            >
              <i data-lucide="plus" aria-hidden="true"></i>
              <span>${product.inStock ? "Add" : "Sold out"}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* --------------------------------------------------------------------------
     9. Shared Mutations (Cart, Wishlist, Notifications, Orders)
     -------------------------------------------------------------------------- */
  function saveCart() {
    writeStorage(STORAGE_KEYS.cart, state.cart);
  }

  function addToCart(product, qty = 1, silent = false) {
    if (!product) return false;
    if (product.inStock === false) {
      if (!silent) showToast("This item is currently out of stock.");
      return false;
    }

    const existing = state.cart.find((item) => item.id === product.id);
    if (existing) {
      if (existing.qty >= MAX_QTY) {
        if (!silent) showToast(`Maximum quantity (${MAX_QTY}) reached for ${product.title}.`);
        return false;
      }
      existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    } else {
      state.cart.push({
        id: product.id,
        title: product.title,
        price: Number(product.price),
        qty: Math.min(MAX_QTY, Math.max(1, qty)),
        image: getProductImage(product)
      });
    }

    saveCart();
    updateBadges();
    if (state.currentView === "cart") renderCartView();
    if (state.currentView === "checkout") renderCheckoutView();
    updateHeaderBar();
    if (!silent) showToast(`Added "${product.title}" to cart`);
    return true;
  }

  function updateCartQty(productId, delta) {
    const item = state.cart.find((entry) => entry.id === productId);
    if (!item) return;
    item.qty = Math.min(MAX_QTY, Math.max(1, item.qty + delta));
    saveCart();
    renderCartView();
    updateBadges();
    updateHeaderBar();
    refreshIcons();
  }

  function removeFromCart(productId) {
    const target = state.cart.find((entry) => entry.id === productId);
    state.cart = state.cart.filter((entry) => entry.id !== productId);
    if (state.cart.length === 0) state.promoCode = "";
    saveCart();
    renderCartView();
    updateBadges();
    updateHeaderBar();
    refreshIcons();
    if (target) showToast(`Removed "${target.title}" from cart`);
  }

  function saveWishlist() {
    writeStorage(STORAGE_KEYS.wishlist, state.wishlist);
  }

  function toggleWishlist(productId) {
    const exists = state.wishlist.find((item) => item.id === productId);
    if (exists) {
      state.wishlist = state.wishlist.filter((item) => item.id !== productId);
      saveWishlist();
      updateBadges();
      renderView(state.currentView);
      refreshIcons();
      showToast(`Removed "${exists.title}" from wishlist`);
      return false;
    }

    const product = findProduct(productId);
    if (!product) return false;
    state.wishlist.unshift({
      id: product.id,
      title: product.title,
      price: product.price,
      inStock: product.inStock,
      image: product.image
    });
    saveWishlist();
    updateBadges();
    renderView(state.currentView);
    refreshIcons();
    showToast(`Saved "${product.title}" to wishlist`);
    return true;
  }

  function moveWishlistItemToCart(productId) {
    const item = state.wishlist.find((entry) => entry.id === productId);
    if (!item) return;
    if (!item.inStock) {
      showToast("This item is currently out of stock.");
      return;
    }
    const added = addToCart(item, 1, true);
    if (!added) return;
    state.wishlist = state.wishlist.filter((entry) => entry.id !== productId);
    saveWishlist();
    renderWishlistView();
    updateBadges();
    updateHeaderBar();
    refreshIcons();
    showToast(`Moved "${item.title}" to cart`);
  }

  function pushNotification(payload) {
    const nextId = state.notifications.reduce((max, n) => Math.max(max, Number(n.id) || 0), 10) + 1;
    const entry = {
      id: nextId,
      unread: true,
      at: Date.now(),
      ...payload
    };
    state.notifications.unshift(entry);
    writeStorage(STORAGE_KEYS.notifications, state.notifications);
    updateBadges();
    if (state.currentView === "notifications") {
      renderNotificationsView(entry.id);
      updateHeaderBar();
      refreshIcons();
    }
    return entry;
  }

  function createOrderRecord({ code, items, subtotal, discount, shipping, total, addressLines, paymentLabel }) {
    const now = new Date();
    const stepDates = [
      formatDateShort(now),
      formatDateShort(now),
      formatDateShort(addDays(now, 1)),
      formatDateShort(addDays(now, 3)),
      formatDateShort(addDays(now, 4))
    ];
    const order = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      code,
      placedDate: stepDates[0],
      estDelivery: stepDates[4],
      stage: 0,
      stepDates,
      paymentLabel,
      addressLines,
      items: items.map((i) => ({ ...i })),
      subtotal,
      discount,
      shipping,
      total
    };
    state.orders.unshift(order);
    state.selectedOrderId = order.id;
    writeStorage(STORAGE_KEYS.orders, state.orders);
    return order;
  }

  function advanceOrderStage(orderId) {
    const order = state.orders.find((o) => o.id === orderId) || state.orders[0];
    if (!order) {
      showToast("Place an order first to see status updates.");
      return null;
    }
    if (order.stage >= ORDER_STAGES.length - 1) {
      showToast(`Order ${order.code} is already delivered.`);
      return null;
    }

    order.stage += 1;
    const stageName = ORDER_STAGES[order.stage];
    const isDelivered = stageName === "Delivered";
    writeStorage(STORAGE_KEYS.orders, state.orders);

    pushNotification({
      type: "order",
      orderId: order.id,
      title: isDelivered ? "Order delivered" : "Order update",
      text: isDelivered
        ? `Order ${order.code} was delivered. Enjoy your purchase!`
        : `Order ${order.code} status updated to: ${stageName}.`
    });

    if (state.currentView === "orders") {
      renderOrdersView();
      refreshIcons();
    }
    showToast(`Order ${order.code}: ${stageName}`);
    return order;
  }

  /* --------------------------------------------------------------------------
     10. View Renderers
     -------------------------------------------------------------------------- */
  function renderView(viewName) {
    switch (viewName) {
      case "home":
        renderHomeView();
        break;
      case "search":
        renderSearchView();
        break;
      case "product":
        renderProductView();
        break;
      case "cart":
        renderCartView();
        break;
      case "checkout":
        renderCheckoutView();
        break;
      case "orders":
        renderOrdersView();
        break;
      case "wishlist":
        renderWishlistView();
        break;
      case "notifications":
        renderNotificationsView();
        break;
      case "info":
        renderInfoView();
        break;
      default:
        renderHomeView();
    }
  }

  /* --- Home View (Abdelrahman Sameh · T2-19006344) --- */
  function closeLocationPicker() {
    const picker = $("locationPicker");
    const btn = $("locationBtn");
    if (picker) picker.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function renderHomeView() {
    const locLabel = $("locationLabel");
    if (locLabel) locLabel.textContent = `Delivering to ${state.location}`;

    document.querySelectorAll("#locationPicker .chip[data-location]").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.location === state.location);
    });

    const grid = $("homeFeaturedGrid");
    if (grid) {
      const featured = PRODUCTS.filter((p) => p.featured);
      grid.innerHTML = featured.map(buildProductCardHTML).join("");
    }
  }

  /* --- Feature 1: Search & Browse (Abdelrahman Sameh · T2-19006344) --- */
  function renderSearchView() {
    const input = $("mainSearchInput");
    const clearBtn = $("clearSearchBtn");
    const noteEl = $("searchResultNote");
    const pillsEl = $("searchCategoryPills");
    const sortEl = $("searchSortSelect");
    const sugSection = $("searchSuggestionsSection");
    const sugList = $("searchSuggestionsList");
    const grid = $("searchResultsGrid");
    const countEl = $("searchResultsCount");
    const emptyEl = $("searchEmptyState");

    if (input && input.value !== state.searchQuery) {
      input.value = state.searchQuery;
    }
    if (clearBtn) {
      clearBtn.hidden = state.searchQuery.trim().length === 0;
    }
    if (sortEl) {
      sortEl.value = state.searchSort;
    }
    if (noteEl) {
      noteEl.hidden = !state.searchNote;
      noteEl.textContent = state.searchNote;
    }

    if (pillsEl) {
      pillsEl.innerHTML = CATEGORIES.map((cat) => `
        <button type="button" class="chip ${cat === state.searchCategory ? "active" : ""}" data-search-cat="${escapeHTML(cat)}">
          ${escapeHTML(cat)}
        </button>
      `).join("");
    }

    const q = state.searchQuery.trim().toLowerCase();

    const matchingSuggestions = SEARCH_SUGGESTIONS.filter((s) =>
      q ? s.text.toLowerCase().includes(q) : true
    ).slice(0, q ? 6 : 5);

    if (sugSection && sugList) {
      sugSection.hidden = matchingSuggestions.length === 0;
      sugList.innerHTML = matchingSuggestions
        .map(
          (s) => `
            <button type="button" class="suggestion-btn" data-suggestion="${escapeHTML(s.text)}">
              <i data-lucide="${escapeHTML(s.icon)}" class="suggestion-icon" aria-hidden="true"></i>
              <span class="suggestion-label">${escapeHTML(s.text)}</span>
              <i data-lucide="arrow-up-left" class="suggestion-arrow" aria-hidden="true"></i>
            </button>
          `
        )
        .join("");
    }

    let matches = PRODUCTS.filter((p) => {
      const catOk = state.searchCategory === "All" || p.category === state.searchCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = `${p.title} ${p.category} ${p.description} ${(p.keywords || []).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });

    if (state.searchSort === "price-asc") {
      matches = [...matches].sort((a, b) => a.price - b.price);
    } else if (state.searchSort === "price-desc") {
      matches = [...matches].sort((a, b) => b.price - a.price);
    } else if (state.searchSort === "rating-desc") {
      matches = [...matches].sort(
        (a, b) => Number(getProductRatingStats(b.id).average) - Number(getProductRatingStats(a.id).average)
      );
    }

    if (countEl) {
      countEl.textContent = `${matches.length} ${pluralize(matches.length, "item")}`;
    }

    if (grid && emptyEl) {
      if (matches.length === 0) {
        grid.innerHTML = "";
        emptyEl.hidden = false;
      } else {
        emptyEl.hidden = true;
        grid.innerHTML = matches.map(buildProductCardHTML).join("");
      }
    }
  }

  /* --- Feature 2: Product Details (Mahmoud Kalash · T8-19005706) --- */
  function renderProductView() {
    const product = getActiveProduct();
    const gallery = product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ label: "Main", url: getProductImage(product) }];

    if (state.activeImageIndex >= gallery.length) state.activeImageIndex = 0;

    const switcher = $("productQuickSwitch");
    if (switcher) {
      const quickIds = ["prod-101", "p-airpods", "p-jordans", "p-tv", "w-3", "p-keyboard"];
      if (!quickIds.includes(product.id)) quickIds.unshift(product.id);
      switcher.innerHTML = quickIds
        .map((id) => findProduct(id))
        .filter(Boolean)
        .map((p) => `
          <button type="button" class="chip ${p.id === product.id ? "active" : ""}" data-open-product="${escapeHTML(p.id)}">
            ${escapeHTML(p.title.length > 22 ? `${p.title.slice(0, 22)}…` : p.title)}
          </button>
        `)
        .join("");
    }

    const dealBadge = $("pdDealBadge");
    if (dealBadge) {
      dealBadge.hidden = !(product.discount > 0);
      dealBadge.textContent = `${product.discount}% OFF`;
    }

    const mainImg = $("pdMainImg");
    if (mainImg) {
      delete mainImg.dataset.fallbackApplied;
      mainImg.src = gallery[state.activeImageIndex].url;
      mainImg.alt = product.title;
    }

    const thumbRow = $("pdThumbnailRow");
    if (thumbRow) {
      thumbRow.innerHTML = gallery
        .map(
          (item, index) => `
            <button type="button" class="thumb-btn ${index === state.activeImageIndex ? "active" : ""}" data-thumb-index="${index}">
              <img src="${escapeHTML(item.url)}" alt="${escapeHTML(item.label)}" class="thumb-img" />
              <span>${escapeHTML(item.label)}</span>
            </button>
          `
        )
        .join("");
    }

    const catTag = $("pdCategoryTag");
    const nameEl = $("pdName");
    const priceEl = $("pdPrice");
    const oldPriceEl = $("pdOldPrice");
    const descEl = $("pdDescription");

    if (catTag) catTag.textContent = product.category;
    if (nameEl) nameEl.textContent = product.title;
    if (priceEl) priceEl.textContent = formatMoney(product.price);
    if (oldPriceEl) {
      oldPriceEl.hidden = !(product.oldPrice > product.price);
      oldPriceEl.textContent = formatMoney(product.oldPrice);
    }
    if (descEl) descEl.textContent = product.description;

    const isAvailable = !state.simulatedOutOfStock;
    const stockToggle = $("pdOutOfStockToggle");
    const stockBadge = $("pdStockBadge");
    const unavailBanner = $("pdUnavailableBanner");
    const addBtn = $("pdAddToCartBtn");
    const wishBtn = $("pdSaveWishlistBtn");

    if (stockToggle) stockToggle.checked = state.simulatedOutOfStock;
    if (stockBadge) {
      stockBadge.className = `status-badge ${isAvailable ? "badge-success" : "badge-danger"}`;
      stockBadge.innerHTML = isAvailable
        ? `<i data-lucide="check-circle-2" aria-hidden="true"></i><span>In Stock</span>`
        : `<i data-lucide="x-circle" aria-hidden="true"></i><span>Out of Stock</span>`;
    }
    if (unavailBanner) unavailBanner.hidden = isAvailable;
    if (addBtn) {
      addBtn.disabled = !isAvailable;
      addBtn.innerHTML = isAvailable
        ? `<i data-lucide="shopping-cart" aria-hidden="true"></i><span>Add to Cart</span>`
        : `<i data-lucide="ban" aria-hidden="true"></i><span>Add to Cart (Unavailable)</span>`;
    }
    if (wishBtn) {
      const saved = isInWishlist(product.id);
      wishBtn.innerHTML = saved
        ? `<i data-lucide="heart" aria-hidden="true"></i><span>Saved in Wishlist</span>`
        : `<i data-lucide="heart" aria-hidden="true"></i><span>Save to Wishlist</span>`;
      wishBtn.classList.toggle("is-saved", saved);
    }

    const reviews = getProductReviews(product.id);
    const stats = getProductRatingStats(product.id);
    const starsEl = $("pdRatingStars");
    const valEl = $("pdRatingValue");
    const cntEl = $("pdReviewCount");
    const listEl = $("pdReviewsList");

    if (starsEl) starsEl.innerHTML = renderStarsHTML(stats.average);
    if (valEl) valEl.textContent = stats.average;
    if (cntEl) cntEl.textContent = `(${stats.count} ${pluralize(stats.count, "review")})`;
    if (listEl) {
      listEl.innerHTML = reviews
        .map(
          (rev) => `
            <article class="review-item">
              <div class="review-header">
                <div>
                  <strong class="review-author">${escapeHTML(rev.name)}</strong>
                  <span class="review-date">${escapeHTML(rev.date || "Recent")}</span>
                </div>
                <span class="rating-stars review-stars" aria-label="${rev.rating} out of 5 stars">${renderStarsHTML(rev.rating)}</span>
              </div>
              <p class="body-text">${escapeHTML(rev.comment)}</p>
            </article>
          `
        )
        .join("");
    }

    renderCurrencyWidgets();
  }

  /* --- Feature 3: Shopping Cart (Adam Mohamed · T5-19004861) --- */
  function renderCartView() {
    const totalQty = getCartTotalQty();
    const caption = $("cartItemCountCaption");
    const clearBtn = $("cartClearBtn");
    const content = $("cartContent");
    const empty = $("cartEmptyState");
    const list = $("cartList");

    if (caption) caption.textContent = `(${totalQty} ${pluralize(totalQty, "item")})`;
    if (clearBtn) clearBtn.hidden = state.cart.length === 0;

    if (state.cart.length === 0) {
      if (content) content.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;
    if (content) content.hidden = false;

    if (list) {
      list.innerHTML = state.cart
        .map(
          (item) => `
            <article class="card cart-card" data-cart-id="${escapeHTML(item.id)}">
              <button type="button" class="thumb-link" data-open-product="${escapeHTML(item.id)}" aria-label="View ${escapeHTML(item.title)}">
                <img class="item-thumb" src="${escapeHTML(getProductImage(item))}" alt="${escapeHTML(item.title)}" />
              </button>
              <div class="cart-item-info">
                <button type="button" class="item-title-btn" data-open-product="${escapeHTML(item.id)}">
                  ${escapeHTML(item.title)}
                </button>
                <p class="cart-item-price">${formatMoney(item.price)}</p>
                <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHTML(item.title)}">
                  <button type="button" class="qty-btn" data-cart-action="dec" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity" ${item.qty <= 1 ? "disabled" : ""}>
                    <i data-lucide="minus" aria-hidden="true"></i>
                  </button>
                  <span class="qty-value">${item.qty}</span>
                  <button type="button" class="qty-btn" data-cart-action="inc" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity" ${item.qty >= MAX_QTY ? "disabled" : ""}>
                    <i data-lucide="plus" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
              <div class="cart-item-end">
                <button type="button" class="remove-icon-btn" data-cart-action="remove" data-id="${escapeHTML(item.id)}" aria-label="Remove ${escapeHTML(item.title)}">
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                </button>
                <span class="cart-item-line-total">${formatMoney(item.price * item.qty)}</span>
              </div>
            </article>
          `
        )
        .join("");
    }

    const totals = getCartTotals();
    const subEl = $("cartSubtotal");
    const discRow = $("cartDiscountRow");
    const discEl = $("cartDiscountAmount");
    const shipEl = $("cartShipping");
    const totalEl = $("cartTotal");
    const noteEl = $("cartCurrencyNote");
    const promoInput = $("cartPromoInput");

    if (subEl) subEl.textContent = formatMoney(totals.subtotal);
    if (discRow && discEl) {
      discRow.hidden = totals.discount <= 0;
      discEl.textContent = `-${formatMoney(totals.discount)}`;
      const labelSpan = discRow.querySelector("span:first-child");
      if (labelSpan && state.promoCode) {
        labelSpan.textContent = `Promo ${state.promoCode} (${Math.round(totals.discountRate * 100)}%)`;
      }
    }
    if (shipEl) shipEl.textContent = totals.shipping === 0 ? "Free" : formatMoney(totals.shipping);
    if (totalEl) totalEl.textContent = formatMoney(totals.total);
    if (noteEl) {
      noteEl.textContent = `Prices displayed in ${state.currency} (${CURRENCY_META[state.currency].name})`;
    }
    if (promoInput && state.promoCode) {
      promoInput.value = state.promoCode;
    }
  }

  /* --- Feature 4: Checkout & Payment (Abdulrahman Izazi · T7-19008996) --- */
  function renderCheckoutView() {
    const totalQty = getCartTotalQty();
    const caption = $("checkoutItemCountCaption");
    const guard = $("checkoutEmptyGuard");
    const content = $("checkoutContent");

    if (caption) caption.textContent = `(${totalQty} ${pluralize(totalQty, "item")})`;

    if (state.cart.length === 0) {
      if (guard) guard.hidden = false;
      if (content) content.hidden = true;
      return;
    }

    if (guard) guard.hidden = true;
    if (content) content.hidden = false;

    const addrList = $("checkoutAddressList");
    if (addrList) {
      addrList.innerHTML = state.addresses
        .map((addr) => {
          const selected = addr.id === state.selectedAddressId;
          return `
            <button type="button" class="radio-option ${selected ? "selected" : ""}" role="radio" aria-checked="${selected}" data-select-address="${escapeHTML(addr.id)}">
              <span class="radio-dot" aria-hidden="true"></span>
              <span class="radio-content">
                <strong class="radio-title">${escapeHTML(addr.label)}</strong>
                <span class="radio-sub">${escapeHTML(addr.lines.join(" · "))}</span>
                <span class="radio-sub">Phone: ${escapeHTML(addr.phone)}</span>
              </span>
            </button>
          `;
        })
        .join("");
    }

    const payList = $("checkoutPaymentList");
    if (payList) {
      payList.innerHTML = PAYMENT_METHODS.map((pm) => {
        const selected = pm.id === state.selectedPaymentId;
        return `
          <button type="button" class="radio-option ${selected ? "selected" : ""}" role="radio" aria-checked="${selected}" data-select-payment="${escapeHTML(pm.id)}">
            <span class="radio-dot" aria-hidden="true"></span>
            <i data-lucide="${escapeHTML(pm.icon)}" class="radio-icon" aria-hidden="true"></i>
            <span class="radio-content">
              <strong class="radio-title">${escapeHTML(pm.title)}</strong>
              <span class="radio-sub">${escapeHTML(pm.subtitle)}</span>
            </span>
          </button>
        `;
      }).join("");
    }

    const itemsList = $("checkoutItemsList");
    if (itemsList) {
      itemsList.innerHTML = state.cart
        .map(
          (item) => `
            <div class="compact-item">
              <img class="compact-thumb" src="${escapeHTML(getProductImage(item))}" alt="${escapeHTML(item.title)}" />
              <div class="compact-info">
                <button type="button" class="compact-title-btn" data-open-product="${escapeHTML(item.id)}">${escapeHTML(item.title)}</button>
                <span class="compact-meta">Qty: ${item.qty} × ${formatMoney(item.price)}</span>
              </div>
              <strong class="compact-price">${formatMoney(item.price * item.qty)}</strong>
            </div>
          `
        )
        .join("");
    }

    const totals = getCartTotals();
    const subEl = $("checkoutSubtotal");
    const discRow = $("checkoutDiscountRow");
    const discEl = $("checkoutDiscount");
    const shipEl = $("checkoutShipping");
    const totalEl = $("checkoutTotal");
    const placeBtn = $("placeOrderBtn");

    if (subEl) subEl.textContent = formatMoney(totals.subtotal);
    if (discRow && discEl) {
      discRow.hidden = totals.discount <= 0;
      discEl.textContent = `-${formatMoney(totals.discount)}`;
    }
    if (shipEl) shipEl.textContent = totals.shipping === 0 ? "Free" : formatMoney(totals.shipping);
    if (totalEl) totalEl.textContent = formatMoney(totals.total);
    if (placeBtn) {
      placeBtn.innerHTML = `<i data-lucide="lock" aria-hidden="true"></i><span>Place order · ${formatMoney(totals.total)}</span>`;
    }
  }

  /* --- Feature 5: Orders & Tracking (Abdelrahman Ghazal · T5-19004556) --- */
  function renderOrdersView() {
    const order = state.orders.find((o) => o.id === state.selectedOrderId) || state.orders[0];
    if (!order) return;
    state.selectedOrderId = order.id;

    const selector = $("orderSelectorList");
    if (selector) {
      selector.innerHTML = state.orders
        .map(
          (o) => `
            <button type="button" class="chip ${o.id === order.id ? "active" : ""}" role="tab" aria-selected="${o.id === order.id}" data-select-order="${escapeHTML(o.id)}">
              Order ${escapeHTML(o.code)}
            </button>
          `
        )
        .join("");
    }

    const heading = $("orderNumberHeading");
    const placed = $("orderPlacedDate");
    const payBadge = $("orderPaymentBadge");
    const estEl = $("orderEstDelivery");
    const statusEl = $("orderCurrentStatus");
    const advanceBtn = $("orderAdvanceBtn");

    const stageName = ORDER_STAGES[order.stage] || ORDER_STAGES[0];
    const isDelivered = order.stage >= ORDER_STAGES.length - 1;

    if (heading) heading.textContent = `Order ${order.code}`;
    if (placed) placed.textContent = `Placed on ${order.placedDate}`;
    if (payBadge) payBadge.textContent = order.paymentLabel || "Visa ending 4242";
    if (estEl) estEl.textContent = order.estDelivery;
    if (statusEl) {
      statusEl.textContent = stageName;
      statusEl.className = `status-badge ${isDelivered ? "badge-success" : "badge-info"}`;
    }
    if (advanceBtn) {
      advanceBtn.disabled = isDelivered;
      advanceBtn.innerHTML = isDelivered
        ? `<i data-lucide="check-circle-2" aria-hidden="true"></i><span>Delivered</span>`
        : `<i data-lucide="fast-forward" aria-hidden="true"></i><span>Simulate Next Step</span>`;
    }

    const stepsList = $("orderStepsList");
    if (stepsList) {
      stepsList.innerHTML = ORDER_STAGES.map((label, idx) => {
        const isDone = idx < order.stage || (isDelivered && idx === order.stage);
        const isCurrent = !isDelivered && idx === order.stage;
        const stepClass = isDone ? "done" : isCurrent ? "current" : "";
        const dateLabel = (order.stepDates && order.stepDates[idx]) || order.estDelivery;
        return `
          <li class="tracking-step ${stepClass}">
            <span class="step-dot" aria-hidden="true">
              ${isDone ? `<i data-lucide="check" aria-hidden="true"></i>` : isCurrent ? `<i data-lucide="truck" aria-hidden="true"></i>` : ""}
            </span>
            <span class="step-label">${escapeHTML(label)}</span>
            <span class="step-date">${escapeHTML(dateLabel)}</span>
          </li>
        `;
      }).join("");
    }

    const itemsList = $("orderItemsList");
    if (itemsList) {
      itemsList.innerHTML = order.items
        .map(
          (item) => `
            <div class="compact-item">
              <img class="compact-thumb" src="${escapeHTML(getProductImage(item))}" alt="${escapeHTML(item.title)}" />
              <div class="compact-info">
                <button type="button" class="compact-title-btn" data-open-product="${escapeHTML(item.id)}">${escapeHTML(item.title)}</button>
                <span class="compact-meta">Qty: ${item.qty}</span>
              </div>
              <strong class="compact-price">${formatMoney(item.price * item.qty)}</strong>
            </div>
          `
        )
        .join("");
    }

    const addressEl = $("orderAddressDetails");
    if (addressEl) {
      addressEl.innerHTML = (order.addressLines || [])
        .map((line) => `<p>${escapeHTML(line)}</p>`)
        .join("");
    }

    const subEl = $("orderSubtotal");
    const discRow = $("orderDiscountRow");
    const discEl = $("orderDiscount");
    const shipEl = $("orderShipping");
    const totalEl = $("orderTotal");

    if (subEl) subEl.textContent = formatMoney(order.subtotal);
    if (discRow && discEl) {
      const hasDiscount = Number(order.discount) > 0;
      discRow.hidden = !hasDiscount;
      discEl.textContent = `-${formatMoney(order.discount || 0)}`;
    }
    if (shipEl) shipEl.textContent = order.shipping === 0 ? "Free" : formatMoney(order.shipping);
    if (totalEl) totalEl.textContent = formatMoney(order.total);
  }

  /* --- Feature 6: Wishlist (Saeed Ahmed · T7-19004293) --- */
  function renderWishlistView() {
    const heading = $("wishlistCountHeading");
    const filterEl = $("wishlistFilterSelect");
    const moveAllBtn = $("wishlistMoveAllBtn");
    const listEl = $("wishlistList");
    const emptyEl = $("wishlistEmptyState");

    const totalCount = state.wishlist.length;
    const inStockCount = state.wishlist.filter((i) => i.inStock).length;

    if (heading) heading.textContent = `Wishlist (${totalCount} ${pluralize(totalCount, "item")})`;
    if (filterEl) filterEl.value = state.wishlistFilter;
    if (moveAllBtn) moveAllBtn.disabled = inStockCount === 0;

    if (totalCount === 0) {
      if (listEl) listEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    const filtered = state.wishlist.filter((item) => {
      if (state.wishlistFilter === "in-stock") return item.inStock;
      if (state.wishlistFilter === "out-of-stock") return !item.inStock;
      return true;
    });

    if (listEl) {
      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="card empty-state wishlist-filter-empty">
            <span class="empty-icon"><i data-lucide="filter" aria-hidden="true"></i></span>
            <h3>No wishlist items match this filter</h3>
            <p>Switch back to "All Items" to see your ${totalCount} saved ${pluralize(totalCount, "item")}.</p>
            <button type="button" class="btn-outline" id="resetWishlistFilterBtn">Show All Items</button>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered
        .map(
          (item) => `
            <article class="card wishlist-card" data-wishlist-id="${escapeHTML(item.id)}">
              <button type="button" class="thumb-link" data-open-product="${escapeHTML(item.id)}" aria-label="View ${escapeHTML(item.title)}">
                <img class="wishlist-thumb" src="${escapeHTML(getProductImage(item))}" alt="${escapeHTML(item.title)}" />
              </button>
              <div class="wishlist-info">
                <button type="button" class="item-title-btn" data-open-product="${escapeHTML(item.id)}">
                  ${escapeHTML(item.title)}
                </button>
                <p class="cart-item-price">${formatMoney(item.price)}</p>
                <span class="status-badge ${item.inStock ? "badge-success" : "badge-danger"}">
                  <i data-lucide="${item.inStock ? "check-circle-2" : "x-circle"}" aria-hidden="true"></i>
                  <span>${item.inStock ? "In Stock" : "Out of Stock"}</span>
                </span>
              </div>
              <div class="wishlist-actions">
                <button type="button" class="btn-primary btn-sm" data-wish-move="${escapeHTML(item.id)}" ${item.inStock ? "" : "disabled"}>
                  <i data-lucide="shopping-cart" aria-hidden="true"></i>
                  <span>Move to Cart</span>
                </button>
                <button type="button" class="btn-outline btn-sm" data-wish-remove="${escapeHTML(item.id)}">
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                  <span>Remove</span>
                </button>
              </div>
            </article>
          `
        )
        .join("");
    }
  }

  /* --- Feature 7: Notifications (Omar Gohar · T7-19008090) --- */
  function renderNotificationsView(newlyAddedId = null) {
    const unreadCount = getUnreadNotifCount();
    const summaryEl = $("notifUnreadSummary");
    const markAllBtn = $("notifMarkAllBtn");
    const clearReadBtn = $("notifClearReadBtn");
    const listEl = $("notifList");
    const emptyEl = $("notifEmptyState");

    if (summaryEl) {
      summaryEl.textContent = unreadCount === 0
        ? "All caught up"
        : `${unreadCount} unread ${pluralize(unreadCount, "update")}`;
    }
    if (markAllBtn) markAllBtn.disabled = unreadCount === 0;
    if (clearReadBtn) clearReadBtn.disabled = state.notifications.every((n) => n.unread);

    document.querySelectorAll("#notifFilters .chip[data-filter]").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === state.notifFilter);
    });

    const visible = state.notifications
      .filter((n) => state.notifFilter === "all" || n.type === state.notifFilter)
      .sort((a, b) => b.at - a.at);

    if (emptyEl) emptyEl.hidden = visible.length > 0;
    if (!listEl) return;

    listEl.innerHTML = visible
      .map((n) => {
        const product = n.productId ? findProduct(n.productId) : null;
        const title = product ? `${n.title}: ${product.title}` : n.title;
        const body = product
          ? `Now ${formatMoney(product.price)}, was ${formatMoney(product.oldPrice)}. Tap to view product details.`
          : n.text;
        const iconName = n.type === "offer" ? "percent" : "package";
        const ctaLabel = product ? "View Offer" : n.orderId ? "Track Order" : "";

        return `
          <li>
            <button type="button" class="card notif-card ${n.unread ? "unread" : ""} ${n.id === newlyAddedId ? "is-new" : ""}" data-open-notif="${n.id}">
              <span class="notif-avatar ${escapeHTML(n.type)}" aria-hidden="true">
                <i data-lucide="${iconName}" aria-hidden="true"></i>
              </span>
              <span class="notif-body">
                <span class="notif-row">
                  <strong class="notif-title">${escapeHTML(title)}</strong>
                  <span class="notif-time">${escapeHTML(timeAgo(n.at))}</span>
                </span>
                <span class="notif-text">${escapeHTML(body)}</span>
                <span class="notif-footer">
                  ${product && product.discount > 0 ? `<span class="notif-badge">${product.discount}% OFF</span>` : ""}
                  ${ctaLabel ? `<span class="notif-cta">${ctaLabel} <i data-lucide="chevron-right" aria-hidden="true"></i></span>` : ""}
                </span>
              </span>
              ${n.unread ? `<span class="notif-unread-dot" aria-label="Unread notification"></span>` : ""}
            </button>
          </li>
        `;
      })
      .join("");
  }

  /* --- Account, Live API & Team Info Hub --- */
  function renderInfoView() {
    updateBadges();
    renderCurrencyWidgets();

    const teamGrid = $("teamDirectoryGrid");
    if (teamGrid) {
      teamGrid.innerHTML = TEAM_DIRECTORY.map(
        (member) => `
          <button type="button" class="card team-card" data-nav="${escapeHTML(member.view)}">
            <span class="team-card-icon" aria-hidden="true">
              <i data-lucide="${escapeHTML(member.icon)}" aria-hidden="true"></i>
            </span>
            <span class="team-card-body">
              <span class="team-card-tag">${escapeHTML(member.tag)}</span>
              <strong class="team-card-title">${escapeHTML(member.title)}</strong>
              <span class="team-card-author">${escapeHTML(member.author)}</span>
              <span class="team-card-desc">${escapeHTML(member.description)}</span>
            </span>
            <i data-lucide="arrow-right" class="team-card-arrow" aria-hidden="true"></i>
          </button>
        `
      ).join("");
    }
  }

  /* --------------------------------------------------------------------------
     11. Event Binding
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Graceful inline-SVG fallback for any image that fails to load
    document.addEventListener(
      "error",
      (event) => {
        const target = event.target;
        if (target && target.tagName === "IMG" && !target.dataset.fallbackApplied) {
          target.dataset.fallbackApplied = "true";
          target.src = buildFallbackSvg(target.alt || "Product");
        }
      },
      true
    );

    // Unified global delegated clicks
    document.addEventListener("click", (event) => {
      const openProdBtn = event.target.closest("[data-open-product]");
      if (openProdBtn) {
        openProduct(openProdBtn.dataset.openProduct);
        return;
      }

      const quickAddBtn = event.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        addToCart(findProduct(quickAddBtn.dataset.quickAdd), 1);
        return;
      }

      const toggleWishBtn = event.target.closest("[data-toggle-wishlist]");
      if (toggleWishBtn) {
        toggleWishlist(toggleWishBtn.dataset.toggleWishlist);
        return;
      }

      const catJumpBtn = event.target.closest("[data-category-jump]");
      if (catJumpBtn) {
        state.searchNote = `Browsing category: ${catJumpBtn.dataset.categoryJump}`;
        navigateTo("search", { category: catJumpBtn.dataset.categoryJump, query: "" });
        return;
      }

      const setCurrBtn = event.target.closest("[data-set-currency]");
      if (setCurrBtn) {
        setCurrency(setCurrBtn.dataset.setCurrency);
        return;
      }

      const rateCardBtn = event.target.closest("[data-rate-card]");
      if (rateCardBtn) {
        const code = rateCardBtn.dataset.rateCard;
        const calcTarget = $("calcTargetSelect");
        if (calcTarget && [...calcTarget.options].some((o) => o.value === code)) {
          calcTarget.value = code;
          updateRateCalculator();
        }
        if (CURRENCY_META[code] && CURRENCY_META[code].global) {
          setCurrency(code);
        } else {
          showToast(`Converter updated to ${code}`);
        }
        return;
      }

      const navBtn = event.target.closest("[data-nav]");
      if (navBtn) {
        const targetView = navBtn.dataset.nav;
        const category = navBtn.dataset.category || null;
        navigateTo(targetView, { category });
      }
    });

    // Drawer & Back button
    $("menuToggleBtn")?.addEventListener("click", openDrawer);
    $("drawerCloseBtn")?.addEventListener("click", closeDrawer);
    $("drawerBackdrop")?.addEventListener("click", closeDrawer);
    $("globalBackBtn")?.addEventListener("click", goBack);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDrawer();
        closeLocationPicker();
      }
    });

    // Global currency selects
    ["headerCurrencySelect", "drawerCurrencySelect", "homeCurrencySelect", "pdCurrencySelect"].forEach((id) => {
      $(id)?.addEventListener("change", (e) => setCurrency(e.target.value));
    });

    // Refresh live exchange rates
    ["homeRateRefreshBtn", "pdRefreshRateBtn", "apiDashboardRefreshBtn", "apiRetryBtn"].forEach((id) => {
      $(id)?.addEventListener("click", () => fetchLiveExchangeRates(true));
    });

    // Home search submit
    $("homeSearchForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = ($("homeSearchInput")?.value || "").trim();
      state.searchNote = query ? `Showing results for "${query}"` : "";
      navigateTo("search", { query, category: "All" });
    });

    // Home location picker
    $("locationBtn")?.addEventListener("click", () => {
      const picker = $("locationPicker");
      const btn = $("locationBtn");
      if (!picker || !btn) return;
      const nextHidden = !picker.hidden;
      picker.hidden = nextHidden;
      btn.setAttribute("aria-expanded", String(!nextHidden));
    });

    $("locationPicker")?.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip[data-location]");
      if (!chip) return;
      state.location = chip.dataset.location;
      writeStorage(STORAGE_KEYS.location, state.location);
      renderHomeView();
      updateHeaderBar();
      closeLocationPicker();
      showToast(`Delivery location: ${state.location}`);
    });

    // Feature 1: Search & Browse interactions
    $("mainSearchInput")?.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      if (!state.searchQuery.trim()) state.searchNote = "";
      renderSearchView();
      refreshIcons();
    });

    $("searchForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const q = ($("mainSearchInput")?.value || "").trim();
      state.searchQuery = q;
      state.searchNote = q ? `Showing suggestions & products for "${q}"` : "Enter a product name to search.";
      renderSearchView();
      refreshIcons();
    });

    $("clearSearchBtn")?.addEventListener("click", () => {
      state.searchQuery = "";
      state.searchNote = "";
      renderSearchView();
      refreshIcons();
      $("mainSearchInput")?.focus();
    });

    $("searchCategoryPills")?.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-search-cat]");
      if (!chip) return;
      state.searchCategory = chip.dataset.searchCat;
      state.searchNote = state.searchCategory === "All" ? "" : `Filtered by ${state.searchCategory}`;
      renderSearchView();
      refreshIcons();
    });

    $("searchSortSelect")?.addEventListener("change", (event) => {
      state.searchSort = event.target.value;
      renderSearchView();
      refreshIcons();
    });

    $("searchSuggestionsList")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-suggestion]");
      if (!btn) return;
      const phrase = btn.dataset.suggestion;
      state.searchQuery = phrase;
      state.searchCategory = "All";
      state.searchNote = `Selected search: "${phrase}"`;
      renderSearchView();
      refreshIcons();
    });

    $("resetSearchBtn")?.addEventListener("click", () => {
      state.searchQuery = "";
      state.searchCategory = "All";
      state.searchSort = "featured";
      state.searchNote = "";
      renderSearchView();
      refreshIcons();
    });

    // Feature 2: Product Details interactions
    $("pdThumbnailRow")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-thumb-index]");
      if (!btn) return;
      state.activeImageIndex = parseInt(btn.dataset.thumbIndex, 10) || 0;
      renderProductView();
      refreshIcons();
    });

    $("pdOutOfStockToggle")?.addEventListener("change", (event) => {
      state.simulatedOutOfStock = event.target.checked;
      renderProductView();
      refreshIcons();
    });

    $("pdAddToCartBtn")?.addEventListener("click", () => {
      if (state.simulatedOutOfStock) return;
      const product = getActiveProduct();
      const added = addToCart({ ...product, inStock: true }, 1, true);
      if (added) {
        showProductFeedback(`Added "${product.title}" to your cart!`, "success");
        showToast("Added to cart");
      }
    });

    $("pdSaveWishlistBtn")?.addEventListener("click", () => {
      const product = getActiveProduct();
      if (isInWishlist(product.id)) {
        showProductFeedback("Already in your wishlist — click Wishlist to manage it.", "warning");
        showToast("Already in your wishlist");
        return;
      }
      toggleWishlist(product.id);
      showProductFeedback(`Saved "${product.title}" to your wishlist!`, "success");
    });

    $("pdReviewForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = $("reviewerName");
      const ratingInput = $("reviewerRating");
      const commentInput = $("reviewerComment");
      const name = (nameInput?.value || "").trim();
      const comment = (commentInput?.value || "").trim();
      const rating = Math.min(5, Math.max(1, parseInt(ratingInput?.value || "5", 10)));

      if (!name || !comment) return;
      const productId = getActiveProduct().id;
      const current = [...getProductReviews(productId)];
      current.unshift({ name, rating, comment, date: "Just now" });
      state.reviewsByProduct[productId] = current;
      writeStorage(STORAGE_KEYS.reviews, state.reviewsByProduct);
      event.target.reset();
      renderProductView();
      refreshIcons();
      showProductFeedback("Review submitted! Thank you for your feedback.", "success");
    });

    // Feature 3: Shopping Cart interactions
    $("cartList")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-cart-action]");
      if (!btn) return;
      const { cartAction, id } = btn.dataset;
      if (cartAction === "inc") updateCartQty(id, 1);
      else if (cartAction === "dec") updateCartQty(id, -1);
      else if (cartAction === "remove") removeFromCart(id);
    });

    $("cartPromoForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("cartPromoInput");
      const msg = $("cartPromoMsg");
      const code = (input?.value || "").trim().toUpperCase();
      if (!msg) return;

      if (!code) {
        state.promoCode = "";
        msg.hidden = false;
        msg.className = "promo-msg muted-text";
        msg.textContent = "Promo code cleared.";
      } else if (PROMO_CODES[code]) {
        state.promoCode = code;
        msg.hidden = false;
        msg.className = "promo-msg text-success";
        msg.textContent = `Applied ${code}: ${Math.round(PROMO_CODES[code] * 100)}% off your order!`;
      } else {
        msg.hidden = false;
        msg.className = "promo-msg text-danger";
        msg.textContent = `Invalid code "${code}". Try GIU10 or WHITEFRIDAY.`;
      }
      renderCartView();
      refreshIcons();
    });

    $("cartClearBtn")?.addEventListener("click", () => {
      state.cart = [];
      state.promoCode = "";
      saveCart();
      renderCartView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast("Cart cleared");
    });

    $("cartRestoreBtn")?.addEventListener("click", () => {
      state.cart = createDefaultCart();
      saveCart();
      renderCartView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast("Sample items restored");
    });

    $("cartCheckoutBtn")?.addEventListener("click", () => {
      if (state.cart.length === 0) {
        showToast("Add items to your cart before checking out.");
        return;
      }
      navigateTo("checkout");
    });

    // Feature 4: Checkout & Payment interactions
    $("checkoutAddressList")?.addEventListener("click", (event) => {
      const option = event.target.closest("[data-select-address]");
      if (!option) return;
      state.selectedAddressId = option.dataset.selectAddress;
      renderCheckoutView();
      refreshIcons();
    });

    $("checkoutPaymentList")?.addEventListener("click", (event) => {
      const option = event.target.closest("[data-select-payment]");
      if (!option) return;
      state.selectedPaymentId = option.dataset.selectPayment;
      renderCheckoutView();
      refreshIcons();
    });

    $("toggleAddAddressBtn")?.addEventListener("click", () => {
      const form = $("addAddressForm");
      const btn = $("toggleAddAddressBtn");
      if (!form || !btn) return;
      const open = form.hidden;
      form.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (open) $("newAddrLabel")?.focus();
    });

    $("cancelAddAddressBtn")?.addEventListener("click", () => {
      const form = $("addAddressForm");
      const btn = $("toggleAddAddressBtn");
      if (form) {
        form.reset();
        form.hidden = true;
      }
      if (btn) btn.setAttribute("aria-expanded", "false");
    });

    $("addAddressForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const label = ($("newAddrLabel")?.value || "").trim();
      const phone = ($("newAddrPhone")?.value || "").trim();
      const street = ($("newAddrStreet")?.value || "").trim();
      if (!label || !phone || !street) return;

      const newAddr = {
        id: `addr-${Date.now()}`,
        label,
        lines: [street],
        phone
      };
      state.addresses.push(newAddr);
      state.selectedAddressId = newAddr.id;
      writeStorage(STORAGE_KEYS.addresses, state.addresses);
      event.target.reset();
      event.target.hidden = true;
      $("toggleAddAddressBtn")?.setAttribute("aria-expanded", "false");
      renderCheckoutView();
      refreshIcons();
      showToast(`Address "${label}" saved & selected`);
    });

    $("placeOrderBtn")?.addEventListener("click", () => {
      const alertBox = $("checkoutAlert");
      if (state.cart.length === 0) {
        showToast("Your cart is empty.");
        return;
      }
      const address = state.addresses.find((a) => a.id === state.selectedAddressId);
      const payment = PAYMENT_METHODS.find((p) => p.id === state.selectedPaymentId);
      if (!address || !payment) {
        if (alertBox) {
          alertBox.textContent = "Please select both a delivery address and payment method.";
          alertBox.hidden = false;
        }
        return;
      }
      if (alertBox) alertBox.hidden = true;

      const totals = getCartTotals();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const order = createOrderRecord({
        code: `[19-${randomSuffix}]`,
        items: state.cart,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        total: totals.total,
        addressLines: [`${address.label}`, ...address.lines, `Phone Number: ${address.phone}`],
        paymentLabel: `${payment.title} · ${payment.subtitle}`
      });

      pushNotification({
        type: "order",
        orderId: order.id,
        title: "Order confirmed",
        text: `Thanks! Order ${order.code} (${formatMoney(order.total)}) was placed successfully.`
      });

      state.cart = [];
      state.promoCode = "";
      saveCart();
      const promoMsg = $("cartPromoMsg");
      if (promoMsg) promoMsg.hidden = true;

      navigateTo("orders");
      showToast(`Order ${order.code} placed! Tracking is now live.`);
    });

    // Feature 5: Orders & Tracking interactions
    $("orderSelectorList")?.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-select-order]");
      if (!tab) return;
      state.selectedOrderId = tab.dataset.selectOrder;
      renderOrdersView();
      refreshIcons();
    });

    $("orderAdvanceBtn")?.addEventListener("click", () => {
      advanceOrderStage(state.selectedOrderId);
    });

    $("orderTrackAlertsBtn")?.addEventListener("click", () => {
      state.notifFilter = "order";
      navigateTo("notifications");
    });

    // Feature 6: Wishlist interactions
    $("wishlistFilterSelect")?.addEventListener("change", (event) => {
      state.wishlistFilter = event.target.value;
      renderWishlistView();
      refreshIcons();
    });

    $("wishlistList")?.addEventListener("click", (event) => {
      if (event.target.closest("#resetWishlistFilterBtn")) {
        state.wishlistFilter = "all";
        renderWishlistView();
        refreshIcons();
        return;
      }
      const moveBtn = event.target.closest("[data-wish-move]");
      if (moveBtn) {
        moveWishlistItemToCart(moveBtn.dataset.wishMove);
        return;
      }
      const removeBtn = event.target.closest("[data-wish-remove]");
      if (removeBtn) {
        toggleWishlist(removeBtn.dataset.wishRemove);
      }
    });

    $("wishlistMoveAllBtn")?.addEventListener("click", () => {
      const available = state.wishlist.filter((item) => item.inStock);
      if (available.length === 0) {
        showToast("No in-stock wishlist items to move.");
        return;
      }
      available.forEach((item) => addToCart(item, 1, true));
      state.wishlist = state.wishlist.filter((item) => !item.inStock);
      saveWishlist();
      renderWishlistView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast(`Moved ${available.length} ${pluralize(available.length, "item")} to cart`);
    });

    $("wishlistRestoreBtn")?.addEventListener("click", () => {
      state.wishlist = createDefaultWishlist();
      state.wishlistFilter = "all";
      saveWishlist();
      renderWishlistView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast("Sample wishlist items restored");
    });

    // Feature 7: Notifications interactions
    $("notifFilters")?.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-filter]");
      if (!chip) return;
      state.notifFilter = chip.dataset.filter;
      renderNotificationsView();
      refreshIcons();
    });

    $("notifMarkAllBtn")?.addEventListener("click", () => {
      state.notifications.forEach((n) => {
        n.unread = false;
      });
      writeStorage(STORAGE_KEYS.notifications, state.notifications);
      renderNotificationsView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast("All notifications marked as read");
    });

    $("notifClearReadBtn")?.addEventListener("click", () => {
      state.notifications = state.notifications.filter((n) => n.unread);
      writeStorage(STORAGE_KEYS.notifications, state.notifications);
      renderNotificationsView();
      updateBadges();
      updateHeaderBar();
      refreshIcons();
      showToast("Read notifications cleared");
    });

    $("notifList")?.addEventListener("click", (event) => {
      const card = event.target.closest("[data-open-notif]");
      if (!card) return;
      const id = Number(card.dataset.openNotif);
      const notif = state.notifications.find((n) => n.id === id);
      if (!notif) return;

      notif.unread = false;
      writeStorage(STORAGE_KEYS.notifications, state.notifications);
      updateBadges();

      if (notif.productId) {
        openProduct(notif.productId);
      } else if (notif.orderId && state.orders.some((o) => o.id === notif.orderId)) {
        state.selectedOrderId = notif.orderId;
        navigateTo("orders");
      } else {
        renderNotificationsView();
        updateHeaderBar();
        refreshIcons();
      }
    });

    $("demoPlaceOrderBtn")?.addEventListener("click", () => {
      state.demoOrderCounter += 1;
      const num = `#114-${9000 + state.demoOrderCounter * 7}`;
      const sample = findProduct("prod-101");
      const order = createOrderRecord({
        code: num,
        items: [{ id: sample.id, title: sample.title, price: sample.price, qty: 1, image: sample.image }],
        subtotal: sample.price,
        discount: 0,
        shipping: 0,
        total: sample.price,
        addressLines: [state.location, "Cairo, Egypt", "Phone Number: 01123456789"],
        paymentLabel: "Visa ending 4242"
      });
      pushNotification({
        type: "order",
        orderId: order.id,
        title: "Order confirmed",
        text: `Thanks! Order ${order.code} was placed successfully. Tap to track.`
      });
      showToast(`Demo order ${order.code} placed`);
    });

    $("demoAdvanceOrderBtn")?.addEventListener("click", () => {
      const target = state.orders.find((o) => o.stage < ORDER_STAGES.length - 1);
      if (!target) {
        showToast("All orders are delivered. Place a new order to simulate updates.");
        return;
      }
      advanceOrderStage(target.id);
    });

    $("demoNewOfferBtn")?.addEventListener("click", () => {
      const offerPool = ["w-1", "p-bottle", "p-lamp", "p-keyboard", "prod-101", "p-airpods"];
      const randomId = offerPool[Math.floor(Math.random() * offerPool.length)];
      const product = findProduct(randomId);
      const title = Math.random() > 0.5 ? "Price drop" : "Special offer";
      pushNotification({
        type: "offer",
        productId: product.id,
        title
      });
      showToast(`${title}: ${product.title} (${product.discount}% off)`);
    });

    // Info Hub: Live currency calculator
    $("calcAmountInput")?.addEventListener("input", updateRateCalculator);
    $("calcTargetSelect")?.addEventListener("change", updateRateCalculator);
  }

  /* --------------------------------------------------------------------------
     12. Bootstrap
     -------------------------------------------------------------------------- */
  function init() {
    bindEvents();
    syncCurrencySelects();
    renderCurrencyWidgets();
    navigateTo("home", { pushHistory: false, scrollTop: false });
    fetchLiveExchangeRates(false);

    // Refresh relative notification timestamps every minute
    setInterval(() => {
      if (state.currentView === "notifications") {
        renderNotificationsView();
        refreshIcons();
      }
    }, 60 * 1000);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
