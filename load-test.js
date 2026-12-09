import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '1m',
};

export default function () {
  http.get('http://gateway:3000/api/don-hang');
  sleep(0.1);
}
