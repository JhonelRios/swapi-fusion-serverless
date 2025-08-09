import { APIGatewayProxyEvent } from 'aws-lambda';
import { v4 as uuid } from 'uuid';
import { putCustomItem } from '../services/db.service';
import { withAuth } from '../utils/verify-token';

type BodyPayload = Record<string, any>;

const baseHandler = async (event: APIGatewayProxyEvent) => {
  try {
    if (!event.body) {
      return { statusCode: 400, body: JSON.stringify({ message: 'Empty body' }) };
    }

    const parsed: BodyPayload = JSON.parse(event.body);
    const id = uuid();
    const createdAt = new Date().toISOString();

    const item = {
      id,
      createdAt,
      payload: parsed,
    };

    await putCustomItem(item);

    return {
      statusCode: 201,
      body: JSON.stringify({ id, createdAt }),
    };
  } catch (error: any) {
    console.error('store.handler error', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error?.message }),
    };
  }
};

export const handler = withAuth(baseHandler);
