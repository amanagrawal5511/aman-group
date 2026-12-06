import { useEffect, useMemo, useState } from 'react';

const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#f1f5f9"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="24">
        Aman Group Product
      </text>
    </svg>`
  );

const BUSINESSES = [
  {
    id: 'aman-electricals',
    name: 'Aman Electricals',
    tagline: 'Kitchen & Home Electricals',
    description:
      'Reliable everyday electricals including heavy-duty mixer grinders, steam irons, electric kettles, and high-speed ceiling fans.',
    badge: 'Electricals',
  },
  {
    id: 'aman-electronics',
    name: 'Aman Electronics',
    tagline: 'Smart TVs & Large Appliances',
    description:
      'Modern home electronics featuring 4K Smart LED TVs, frost-free refrigerators, front-load washing machines, and inverter ACs.',
    badge: 'Electronics',
  },
  {
    id: 'karvi',
    name: 'Karvi',
    tagline: 'Domestic & Commercial Atta Chakki',
    description:
      'Authentic, durable automatic atta chakki (flour mills) built with stainless steel chambers and 100% copper motors for fresh flour.',
    badge: 'Atta Chakki',
  },
];

const VALID_PAGES = new Set(['aman-group', ...BUSINESSES.map((b) => b.id)]);

function getPageFromHash() {
  const hash = window.location.hash.replace('#', '').trim();
  return VALID_PAGES.has(hash) ? hash : 'aman-group';
}

export default function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    fetch('./data/products.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Unable to load products right now. Please try again later.');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
      setActiveCategory('All');
      setSearchQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedProduct ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProduct]);

  const navigateTo = (pageId) => {
    window.location.hash = pageId;
    setActivePage(pageId);
    setActiveCategory('All');
    setSearchQuery('');
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentBusiness = useMemo(
    () => BUSINESSES.find((b) => b.id === activePage) || null,
    [activePage]
  );

  const businessProducts = useMemo(() => {
    if (!currentBusiness) return [];
    return products.filter((p) => p.business === currentBusiness.id);
  }, [products, currentBusiness]);

  const categories = useMemo(
    () => ['All', ...new Set(businessProducts.map((p) => p.category))],
    [businessProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return businessProducts.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [businessProducts, activeCategory, searchQuery]);

  const openModal = (product) => {
    setSelectedProduct(product);
    setActiveImageIndex(0);
  };

  const modalGallery = useMemo(() => {
    if (!selectedProduct) return [];
    if (Array.isArray(selectedProduct.images) && selectedProduct.images.length > 0) {
      return selectedProduct.images;
    }
    return [selectedProduct.image || FALLBACK_IMAGE];
  }, [selectedProduct]);

  return (
    <>
      {/* Navigation */}
      <header className="navbar">
        <div className="container nav-inner">
          <a
            href="#aman-group"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('aman-group');
            }}
          >
            <span className="brand-mark">AG</span>
            <span className="brand-name">Aman Group</span>
          </a>
          <button
            className="nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
          <nav className={`nav-links${navOpen ? ' open' : ''}`}>
            <a
              href="#aman-group"
              className={activePage === 'aman-group' ? 'active-link' : ''}
              onClick={(e) => {
                e.preventDefault();
                navigateTo('aman-group');
              }}
            >
              Aman Group
            </a>
            {BUSINESSES.map((biz) => (
              <a
                key={biz.id}
                href={`#${biz.id}`}
                className={activePage === biz.id ? 'active-link' : ''}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(biz.id);
                }}
              >
                {biz.name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Page 1: Aman Group Overview */}
      {activePage === 'aman-group' ? (
        <>
          <section className="hero">
            <div className="container hero-inner">
              <span className="hero-badge">Quality Products &bull; Trusted Service</span>
              <h1>
                Welcome to <span className="highlight">Aman Group</span>
              </h1>
              <p className="hero-subtitle">
                A trusted house of three specialized businesses—delivering reliable
                electricals, modern home electronics, and authentic Karvi atta chakki
                machines.
              </p>
              <div className="hero-actions">
                <a href="#businesses" className="btn btn-primary">
                  Explore Our Businesses
                </a>
                <a href="#contact" className="btn btn-secondary">
                  Contact Us
                </a>
              </div>
            </div>
          </section>

          <section id="businesses" className="businesses-section">
            <div className="container">
              <div className="section-header">
                <h2>Our 3 Businesses</h2>
                <p>Select a business below to browse its complete product catalog.</p>
              </div>
              <div className="business-grid">
                {BUSINESSES.map((biz) => {
                  const count = products.filter((p) => p.business === biz.id).length;
                  return (
                    <article
                      key={biz.id}
                      className="business-card"
                      onClick={() => navigateTo(biz.id)}
                    >
                      <div className="business-card-top">
                        <span className="product-category">{biz.badge}</span>
                        <span className="business-count">{count} Products</span>
                      </div>
                      <h3>{biz.name}</h3>
                      <p className="business-tagline">{biz.tagline}</p>
                      <p className="business-desc">{biz.description}</p>
                      <button
                        type="button"
                        className="btn btn-primary business-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateTo(biz.id);
                        }}
                      >
                        View {biz.name} &rarr;
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <section id="about" className="about-section">
            <div className="container about-inner">
              <div className="about-content">
                <h2>About Aman Group</h2>
                <p>
                  At <strong>Aman Group</strong>, we bring together three dedicated
                  divisions—<strong>Aman Electricals</strong>,{' '}
                  <strong>Aman Electronics</strong>, and <strong>Karvi</strong>—to serve
                  homes and businesses with genuine products, transparent pricing in ₹, and
                  dependable after-sales support.
                </p>
              </div>
              <div className="about-stats">
                <div className="stat-card">
                  <span className="stat-value">3</span>
                  <span className="stat-label">Businesses</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">100%</span>
                  <span className="stat-label">Quality Checked</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">Direct</span>
                  <span className="stat-label">Customer Support</span>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Pages 2, 3, 4: Individual Business Product Catalog */
        <section className="products-section">
          <div className="container">
            <div className="page-breadcrumb">
              <button
                type="button"
                className="back-link"
                onClick={() => navigateTo('aman-group')}
              >
                &larr; Back to Aman Group
              </button>
            </div>

            <div className="section-header">
              <span className="hero-badge">{currentBusiness?.tagline}</span>
              <h2>{currentBusiness?.name}</h2>
              <p>{currentBusiness?.description}</p>
            </div>

            <div className="catalog-controls">
              <div className="search-box">
                <svg
                  className="search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  placeholder={`Search in ${currentBusiness?.name}...`}
                  aria-label="Search products"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="category-filters" role="tablist" aria-label="Product categories">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`filter-btn${category === activeCategory ? ' active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <p>Loading products...</p>
              </div>
            ) : error ? (
              <div className="empty-state">
                <p>{error}</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-state">
                <p>No products matched your search. Try another keyword or category.</p>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const primaryImage =
                    product.image || (product.images && product.images[0]) || FALLBACK_IMAGE;

                  return (
                    <article
                      key={product.id}
                      className="product-card"
                      tabIndex={0}
                      onClick={() => openModal(product)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openModal(product);
                        }
                      }}
                    >
                      <div className="product-image-wrap">
                        <img
                          src={primaryImage}
                          alt={product.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </div>
                      <div className="product-body">
                        <div className="product-meta">
                          <span className="product-category">{product.category}</span>
                          <span
                            className={`stock-badge ${
                              product.inStock ? 'in-stock' : 'out-of-stock'
                            }`}
                          >
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>
                        <h3 className="product-title">{product.name}</h3>
                        <p className="product-desc">{product.description}</p>
                        <div className="product-footer">
                          <span className="product-price">
                            {product.price || 'Request Quote'}
                          </span>
                          <span className="product-link">View Details &rarr;</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <div className="container contact-inner">
          <div className="section-header">
            <h2>Contact Aman Group</h2>
            <p>Interested in a product or bulk order? Reach out to us directly.</p>
          </div>
          <div className="contact-cards">
            <a href="mailto:info@amangroup.example.com" className="contact-card">
              <span className="contact-title">Email Us</span>
              <span className="contact-detail">info@amangroup.example.com</span>
            </a>
            <a href="tel:+919876543210" className="contact-card">
              <span className="contact-title">Call / WhatsApp</span>
              <span className="contact-detail">+91 98765 43210</span>
            </a>
            <div className="contact-card">
              <span className="contact-title">Business Hours</span>
              <span className="contact-detail">Mon – Sat, 9:00 AM – 7:00 PM</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <p>&copy; {new Date().getFullYear()} Aman Group. All rights reserved.</p>
          <div className="footer-links">
            <a
              href="#aman-group"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('aman-group');
              }}
            >
              Aman Group
            </a>
            {BUSINESSES.map((biz) => (
              <a
                key={biz.id}
                href={`#${biz.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(biz.id);
                }}
              >
                {biz.name}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
        >
          <div className="modal-content">
            <button
              className="modal-close"
              aria-label="Close product details"
              onClick={() => setSelectedProduct(null)}
            >
              &times;
            </button>
            <div className="modal-body">
              <div className="modal-gallery">
                <div className="modal-main-image-wrap">
                  <img
                    src={modalGallery[activeImageIndex] || FALLBACK_IMAGE}
                    alt={selectedProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </div>
                {modalGallery.length > 1 && (
                  <div className="modal-thumbnails">
                    {modalGallery.map((src, idx) => (
                      <button
                        key={src + idx}
                        type="button"
                        className={`modal-thumb${idx === activeImageIndex ? ' active' : ''}`}
                        onClick={() => setActiveImageIndex(idx)}
                      >
                        <img
                          src={src}
                          alt={`${selectedProduct.name} view ${idx + 1}`}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-info">
                <span className="modal-category">{selectedProduct.category}</span>
                <h3 id="modalTitle">{selectedProduct.name}</h3>
                <div className="modal-price-row">
                  <span className="modal-price">
                    {selectedProduct.price || 'Request Quote'}
                  </span>
                  <span
                    className={`stock-badge ${
                      selectedProduct.inStock ? 'in-stock' : 'out-of-stock'
                    }`}
                  >
                    {selectedProduct.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
                <p className="modal-description">{selectedProduct.description}</p>
                <a
                  href={`mailto:info@amangroup.example.com?subject=${encodeURIComponent(
                    `Product Inquiry: ${selectedProduct.name} (${selectedProduct.id})`
                  )}`}
                  className="btn btn-primary modal-inquire"
                >
                  Inquire About This Product
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
