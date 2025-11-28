import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Product {
  product_id: string;
  name: string;
  category: string;
}

interface ForecastGeneratorProps {
  apiBaseUrl: string;
  products: Product[];
}

const ForecastGenerator: React.FC<ForecastGeneratorProps> = ({ apiBaseUrl, products }) => {
  const [selectedProduct, setSelectedProduct] = useState('');
  const [forecastWeeks, setForecastWeeks] = useState(8);
  const [currentInventory, setCurrentInventory] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [forecast, setForecast] = useState<any>(null);
  const [error, setError] = useState('');

  const handleGenerateForecast = async () => {
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }

    setGenerating(true);
    setError('');
    setForecast(null);

    try {
      const response = await fetch(`${apiBaseUrl}/forecast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: selectedProduct,
          forecast_weeks: forecastWeeks,
          current_inventory: currentInventory,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setForecast(result);
      } else {
        setError(result.error || 'Failed to generate forecast');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate forecast');
    } finally {
      setGenerating(false);
    }
  };

  const getChartData = () => {
    if (!forecast || !forecast.predictions) return null;

    const labels = forecast.predictions.map((_: any, index: number) => `Week ${index + 1}`);
    const predictedData = forecast.predictions.map((p: any) => p.predicted_demand);
    const upperBound = forecast.predictions.map((p: any) => p.confidence_upper);
    const lowerBound = forecast.predictions.map((p: any) => p.confidence_lower);

    return {
      labels,
      datasets: [
        {
          label: 'Predicted Demand',
          data: predictedData,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1,
        },
        {
          label: 'Upper Confidence',
          data: upperBound,
          borderColor: 'rgba(255, 99, 132, 0.5)',
          backgroundColor: 'rgba(255, 99, 132, 0.1)',
          fill: false,
          borderDash: [5, 5],
        },
        {
          label: 'Lower Confidence',
          data: lowerBound,
          borderColor: 'rgba(255, 99, 132, 0.5)',
          backgroundColor: 'rgba(255, 99, 132, 0.1)',
          fill: false,
          borderDash: [5, 5],
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Demand Forecast',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="forecast-generator">
      <h2>Generate Demand Forecast</h2>
      
      <div className="forecast-form">
        <div className="form-group">
          <label htmlFor="product-select">Select Product:</label>
          <select
            id="product-select"
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            disabled={generating}
          >
            <option value="">Choose a product...</option>
            {products.map((product) => (
              <option key={product.product_id} value={product.product_id}>
                {product.product_id} - {product.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="forecast-weeks">Forecast Period (weeks):</label>
          <input
            id="forecast-weeks"
            type="number"
            min="4"
            max="12"
            value={forecastWeeks}
            onChange={(e) => setForecastWeeks(parseInt(e.target.value))}
            disabled={generating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="current-inventory">Current Inventory:</label>
          <input
            id="current-inventory"
            type="number"
            min="0"
            value={currentInventory}
            onChange={(e) => setCurrentInventory(parseInt(e.target.value))}
            disabled={generating}
          />
        </div>

        <button
          onClick={handleGenerateForecast}
          disabled={generating || !selectedProduct}
          className="generate-button"
        >
          {generating ? 'Generating...' : 'Generate Forecast'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {forecast && (
        <div className="forecast-results">
          <div className="forecast-summary">
            <h3>Forecast Summary</h3>
            <div className="summary-grid">
              <div className="summary-item">
                <label>Product:</label>
                <span>{forecast.product_id}</span>
              </div>
              <div className="summary-item">
                <label>Forecast Period:</label>
                <span>{forecast.forecast_period}</span>
              </div>
              <div className="summary-item">
                <label>Trend Direction:</label>
                <span className={`trend ${forecast.trend_direction}`}>
                  {forecast.trend_direction}
                </span>
              </div>
              <div className="summary-item">
                <label>Current Inventory:</label>
                <span>{forecast.current_inventory}</span>
              </div>
            </div>
          </div>

          {forecast.recommendations && (
            <div className="recommendations">
              <h3>Inventory Recommendations</h3>
              <div className="recommendations-grid">
                <div className="recommendation-item">
                  <label>Safety Stock:</label>
                  <span>{forecast.recommendations.safety_stock}</span>
                </div>
                <div className="recommendation-item">
                  <label>Recommended Order:</label>
                  <span>{forecast.recommendations.recommended_order_quantity}</span>
                </div>
                <div className="recommendation-item">
                  <label>Stockout Risk:</label>
                  <span className={`risk ${forecast.recommendations.stockout_risk}`}>
                    {forecast.recommendations.stockout_risk}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="forecast-chart">
            <h3>Demand Forecast Chart</h3>
            {getChartData() && (
              <Line data={getChartData()!} options={chartOptions} />
            )}
          </div>

          <div className="forecast-table">
            <h3>Weekly Predictions</h3>
            <table>
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Predicted Demand</th>
                  <th>Confidence Range</th>
                </tr>
              </thead>
              <tbody>
                {forecast.predictions.map((prediction: any, index: number) => (
                  <tr key={index}>
                    <td>{prediction.week}</td>
                    <td>{prediction.predicted_demand}</td>
                    <td>
                      {prediction.confidence_lower} - {prediction.confidence_upper}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForecastGenerator;
