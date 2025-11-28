import React from 'react';

interface DashboardProps {
  data: any;
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  if (!data) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>
      
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Products</h3>
          <div className="metric-value">{data.metrics?.total_products || 0}</div>
        </div>
        
        <div className="metric-card">
          <h3>Total Sales</h3>
          <div className="metric-value">{data.metrics?.total_sales || 0}</div>
        </div>
        
        <div className="metric-card">
          <h3>Active Forecasts</h3>
          <div className="metric-value">{data.metrics?.active_forecasts || 0}</div>
        </div>
        
        <div className="metric-card">
          <h3>Inventory Alerts</h3>
          <div className="metric-value alert">{data.metrics?.inventory_alerts || 0}</div>
        </div>
      </div>

      {data.category_breakdown && (
        <div className="category-section">
          <h3>Sales by Category</h3>
          <div className="category-list">
            {Object.entries(data.category_breakdown).map(([category, sales]: [string, any]) => (
              <div key={category} className="category-item">
                <span className="category-name">{category}</span>
                <span className="category-sales">{sales} units</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.alerts && data.alerts.length > 0 && (
        <div className="alerts-section">
          <h3>Inventory Alerts</h3>
          <div className="alerts-list">
            {data.alerts.map((alert: any, index: number) => (
              <div key={index} className={`alert-item ${alert.severity}`}>
                <strong>{alert.product_id}</strong>: {alert.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
