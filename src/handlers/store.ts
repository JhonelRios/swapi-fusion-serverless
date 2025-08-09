import { APIGatewayProxyEvent } from 'aws-lambda';
import { v4 as uuid } from 'uuid';
import { putCustomItem } from '../services/db.service';
import { withAuth } from '../utils/verify-token';
import logger from '../utils/logger';

type BodyPayload = Record<string, any>;

const baseHandler = async (event: APIGatewayProxyEvent) => {
  logger.info('store handler started');

  try {
    if (!event.body) {
      logger.warn('Empty body in request');

      return { statusCode: 400, body: JSON.stringify({ message: 'Empty body' }) };
    }

    const parsed: BodyPayload = JSON.parse(event.body);
    logger.debug({ parsed }, 'Parsed request body');

    const id = uuid();
    const createdAt = new Date().toISOString();

    const item = {
      id,
      createdAt,
      payload: parsed,
    };

    await putCustomItem(item);

    logger.info({ id, createdAt }, 'Item stored successfully');

    return {
      statusCode: 201,
      body: JSON.stringify({ id, createdAt }),
    };
  } catch (error: any) {
    logger.error('store.handler error', error);

    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error?.message }),
    };
  }
};

export const handler = withAuth(baseHandler);
