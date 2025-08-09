import {
  APIGatewayProxyHandler,
  APIGatewayProxyEvent,
  Context,
  APIGatewayProxyResult,
} from 'aws-lambda';
import jwt from 'jsonwebtoken';
import { SECRET } from './constants';

function verifyToken(authHeader?: string) {
  if (!authHeader) throw new Error('No authorization header');
  const token = authHeader.replace('Bearer ', '');
  try {
    return jwt.verify(token, SECRET);
  } catch {
    throw new Error('Invalid token');
  }
}

export function withAuth(
  handler: (event: APIGatewayProxyEvent, context: Context) => Promise<APIGatewayProxyResult>
): APIGatewayProxyHandler {
  return async (event: APIGatewayProxyEvent, context: Context) => {
    try {
      const authHeader = event.headers.Authorization || event.headers.authorization;
      verifyToken(authHeader);
      return await handler(event, context);
    } catch (error: any) {
      return {
        statusCode: 401,
        body: JSON.stringify({ message: error.message }),
      };
    }
  };
}
