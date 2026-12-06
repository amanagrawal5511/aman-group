# Aman Group — Product Showcase Website (React + Vite)

A fast, mobile-responsive React website for **Aman Group** to showcase products, ready for **GitHub Pages**.

---

## How to Add a New Product

Adding a product takes two simple steps (no React code changes needed):

1. **Add your product image(s)** to `public/assets/images/products/` (e.g. `public/assets/images/products/my-product.jpg`).
2. **Add a JSON entry** to `public/data/products.json`:

```json
{
  "id": "ag-007",
  "name": "My New Product",
  "category": "Home Appliances",
  "price": "$79.00",
  "image": "assets/images/products/my-product.jpg",
  "images": [
    "assets/images/products/my-product.jpg",
    "assets/images/products/my-product-2.jpg"
  ],
  "description": "A clear description of the product.",
  "inStock": true
}
```

- `category`: Any new category name you add will automatically appear in the filter bar.
- `images`: Optional array for multiple photos in the product detail modal.

---

## Local Development

```bash
npm install
npm run dev
```

---

## Deploying to GitHub Pages

1. Push this repository to GitHub (on the `main` branch).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and deploy `dist/` on every push to `main`.
