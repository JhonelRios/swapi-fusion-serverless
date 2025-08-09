import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

const offlineConfig = {
  region: 'localhost',
  endpoint: 'http://localhost:8000',
  // You might also need to provide dummy credentials
  credentials: {
    accessKeyId: 'fakeMyKeyId',
    secretAccessKey: 'fakeSecretAccessKey',
  },
};

const ddbClient = new DynamoDBClient(process.env.IS_OFFLINE ? offlineConfig : {});
export const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

export async function getCache(cacheKey: string) {
  return await ddbDocClient.send(
    new GetCommand({ TableName: process.env.DDB_CACHE_TABLE!, Key: { cacheKey } })
  );
}

export async function putCache(cacheKey: string, data: any, ttlSeconds = 1800) {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + ttlSeconds;
  return await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.DDB_CACHE_TABLE!,
      Item: { cacheKey, data, createdAt: now, expiresAt },
    })
  );
}

export async function putHistory(item: any) {
  const now = Math.floor(Date.now() / 1000);
  return await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.DDB_HISTORY_TABLE!,
      Item: { pk: 'fusion', sk: now, id: item.id ?? now, data: item },
    })
  );
}

export async function putCustomItem(item: Record<string, any>) {
  return ddbDocClient.send(
    new PutCommand({
      TableName: process.env.DDB_CUSTOM_TABLE!,
      Item: item,
    })
  );
}

export async function queryHistory(limit = 10, startKey?: any) {
  const params: any = {
    TableName: process.env.DDB_HISTORY_TABLE!,
    KeyConditionExpression: 'pk = :p',
    ExpressionAttributeValues: { ':p': 'fusion' },
    Limit: limit,
    ScanIndexForward: false,
  };
  if (startKey) params.ExclusiveStartKey = startKey;
  return ddbDocClient.send(new QueryCommand(params));
}
