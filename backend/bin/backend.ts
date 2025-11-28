#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { InventoryDemandForecastingStack112820250851 } from '../lib/backend-stack';

const app = new cdk.App();
new InventoryDemandForecastingStack112820250851(app, 'InventoryDemandForecastingStack112820250851', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
