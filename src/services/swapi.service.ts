import axios from 'axios';
import { SwapiPerson, SwapiPlanet } from '../types/models';

export async function getPeople(page = 1): Promise<SwapiPerson[]> {
  const response = await axios.get(`https://swapi.info/api/people/?page=${page}`);
  return response.data;
}

export async function getPlanetByUrl(url: string): Promise<SwapiPlanet> {
  const response = await axios.get(url);
  return response.data;
}
