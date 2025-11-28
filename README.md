# Inventory Demand Forecasting System

A comprehensive cloud-native solution for inventory demand forecasting using AWS services, built with React frontend and AWS CDK infrastructure.

## Project Overview

This system provides intelligent inventory demand forecasting capabilities using machine learning and real-time data processing. It helps businesses optimize inventory levels, reduce costs, and improve customer satisfaction through accurate demand predictions.

## Architecture

The system is built using a modern serverless architecture on AWS:

- **Frontend**: React application with TypeScript and Tailwind CSS
- **Backend**: AWS Lambda functions with API Gateway
- **Data Processing**: Amazon SageMaker for ML model training and inference
- **Data Storage**: Amazon S3 for data lake, DynamoDB for real-time data
- **Analytics**: Amazon QuickSight for business intelligence
- **Infrastructure**: AWS CDK for Infrastructure as Code

## Features

- Real-time demand forecasting
- Historical data analysis
- Interactive dashboards
- Automated model retraining
- Scalable serverless architecture
- Cost-optimized infrastructure

## Project Structure

```
├── frontend/                 # React frontend application
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/                  # AWS CDK infrastructure
│   ├── lib/
│   ├── bin/
│   └── cdk.json
├── specs/                    # Project specifications
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── generated-diagrams/       # Architecture diagrams
├── pricing/                  # Cost analysis
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- AWS CLI configured
- AWS CDK CLI installed

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Backend Deployment

```bash
cd backend
npm install
npm run build
cdk deploy
```

## Documentation

- [Requirements](specs/requirements.md) - Detailed project requirements
- [Design](specs/design.md) - System architecture and design decisions
- [Tasks](specs/tasks.md) - Implementation roadmap
- [Cost Analysis](pricing/cost-analysis.md) - Detailed cost breakdown
- [Architecture Diagrams](generated-diagrams/) - Visual system architecture

## Cost Estimation

The system is designed to be cost-effective with estimated monthly costs:
- Development: ~$50-100/month
- Production: ~$200-500/month (depending on usage)

See [pricing analysis](pricing/) for detailed cost breakdown.

## Contributing

This project follows standard development practices:
1. Fork the repository
2. Create a feature branch
3. Make changes and test
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or support, please refer to the project documentation or create an issue in the repository.
