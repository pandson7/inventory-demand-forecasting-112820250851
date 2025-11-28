# Technical Design Document

## Architecture Overview

The inventory demand forecasting MVP follows a serverless architecture using AWS services with a React frontend and Node.js backend. The system processes historical sales data, applies statistical forecasting algorithms, and provides actionable inventory recommendations through a web interface.

## System Components

### Frontend Layer
- **Technology**: React.js with local hosting
- **Purpose**: User interface for data upload, forecast visualization, and inventory management
- **Key Features**: Dashboard, charts, data upload forms, export functionality

### API Layer
- **Technology**: AWS API Gateway + Lambda (Node.js runtime)
- **Purpose**: RESTful API endpoints for data operations and forecasting logic
- **Endpoints**:
  - POST /api/sales-data (upload sales data)
  - GET /api/products (retrieve product list)
  - POST /api/forecast (generate demand predictions)
  - GET /api/dashboard (dashboard metrics)
  - GET /api/recommendations (inventory recommendations)

### Data Storage Layer
- **Technology**: Amazon DynamoDB
- **Tables**:
  - SalesData: Stores historical sales records
  - Products: Product catalog with categories
  - Forecasts: Generated predictions and metadata
  - InventoryLevels: Current stock information

### Forecasting Engine
- **Technology**: Node.js with statistical libraries
- **Algorithms**: 
  - Moving averages for trend analysis
  - Seasonal decomposition for pattern recognition
  - Linear regression for demand prediction
  - Safety stock calculations

## Data Models

### SalesData Table (DynamoDB)
```
{
  "pk": "PRODUCT#<product_id>",
  "sk": "SALE#<timestamp>",
  "product_id": "string",
  "date": "string (ISO)",
  "quantity_sold": "number",
  "price": "number",
  "category": "string"
}
```

### Products Table (DynamoDB)
```
{
  "pk": "PRODUCT#<product_id>",
  "sk": "METADATA",
  "product_id": "string",
  "name": "string",
  "category": "string",
  "lead_time_days": "number",
  "created_at": "string (ISO)"
}
```

### Forecasts Table (DynamoDB)
```
{
  "pk": "FORECAST#<product_id>",
  "sk": "PERIOD#<start_date>",
  "product_id": "string",
  "forecast_period": "string",
  "predictions": "array of objects",
  "confidence_interval": "object",
  "generated_at": "string (ISO)"
}
```

## API Specifications

### POST /api/sales-data
**Purpose**: Upload historical sales data
**Request Body**:
```json
{
  "sales_data": [
    {
      "product_id": "string",
      "date": "YYYY-MM-DD",
      "quantity_sold": "number",
      "price": "number"
    }
  ]
}
```

### POST /api/forecast
**Purpose**: Generate demand forecast for a product
**Request Body**:
```json
{
  "product_id": "string",
  "forecast_weeks": "number (4-12)",
  "current_inventory": "number (optional)"
}
```

## Forecasting Algorithm Design

### Data Preprocessing
1. Aggregate daily sales to weekly totals
2. Identify and handle missing data points
3. Detect seasonal patterns using historical analysis
4. Calculate baseline demand trends

### Prediction Logic
1. **Trend Analysis**: Calculate moving averages (4-week, 8-week, 12-week)
2. **Seasonality**: Identify recurring patterns in sales data
3. **Demand Prediction**: Apply weighted combination of trend and seasonal factors
4. **Confidence Intervals**: Calculate prediction uncertainty based on historical variance

### Inventory Recommendations
1. **Safety Stock**: Calculate based on demand variability and lead time
2. **Reorder Point**: Determine optimal reorder triggers
3. **Order Quantity**: Suggest purchase amounts based on forecast and current inventory

## Security Considerations

- API Gateway with throttling and request validation
- Input sanitization for all user uploads
- DynamoDB access through IAM roles with least privilege
- CORS configuration for frontend-backend communication

## Performance Requirements

- API response time: < 2 seconds for forecast generation
- Data upload: Support files up to 10MB
- Concurrent users: Support up to 50 simultaneous users
- Forecast accuracy: Target 80% accuracy for products with sufficient historical data

## Deployment Architecture

### Infrastructure as Code
- **Technology**: AWS CDK (TypeScript)
- **Resources**: Lambda functions, API Gateway, DynamoDB tables, IAM roles

### Development Environment
- Local React development server
- AWS SAM for local Lambda testing
- DynamoDB Local for development testing

## Error Handling

- Comprehensive input validation with specific error messages
- Graceful degradation when insufficient data exists
- Retry logic for transient AWS service errors
- User-friendly error messages in the frontend

## Monitoring and Logging

- CloudWatch logs for Lambda functions
- API Gateway access logs
- DynamoDB metrics monitoring
- Frontend error tracking and user analytics
