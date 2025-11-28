import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class InventoryDemandForecastingStack112820250851 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '112820250851';

    // DynamoDB Tables
    const salesDataTable = new dynamodb.Table(this, `SalesDataTable${suffix}`, {
      tableName: `SalesData-${suffix}`,
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    salesDataTable.addGlobalSecondaryIndex({
      indexName: 'ProductDateIndex',
      partitionKey: { name: 'product_id', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'date', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5
    });

    const productsTable = new dynamodb.Table(this, `ProductsTable${suffix}`, {
      tableName: `Products-${suffix}`,
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    const forecastsTable = new dynamodb.Table(this, `ForecastsTable${suffix}`, {
      tableName: `Forecasts-${suffix}`,
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY
    });

    // Lambda Functions
    const uploadSalesDataFunction = new lambda.Function(this, `UploadSalesDataFunction${suffix}`, {
      functionName: `upload-sales-data-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { sales_data } = JSON.parse(event.body);
    
    if (!sales_data || !Array.isArray(sales_data)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Invalid sales_data format' })
      };
    }

    const items = [];
    for (const record of sales_data) {
      if (!record.product_id || !record.date || !record.quantity_sold || !record.price) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Missing required fields: product_id, date, quantity_sold, price' })
        };
      }

      const timestamp = new Date(record.date).getTime();
      items.push({
        pk: \`PRODUCT#\${record.product_id}\`,
        sk: \`SALE#\${timestamp}\`,
        product_id: record.product_id,
        date: record.date,
        quantity_sold: Number(record.quantity_sold),
        price: Number(record.price),
        category: record.category || 'electronics'
      });
    }

    // Batch write items
    const batches = [];
    for (let i = 0; i < items.length; i += 25) {
      batches.push(items.slice(i, i + 25));
    }

    for (const batch of batches) {
      const params = {
        RequestItems: {
          '${salesDataTable.tableName}': batch.map(item => ({
            PutRequest: { Item: item }
          }))
        }
      };
      await docClient.send(new BatchWriteCommand(params));
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        message: 'Sales data uploaded successfully',
        records_processed: items.length
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        SALES_DATA_TABLE: salesDataTable.tableName,
        PRODUCTS_TABLE: productsTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName
      }
    });

    const getProductsFunction = new lambda.Function(this, `GetProductsFunction${suffix}`, {
      functionName: `get-products-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // Get unique products from sales data
    const params = {
      TableName: process.env.SALES_DATA_TABLE,
      ProjectionExpression: 'product_id, category'
    };

    const result = await docClient.send(new ScanCommand(params));
    const uniqueProducts = {};
    
    result.Items.forEach(item => {
      if (!uniqueProducts[item.product_id]) {
        uniqueProducts[item.product_id] = {
          product_id: item.product_id,
          category: item.category || 'electronics',
          name: \`Product \${item.product_id}\`
        };
      }
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        products: Object.values(uniqueProducts)
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        SALES_DATA_TABLE: salesDataTable.tableName,
        PRODUCTS_TABLE: productsTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName
      }
    });

    const generateForecastFunction = new lambda.Function(this, `GenerateForecastFunction${suffix}`, {
      functionName: `generate-forecast-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      timeout: cdk.Duration.seconds(30),
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

function calculateMovingAverage(data, window) {
  const result = [];
  for (let i = window - 1; i < data.length; i++) {
    const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / window);
  }
  return result;
}

function generateForecast(historicalData, weeks) {
  if (historicalData.length < 12) {
    throw new Error('Insufficient data: minimum 12 weeks required');
  }

  const quantities = historicalData.map(d => d.quantity_sold);
  const ma4 = calculateMovingAverage(quantities, 4);
  const ma8 = calculateMovingAverage(quantities, 8);
  
  const trend = ma4.length > 0 ? ma4[ma4.length - 1] : quantities[quantities.length - 1];
  const variance = quantities.reduce((sum, val) => sum + Math.pow(val - trend, 2), 0) / quantities.length;
  const stdDev = Math.sqrt(variance);

  const predictions = [];
  for (let i = 0; i < weeks; i++) {
    const basePredict = Math.max(0, trend + (Math.random() - 0.5) * stdDev * 0.2);
    predictions.push({
      week: i + 1,
      predicted_demand: Math.round(basePredict),
      confidence_lower: Math.round(Math.max(0, basePredict - stdDev)),
      confidence_upper: Math.round(basePredict + stdDev)
    });
  }

  return {
    predictions,
    confidence_interval: { lower: Math.round(trend - stdDev), upper: Math.round(trend + stdDev) },
    trend_direction: ma4.length > 1 && ma4[ma4.length - 1] > ma4[ma4.length - 2] ? 'increasing' : 'decreasing'
  };
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { product_id, forecast_weeks = 8, current_inventory = 0 } = JSON.parse(event.body);

    if (!product_id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'product_id is required' })
      };
    }

    // Get historical sales data
    const params = {
      TableName: process.env.SALES_DATA_TABLE,
      KeyConditionExpression: 'pk = :pk',
      ExpressionAttributeValues: {
        ':pk': \`PRODUCT#\${product_id}\`
      },
      ScanIndexForward: true
    };

    const result = await docClient.send(new QueryCommand(params));
    
    if (result.Items.length < 12) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          error: 'Insufficient historical data',
          message: \`Need minimum 12 weeks of data, found \${result.Items.length} records\`
        })
      };
    }

    // Group by week and sum quantities
    const weeklyData = {};
    result.Items.forEach(item => {
      const date = new Date(item.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { quantity_sold: 0, date: weekKey };
      }
      weeklyData[weekKey].quantity_sold += item.quantity_sold;
    });

    const historicalData = Object.values(weeklyData).sort((a, b) => new Date(a.date) - new Date(b.date));

    const forecast = generateForecast(historicalData, forecast_weeks);

    // Calculate inventory recommendations
    const totalDemand = forecast.predictions.reduce((sum, p) => sum + p.predicted_demand, 0);
    const safetyStock = Math.round(forecast.confidence_interval.upper * 0.2);
    const recommendedOrder = Math.max(0, totalDemand + safetyStock - current_inventory);

    const forecastData = {
      ...forecast,
      product_id,
      forecast_period: \`\${forecast_weeks} weeks\`,
      current_inventory,
      recommendations: {
        safety_stock: safetyStock,
        recommended_order_quantity: recommendedOrder,
        stockout_risk: current_inventory < totalDemand ? 'high' : 'low'
      },
      generated_at: new Date().toISOString()
    };

    // Store forecast
    await docClient.send(new PutCommand({
      TableName: process.env.FORECASTS_TABLE,
      Item: {
        pk: \`FORECAST#\${product_id}\`,
        sk: \`PERIOD#\${new Date().toISOString().split('T')[0]}\`,
        ...forecastData
      }
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(forecastData)
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message || 'Internal server error' })
    };
  }
};
      `),
      environment: {
        SALES_DATA_TABLE: salesDataTable.tableName,
        PRODUCTS_TABLE: productsTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName
      }
    });

    const getDashboardFunction = new lambda.Function(this, `GetDashboardFunction${suffix}`, {
      functionName: `get-dashboard-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // Get sales data summary
    const salesResult = await docClient.send(new ScanCommand({
      TableName: process.env.SALES_DATA_TABLE,
      ProjectionExpression: 'product_id, quantity_sold, category'
    }));

    const products = new Set();
    let totalSales = 0;
    const categories = {};

    salesResult.Items.forEach(item => {
      products.add(item.product_id);
      totalSales += item.quantity_sold;
      const cat = item.category || 'electronics';
      categories[cat] = (categories[cat] || 0) + item.quantity_sold;
    });

    // Get recent forecasts
    const forecastResult = await docClient.send(new ScanCommand({
      TableName: process.env.FORECASTS_TABLE,
      ProjectionExpression: 'product_id, recommendations'
    }));

    const alerts = [];
    forecastResult.Items.forEach(item => {
      if (item.recommendations && item.recommendations.stockout_risk === 'high') {
        alerts.push({
          product_id: item.product_id,
          message: 'High stockout risk - consider reordering',
          severity: 'high'
        });
      }
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        metrics: {
          total_products: products.size,
          total_sales: totalSales,
          active_forecasts: forecastResult.Items.length,
          inventory_alerts: alerts.length
        },
        category_breakdown: categories,
        alerts: alerts.slice(0, 5) // Top 5 alerts
      })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
      `),
      environment: {
        SALES_DATA_TABLE: salesDataTable.tableName,
        PRODUCTS_TABLE: productsTable.tableName,
        FORECASTS_TABLE: forecastsTable.tableName
      }
    });

    // Grant permissions
    salesDataTable.grantReadWriteData(uploadSalesDataFunction);
    salesDataTable.grantReadData(getProductsFunction);
    salesDataTable.grantReadData(generateForecastFunction);
    salesDataTable.grantReadData(getDashboardFunction);
    
    productsTable.grantReadWriteData(getProductsFunction);
    forecastsTable.grantReadWriteData(generateForecastFunction);
    forecastsTable.grantReadData(getDashboardFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, `InventoryForecastingApi${suffix}`, {
      restApiName: `inventory-forecasting-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
      }
    });

    const apiResource = api.root.addResource('api');
    
    const salesDataResource = apiResource.addResource('sales-data');
    salesDataResource.addMethod('POST', new apigateway.LambdaIntegration(uploadSalesDataFunction));

    const productsResource = apiResource.addResource('products');
    productsResource.addMethod('GET', new apigateway.LambdaIntegration(getProductsFunction));

    const forecastResource = apiResource.addResource('forecast');
    forecastResource.addMethod('POST', new apigateway.LambdaIntegration(generateForecastFunction));

    const dashboardResource = apiResource.addResource('dashboard');
    dashboardResource.addMethod('GET', new apigateway.LambdaIntegration(getDashboardFunction));

    // Output API URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL'
    });
  }
}
