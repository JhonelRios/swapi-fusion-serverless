import axios from 'axios';
import { WeatherApiResponse } from '../types/models';

export async function getWeatherForLatLon(lat: number, lon: number): Promise<WeatherApiResponse> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m&forecast_days=1&timezone=UTC`;
  const response = await axios.get(url);
  return response.data;
}
