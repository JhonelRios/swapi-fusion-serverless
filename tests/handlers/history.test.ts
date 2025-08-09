import { APIGatewayProxyResult } from 'aws-lambda';
import { handler as historyHandler } from '../../src/handlers/history';
import * as dbService from '../../src/services/db.service';

jest.mock('../../src/services/db.service');

describe('historyHandler simple cases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns existing history items', async () => {
    (dbService.queryHistory as jest.Mock).mockResolvedValue({
      Items: [{ id: '1', result: [] }],
      Count: 1,
      LastEvaluatedKey: null,
    });

    const res = (await historyHandler(
      { queryStringParameters: {} } as any,
      {} as any,
      () => {}
    )) as APIGatewayProxyResult;

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.items.length).toBe(1);
    expect(body.count).toBe(1);
    expect(body.nextStartKey).toBeNull();
  });

  it('returns empty history when no items', async () => {
    (dbService.queryHistory as jest.Mock).mockResolvedValue({
      Items: [],
      Count: 0,
      LastEvaluatedKey: null,
    });

    const res = (await historyHandler(
      { queryStringParameters: {} } as any,
      {} as any,
      () => {}
    )) as APIGatewayProxyResult;

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.items).toEqual([]);
    expect(body.count).toBe(0);
    expect(body.nextStartKey).toBeNull();
  });
});
