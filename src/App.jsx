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

export default function App() {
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

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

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
          <a href="#home" className="brand">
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
            <a href="#home" onClick={() => setNavOpen(false)}>Home</a>
            <a href="#products" onClick={() => setNavOpen(false)}>Products</a>
            <a href="#about" onClick={() => setNavOpen(false)}>About</a>
            <a href="#contact" className="nav-cta" onClick={() => setNavOpen(false)}>
              Contact Us
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="container hero-inner">
          <span className="hero-badge">Quality Products &bull; Trusted Service</span>
          <h1>
            Discover Our Curated Collection at{' '}
            <span className="highlight">Aman Group</span>
          </h1>
          <p className="hero-subtitle">
            Explore reliable electrical appliances and everyday essentials designed for modern homes.
          </p>
          <div className="hero-actions">
            <a href="#products" className="btn btn-primary">
              Browse Products
            </a>
            <a href="#contact" className="btn btn-secondary">
              Get in Touch
            </a>
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section id="products" className="products-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Products</h2>
            <p>Browse by category or search for what you need.</p>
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
                placeholder="Search products..."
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

      {/* About Section */}
      <section id="about" className="about-section">
        <div className="container about-inner">
          <div className="about-content">
            <h2>About Aman Group</h2>
            <p>
              At <strong>Aman Group</strong>, we focus on delivering reliable, well-crafted
              products with transparent pricing and responsive customer support. Whether you
              are outfitting a workspace or upgrading your home, our catalog is curated to
              bring lasting value.
            </p>
          </div>
          <div className="about-stats">
            <div className="stat-card">
              <span className="stat-value">100%</span>
              <span className="stat-label">Quality Checked</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">Fast</span>
              <span className="stat-label">Order Inquiries</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">Direct</span>
              <span className="stat-label">Customer Support</span>
            </div>
          </div>
        </div>
      </section>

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
            <a href="tel:+1234567890" className="contact-card">
              <span className="contact-title">Call / WhatsApp</span>
              <span className="contact-detail">+1 (234) 567-890</span>
            </a>
            <div className="contact-card">
              <span className="contact-title">Business Hours</span>
              <span className="contact-detail">Mon – Sat, 9:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <p>&copy; {new Date().getFullYear()} Aman Group. All rights reserved.</p>
          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#products">Products</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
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
