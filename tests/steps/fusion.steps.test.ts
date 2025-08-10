import path from 'path';
import { defineFeature, loadFeature } from 'jest-cucumber';
import { handler } from '../../src/handlers/fusion';
import { getCache } from '../../src/services/db.service';
import { getPeople, getPlanetByUrl } from '../../src/services/swapi.service';
import { getWeatherForLatLon } from '../../src/services/weather.service';

jest.mock('../../src/services/db.service');
jest.mock('../../src/services/swapi.service');
jest.mock('../../src/services/weather.service');

const feature = loadFeature(path.join(__dirname, '../features/fusion.feature'));

defineFeature(feature, test => {
  let response: any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Return cached data if cache is valid', ({ given, when, then, and }) => {
    given(/^a valid cached item exists for planet "([^"]*)"$/, planet => {
      (getCache as jest.Mock).mockResolvedValue({
        Item: {
          expiresAt: Math.floor(Date.now() / 1000) + 1000,
          data: [{ name: 'Luke Skywalker' }],
        },
      });
    });

    when(/^I call the fusion handler with planet "([^"]*)"$/, async planet => {
      const event = { queryStringParameters: { planet } } as any;
      response = await handler(event, {} as any, () => {});
    });

    then('the response status should be 200', () => {
      expect(response.statusCode).toBe(200);
    });

    and('the data source should be "cache"', () => {
      const body = JSON.parse(response.body);
      expect(body.source).toBe('cache');
    });

    and('the first item\'s name should be "Luke Skywalker"', () => {
      const body = JSON.parse(response.body);
      expect(body.data[0].name).toBe('Luke Skywalker');
    });
  });

  test('Fetch and merge data if no valid cache', ({ given, when, then, and }) => {
    given(/^no cached data exists for planet "([^"]*)"$/, () => {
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
    });

    when(/^I call the fusion handler with planet "([^"]*)"$/, async planet => {
      const event = { queryStringParameters: { planet } } as any;
      response = await handler(event, {} as any, () => {});
    });

    then('the response status should be 200', () => {
      expect(response.statusCode).toBe(200);
    });

    and('the data source should be "live"', () => {
      const body = JSON.parse(response.body);
      expect(body.source).toBe('live');
    });

    and('the first item should have a homeworld named "Tatooine"', () => {
      const body = JSON.parse(response.body);
      expect(body.data[0].homeworld.name).toBe('Tatooine');
    });
  });
});
