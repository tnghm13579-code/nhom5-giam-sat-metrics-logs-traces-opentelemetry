import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '1m',
};

export default function () {
  const baseUrl = __ENV.TARGET_URL || 'http://localhost:3000';
  http.get(`${baseUrl}/api/don-hang`);
  sleep(0.1);
}