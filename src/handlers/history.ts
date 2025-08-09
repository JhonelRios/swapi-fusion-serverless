import { APIGatewayProxyEvent } from 'aws-lambda';
import { queryHistory } from '../services/db.service';
import { withAuth } from '../utils/verify-token';
import logger from '../utils/logger';

function decodeStartKey(param?: string) {
  if (!param) return undefined;
  try {
    const json = Buffer.from(param, 'base64').toString('utf-8');
    return JSON.parse(json);
  } catch {
    logger.warn({ param }, 'Failed to decode startKey');
    return undefined;
  }
}

const baseHandler = async (event: APIGatewayProxyEvent) => {
  logger.info({ query: event.queryStringParameters }, 'Start history handler');

  try {
    const q = event.queryStringParameters || {};
    const limit = q.limit ? Math.max(1, Math.min(100, Number(q.limit))) : 10;
    const startKey = decodeStartKey(q.startKey);

    logger.debug({ limit, startKey }, 'Parameters parsed');

    const res: any = await queryHistory(limit, startKey);

    const lastEvaluatedKey = res.LastEvaluatedKey ?? null;
    const encodedNext = lastEvaluatedKey
      ? Buffer.from(JSON.stringify(lastEvaluatedKey)).toString('base64')
      : null;

    logger.info({ count: res.Count, nextStartKey: encodedNext }, 'History fetched');

    return {
      statusCode: 200,
      body: JSON.stringify({
        items: res.Items ?? [],
        count: res.Count ?? 0,
        nextStartKey: encodedNext,
      }),
    };
  } catch (error: any) {
    logger.error('history.handler error', error);

    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error?.message }),
    };
  }
};

export const handler = withAuth(baseHandler);
