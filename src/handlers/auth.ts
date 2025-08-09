import { APIGatewayProxyHandler } from 'aws-lambda';
import jwt from 'jsonwebtoken';
import { SECRET } from '../utils/constants';
import logger from '../utils/logger';

export const handler: APIGatewayProxyHandler = async () => {
  logger.info('Start generating token');

  try {
    const payload = { user: 'test' };
    const token = jwt.sign(payload, SECRET, { expiresIn: '1h' });

    logger.info('Token generated successfully');

    return {
      statusCode: 200,
      body: JSON.stringify({ token }),
    };
  } catch (error: any) {
    logger.error(error, 'Error generating token');

    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error.message }),
    };
  }
};
