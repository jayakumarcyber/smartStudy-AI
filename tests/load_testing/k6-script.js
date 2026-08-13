import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

export const options = {
  stages: [
    { duration: '2m', target: 50 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
    checks: ['rate>0.95'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000';

export default function () {
  const payloads = [
    { path: '/health', method: 'GET' },
    { path: '/api/v1/auth/login', method: 'POST', body: { email: 'student@smartstudy.ai', password: 'Student123!' } },
  ];

  const payload = payloads[Math.floor(Math.random() * payloads.length)];
  const params = { headers: { 'Content-Type': 'application/json' } };

  let res;
  if (payload.method === 'GET') {
    res = http.get(`${BASE_URL}${payload.path}`, params);
  } else {
    res = http.post(`${BASE_URL}${payload.path}`, JSON.stringify(payload.body), params);
  }

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  sleep(Math.random() * 3 + 1);
}

export function teardown(data) {
  console.log('K6 load test completed.');
}
