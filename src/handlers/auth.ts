import { APIGatewayProxyHandler } from 'aws-lambda';
import jwt from 'jsonwebtoken';
import { SECRET } from '../utils/constants';

export const handler: APIGatewayProxyHandler = async () => {
  try {
    const payload = { user: 'test' };
    const token = jwt.sign(payload, SECRET, { expiresIn: '1h' });

    return {
      statusCode: 200,
      body: JSON.stringify({ token }),
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error.message }),
    };
  }
};
