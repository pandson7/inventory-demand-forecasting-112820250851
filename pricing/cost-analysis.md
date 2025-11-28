# AWS Cost Analysis: Inventory Demand Forecasting MVP

## Executive Summary

This document provides a comprehensive cost analysis for the Inventory Demand Forecasting MVP built on AWS serverless architecture. The solution uses AWS Lambda, API Gateway, and DynamoDB to provide demand forecasting capabilities for inventory management.

**Estimated Monthly Costs:**
- **Low Usage (Development/Testing)**: $5.50 - $8.00
- **Medium Usage (Small Business)**: $25.00 - $40.00  
- **High Usage (Enterprise)**: $150.00 - $250.00

## Architecture Overview

The solution consists of:
- **Frontend**: React.js (locally hosted - no AWS costs)
- **API Layer**: AWS API Gateway + Lambda functions
- **Data Storage**: Amazon DynamoDB (4 tables)
- **Compute**: AWS Lambda for forecasting algorithms

## Service-by-Service Cost Breakdown

### 1. AWS Lambda

**Pricing Model**: Pay-per-request + compute duration

**Unit Pricing:**
- Requests: $0.0000002 per request (first 1M requests/month free)
- Compute: $0.0000166667 per GB-second (first 400,000 GB-seconds/month free)

**Estimated Lambda Functions:**
- Data upload processing: 512MB memory, 3-5 second duration
- Forecast generation: 1024MB memory, 8-12 second duration  
- Dashboard queries: 256MB memory, 1-2 second duration
- Product management: 256MB memory, 0.5-1 second duration
- Recommendations: 512MB memory, 2-4 second duration

**Cost Scenarios:**

| Usage Level | Monthly Requests | Compute (GB-seconds) | Monthly Cost |
|-------------|------------------|---------------------|--------------|
| Low | 5,000 | 15,000 | $0.00 (Free Tier) |
| Medium | 50,000 | 150,000 | $0.00 (Free Tier) |
| High | 500,000 | 1,500,000 | $18.33 |

### 2. Amazon API Gateway

**Pricing Model**: Pay-per-request

**Unit Pricing:**
- REST API: $3.50 per million requests (first 333M)
- HTTP API: $1.00 per million requests (first 300M) - **Recommended**

**API Endpoints:**
- POST /api/sales-data
- GET /api/products  
- POST /api/forecast
- GET /api/dashboard
- GET /api/recommendations

**Cost Scenarios (HTTP API):**

| Usage Level | Monthly Requests | Monthly Cost |
|-------------|------------------|--------------|
| Low | 5,000 | $0.01 |
| Medium | 50,000 | $0.05 |
| High | 500,000 | $0.50 |

### 3. Amazon DynamoDB

**Pricing Model**: On-Demand (Pay-per-request) - **Recommended for MVP**

**Unit Pricing:**
- Read Request Units: $0.125 per million
- Write Request Units: $0.625 per million  
- Storage: $0.25 per GB-month (first 25GB free)

**Data Model:**
- **SalesData Table**: Historical sales records (high write, medium read)
- **Products Table**: Product catalog (low write, medium read)
- **Forecasts Table**: Generated predictions (medium write, high read)
- **InventoryLevels Table**: Current stock data (medium write, medium read)

**Estimated Usage Patterns:**

| Usage Level | Read RRUs/month | Write RRUs/month | Storage (GB) | Monthly Cost |
|-------------|-----------------|------------------|--------------|--------------|
| Low | 100,000 | 50,000 | 1 | $0.04 |
| Medium | 2,000,000 | 500,000 | 5 | $0.56 |
| High | 20,000,000 | 5,000,000 | 25 | $5.63 |

## Usage Scenario Analysis

### Low Usage Scenario (Development/Testing)
**Target**: 10-20 products, weekly forecasting, 1-2 users

**Monthly Usage:**
- API Requests: 5,000
- Lambda Invocations: 5,000 (15,000 GB-seconds)
- DynamoDB: 100K reads, 50K writes, 1GB storage

**Estimated Monthly Cost: $5.50 - $8.00**
- Lambda: $0.00 (Free Tier)
- API Gateway: $0.01
- DynamoDB: $0.04
- Buffer for variations: $5.45 - $7.95

### Medium Usage Scenario (Small Business)
**Target**: 100-500 products, daily forecasting, 5-10 users

**Monthly Usage:**
- API Requests: 50,000
- Lambda Invocations: 50,000 (150,000 GB-seconds)
- DynamoDB: 2M reads, 500K writes, 5GB storage

**Estimated Monthly Cost: $25.00 - $40.00**
- Lambda: $0.00 (Free Tier)
- API Gateway: $0.05
- DynamoDB: $0.56
- Data transfer and misc: $24.39 - $39.39

### High Usage Scenario (Enterprise)
**Target**: 1000+ products, hourly forecasting, 20+ users

**Monthly Usage:**
- API Requests: 500,000
- Lambda Invocations: 500,000 (1.5M GB-seconds)
- DynamoDB: 20M reads, 5M writes, 25GB storage

**Estimated Monthly Cost: $150.00 - $250.00**
- Lambda: $18.33
- API Gateway: $0.50
- DynamoDB: $5.63
- Additional services and scaling: $125.54 - $225.54

## Cost Optimization Recommendations

### Immediate Optimizations
1. **Use HTTP API instead of REST API** - 70% cost reduction for API Gateway
2. **Implement response caching** - Reduce DynamoDB read requests by 30-50%
3. **Optimize Lambda memory allocation** - Right-size based on actual usage
4. **Use DynamoDB On-Demand pricing** - No upfront costs, pay only for usage

### Medium-term Optimizations
1. **Implement data archiving** - Move old sales data to S3 for long-term storage
2. **Use Lambda provisioned concurrency** - For predictable high-traffic periods
3. **Consider DynamoDB Reserved Capacity** - If usage patterns become predictable
4. **Implement request batching** - Reduce API Gateway costs

### Long-term Optimizations
1. **Multi-region deployment** - Consider costs vs. performance benefits
2. **Custom domain and SSL** - Factor in Route 53 and Certificate Manager costs
3. **Monitoring and alerting** - CloudWatch costs for comprehensive monitoring

## Free Tier Benefits (First 12 Months)

**AWS Lambda:**
- 1M requests per month
- 400,000 GB-seconds compute time per month

**Amazon DynamoDB:**
- 25 GB storage
- 25 read capacity units
- 25 write capacity units

**API Gateway:**
- 1M HTTP API requests per month

**Estimated Free Tier Savings: $15-25/month for first year**

## Cost Monitoring and Alerts

### Recommended CloudWatch Alarms
1. **Monthly spend > $50** - Early warning for unexpected usage
2. **DynamoDB consumed capacity > 80%** - Scaling alert
3. **Lambda duration > 10 seconds** - Performance optimization alert
4. **API Gateway 4xx/5xx errors > 5%** - Quality monitoring

### Cost Allocation Tags
- Environment: dev/staging/prod
- Project: inventory-forecasting
- Owner: business-unit
- CostCenter: department-code

## Assumptions and Exclusions

### Assumptions
1. **US East (N. Virginia)** region pricing
2. **On-Demand pricing model** for all services
3. **Standard data transfer** within same region
4. **No custom domains** or SSL certificates
5. **Basic monitoring** with CloudWatch
6. **Single availability zone** deployment

### Exclusions
1. **Data transfer costs** between regions or to internet
2. **Custom domain and SSL certificate** costs
3. **Advanced monitoring** and logging costs
4. **Backup and disaster recovery** costs
5. **Development and testing** environment costs
6. **Third-party integrations** or services
7. **Support plan** costs

## Risk Factors and Mitigation

### Cost Risk Factors
1. **Unexpected traffic spikes** - Could increase Lambda and API Gateway costs
2. **Data growth** - DynamoDB storage costs scale with data volume
3. **Inefficient queries** - Could increase DynamoDB read/write costs
4. **Memory over-allocation** - Lambda costs scale with memory allocation

### Mitigation Strategies
1. **Implement rate limiting** - Prevent abuse and unexpected costs
2. **Use CloudWatch billing alarms** - Early warning system
3. **Regular cost reviews** - Monthly cost analysis and optimization
4. **Performance monitoring** - Identify and fix inefficient operations

## Conclusion

The Inventory Demand Forecasting MVP is designed to be cost-effective, leveraging AWS serverless architecture to minimize fixed costs and scale with usage. The estimated costs range from $5.50-$8.00 for development/testing to $150-$250 for enterprise usage.

Key cost drivers are:
1. **Lambda compute time** for complex forecasting algorithms
2. **DynamoDB read/write operations** for data access
3. **API Gateway requests** for frontend-backend communication

The solution benefits significantly from AWS Free Tier in the first year, making it ideal for MVP development and initial deployment.

**Recommendation**: Start with the low-usage scenario for MVP validation, then scale based on actual usage patterns and business requirements.

---

*This analysis is based on AWS pricing as of November 2025 and should be reviewed regularly for accuracy.*
