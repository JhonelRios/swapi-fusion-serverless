import { handler } from '../../src/handlers/fusion';
import { getPeople, getPlanetByUrl } from '../../src/services/swapi.service';
import { getWeatherForLatLon } from '../../src/services/weather.service';
import { getCache, putCache, putHistory } from '../../src/services/db.service';
import { APIGatewayProxyResult } from 'aws-lambda';

// Mocks automáticos
jest.mock('../../src/services/swapi.service');
jest.mock('../../src/services/weather.service');
jest.mock('../../src/services/db.service');

describe('fusion.handler', () => {
  const mockEvent = {
    queryStringParameters: { planet: 'Tatooine' },
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return cached data if cache is valid', async () => {
    (getCache as jest.Mock).mockResolvedValue({
      Item: {
        expiresAt: Math.floor(Date.now() / 1000) + 1000,
        data: [{ name: 'Luke Skywalker' }],
      },
    });

    const result = (await handler(mockEvent, {} as any, () => {})) as APIGatewayProxyResult;
    const body = JSON.parse(result.body);

    expect(result.statusCode).toBe(200);
    expect(body.source).toBe('cache');
    expect(body.data[0].name).toBe('Luke Skywalker');
    expect(getPeople).not.toHaveBeenCalled();
  });

  it('should fetch and merge data if no valid cache', async () => {
    (getCache as jest.Mock).mockResolvedValue(null);

    (getPeople as jest.Mock).mockResolvedValue([
      { name: 'Luke Skywalker', homeworld: 'planet-url', species: [] },
    ]);

    (getPlanetByUrl as jest.Mock).mockResolvedValue({
      name: 'Tatooine',
      population: '200000',
      climate: 'arid',
    });

    (getWeatherForLatLon as jest.Mock).mockResolvedValue({
      hourly: [{ temp: 30 }],
    });

    const result = (await handler(mockEvent, {} as any, () => {})) as APIGatewayProxyResult;
    const body = JSON.parse(result.body);

    expect(result.statusCode).toBe(200);
    expect(body.source).toBe('live');
    expect(body.data[0]).toMatchObject({
      name: 'Luke Skywalker',
      homeworld: {
        name: 'Tatooine',
        population: 200000,
        climate: 'arid',
      },
    });
    expect(putCache).toHaveBeenCalled();
    expect(putHistory).toHaveBeenCalled();
  });
});
