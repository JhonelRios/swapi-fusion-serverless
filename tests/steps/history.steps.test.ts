import { defineFeature, loadFeature } from 'jest-cucumber';
import path from 'path';
import { APIGatewayProxyResult } from 'aws-lambda';
import { handler as historyHandler } from '../../src/handlers/history';
import jwt from 'jsonwebtoken';
import * as dbService from '../../src/services/db.service';
import { SECRET } from '../../src/utils/constants';

jest.mock('../../src/services/db.service');

const feature = loadFeature(path.join(__dirname, '../features/history.feature'));

defineFeature(feature, test => {
  let token: string;
  let event: any;
  let response: APIGatewayProxyResult;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign({ user: 'test' }, SECRET);
    event = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      queryStringParameters: {},
    };
  });

  test('Returns existing history items', ({ given, and, when, then }) => {
    given('I have a valid JWT token', () => {
      // token already created in beforeEach
    });

    and('there are history items in the database', () => {
      (dbService.queryHistory as jest.Mock).mockResolvedValue({
        Items: [{ id: '1', result: [] }],
        Count: 1,
        LastEvaluatedKey: null,
      });
    });

    when('I call the history handler', async () => {
      response = (await historyHandler(event, {} as any, () => {})) as APIGatewayProxyResult;
    });

    then('the response status should be 200', () => {
      expect(response.statusCode).toBe(200);
    });

    and('the response should contain 1 item', () => {
      const body = JSON.parse(response.body);
      expect(body.items.length).toBe(1);
    });

    and('the response count should be 1', () => {
      const body = JSON.parse(response.body);
      expect(body.count).toBe(1);
    });

    and('the nextStartKey should be null', () => {
      const body = JSON.parse(response.body);
      expect(body.nextStartKey).toBeNull();
    });
  });

  test('Returns empty history when no items', ({ given, and, when, then }) => {
    given('I have a valid JWT token', () => {
      // token already created
    });

    and('there are no history items in the database', () => {
      (dbService.queryHistory as jest.Mock).mockResolvedValue({
        Items: [],
        Count: 0,
        LastEvaluatedKey: null,
      });
    });

    when('I call the history handler', async () => {
      response = (await historyHandler(event, {} as any, () => {})) as APIGatewayProxyResult;
    });

    then('the response status should be 200', () => {
      expect(response.statusCode).toBe(200);
    });

    and('the response should contain 0 items', () => {
      const body = JSON.parse(response.body);
      expect(body.items).toEqual([]);
    });

    and('the nextStartKey should be null', () => {
      const body = JSON.parse(response.body);
      expect(body.nextStartKey).toBeNull();
    });
  });
});
