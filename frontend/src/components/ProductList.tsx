import React from 'react';

interface Product {
  product_id: string;
  name: string;
  category: string;
}

interface ProductListProps {
  products: Product[];
}

const ProductList: React.FC<ProductListProps> = ({ products }) => {
  if (!products || products.length === 0) {
    return (
      <div className="product-list">
        <h2>Products</h2>
        <p>No products found. Please upload sales data first.</p>
      </div>
    );
  }

  const groupedProducts = products.reduce((acc, product) => {
    const category = product.category || 'uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(product);
    return acc;
  }, {} as Record<string, Product[]>);

  return (
    <div className="product-list">
      <h2>Products ({products.length})</h2>
      
      {Object.entries(groupedProducts).map(([category, categoryProducts]) => (
        <div key={category} className="category-group">
          <h3 className="category-title">
            {category.charAt(0).toUpperCase() + category.slice(1)} ({categoryProducts.length})
          </h3>
          
          <div className="products-grid">
            {categoryProducts.map((product) => (
              <div key={product.product_id} className="product-card">
                <div className="product-id">{product.product_id}</div>
                <div className="product-name">{product.name}</div>
                <div className="product-category">{product.category}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
