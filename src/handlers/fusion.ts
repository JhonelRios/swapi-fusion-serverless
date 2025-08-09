import { APIGatewayProxyHandler } from 'aws-lambda';
import { getPeople, getPlanetByUrl } from '../services/swapi.service';
import { getWeatherForLatLon } from '../services/weather.service';
import { planetCoords } from '../utils/planet-coords';
import { getCache, putCache, putHistory } from '../services/db.service';
import { v4 as uuid } from 'uuid';
import logger from '../utils/logger';

export const handler: APIGatewayProxyHandler = async event => {
  const query = event.queryStringParameters || {};
  const planetQuery = query.planet || 'all';
  const cacheKey = `fusion:${planetQuery}`;

  logger.info({ cacheKey }, 'Start handler fusionados');

  // Check cache
  const cached = await getCache(cacheKey);
  const now = Math.floor(Date.now() / 1000);
  if (cached?.Item?.expiresAt && cached.Item.expiresAt > now) {
    logger.info('Cache hit, returning cached data');

    return {
      statusCode: 200,
      body: JSON.stringify({ source: 'cache', data: cached.Item.data }),
    };
  }

  logger.info('Cache miss, fetching data live');

  // Fetch SWAPI people
  const peopleResp = await getPeople(1);
  const people = peopleResp || [];

  // For each person, fetch homeworld and weather
  const merged = await Promise.all(
    people.map(async (p: any) => {
      const planet = await getPlanetByUrl(p.homeworld);
      const coords = planetCoords[planet.name] ?? { lat: 0, lon: 0 };
      const weather = await getWeatherForLatLon(coords.lat, coords.lon);

      // Normalize population
      const population = isNaN(Number(planet.population)) ? null : Number(planet.population);

      return {
        name: p.name,
        species: p.species,
        homeworld: {
          name: planet.name,
          population,
          climate: planet.climate,
          coordinates: coords,
          weatherSummary: {
            hourly: weather.hourly,
          },
        },
      };
    })
  );

  logger.info('Fetched and merged data, saving cache and history');

  // Save cache and history
  await putCache(cacheKey, merged);
  await putHistory({ id: uuid(), result: merged });

  logger.info('Response ready, sending back data');

  return {
    statusCode: 200,
    body: JSON.stringify({ source: 'live', data: merged }),
  };
};
