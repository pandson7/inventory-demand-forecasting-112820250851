# AWS Architecture Diagrams - Inventory Demand Forecasting MVP

This directory contains AWS architecture diagrams for the inventory demand forecasting MVP system.

## Generated Diagrams

### 1. Main Architecture Diagram (`inventory-demand-forecasting-architecture.png`)
- **Purpose**: Shows the complete system architecture with all components
- **Components**:
  - React Frontend (locally hosted)
  - API Gateway for REST endpoints
  - Lambda functions for business logic
  - DynamoDB tables for data storage
- **Key Features**:
  - Serverless architecture using AWS Lambda
  - RESTful API design with API Gateway
  - NoSQL data storage with DynamoDB
  - Separation of concerns with dedicated Lambda functions

### 2. Data Flow Diagram (`forecasting-data-flow.png`)
- **Purpose**: Illustrates the data processing flow for demand forecasting
- **Process Flow**:
  1. User uploads CSV sales data
  2. Data is processed and stored in DynamoDB
  3. Forecasting engine analyzes historical data
  4. Predictions are generated and stored
  5. Dashboard displays results and recommendations
- **Algorithms**: Moving averages, seasonal analysis, linear regression

### 3. Deployment Architecture (`deployment-architecture.png`)
- **Purpose**: Shows development and production deployment environments
- **Development Environment**:
  - Local React development server
  - AWS SAM for local Lambda testing
  - DynamoDB Local for development
- **Production Environment**:
  - AWS Cloud services
  - CloudWatch monitoring and logging
  - AWS CDK for Infrastructure as Code

## Architecture Principles

### Serverless Design
- No server management required
- Automatic scaling based on demand
- Pay-per-use pricing model
- High availability and fault tolerance

### Data Storage Strategy
- **SalesData Table**: Historical sales records with product and date keys
- **Products Table**: Product catalog with metadata
- **Forecasts Table**: Generated predictions with confidence intervals
- **InventoryLevels Table**: Current stock information

### API Design
- RESTful endpoints for all operations
- JSON request/response format
- Proper HTTP status codes
- Input validation and error handling

### Security Considerations
- API Gateway throttling and request validation
- IAM roles with least privilege access
- Input sanitization for all user uploads
- CORS configuration for frontend-backend communication

## Performance Requirements
- API response time: < 2 seconds for forecast generation
- Support for files up to 10MB
- Concurrent users: Up to 50 simultaneous users
- Forecast accuracy target: 80% for products with sufficient historical data

## Monitoring and Observability
- CloudWatch Logs for Lambda function logging
- CloudWatch Metrics for performance monitoring
- API Gateway access logs
- Error tracking and alerting

## Technology Stack
- **Frontend**: React.js with local hosting
- **Backend**: Node.js Lambda functions
- **Database**: Amazon DynamoDB
- **API**: AWS API Gateway
- **Infrastructure**: AWS CDK (TypeScript)
- **Monitoring**: Amazon CloudWatch
