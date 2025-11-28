import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import DataUpload from './components/DataUpload';
import ForecastGenerator from './components/ForecastGenerator';
import ProductList from './components/ProductList';

const API_BASE_URL = 'https://3l3j75wv0m.execute-api.us-east-1.amazonaws.com/prod/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchDashboard = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard`);
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchDashboard();
  }, []);

  const handleDataUploaded = () => {
    fetchProducts();
    fetchDashboard();
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Inventory Demand Forecasting</h1>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'upload' ? 'active' : ''}
            onClick={() => setActiveTab('upload')}
          >
            Upload Data
          </button>
          <button 
            className={activeTab === 'products' ? 'active' : ''}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button 
            className={activeTab === 'forecast' ? 'active' : ''}
            onClick={() => setActiveTab('forecast')}
          >
            Generate Forecast
          </button>
        </nav>
      </header>

      <main className="App-main">
        {activeTab === 'dashboard' && (
          <Dashboard data={dashboardData} />
        )}
        {activeTab === 'upload' && (
          <DataUpload 
            apiBaseUrl={API_BASE_URL} 
            onDataUploaded={handleDataUploaded}
          />
        )}
        {activeTab === 'products' && (
          <ProductList products={products} />
        )}
        {activeTab === 'forecast' && (
          <ForecastGenerator 
            apiBaseUrl={API_BASE_URL} 
            products={products}
          />
        )}
      </main>
    </div>
  );
}

export default App;
