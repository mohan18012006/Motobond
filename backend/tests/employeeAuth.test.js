const assert = require('node:assert/strict');
const test = require('node:test');
const { registerEmployee, loginEmployee } = require('../controllers/employeeController');
const requireEmployee = require('../middleware/authMiddleware');

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('employee registration rejects missing required details', async () => {
  const response = createResponse();
  await registerEmployee({ body: { name: 'Employee' } }, response, (error) => { throw error; });

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /required/);
});

test('employee login rejects missing credentials', async () => {
  const response = createResponse();
  await loginEmployee({ body: { employeeId: 'EMP-1' } }, response, (error) => { throw error; });

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /required/);
});

test('employee APIs reject requests without a bearer token', async () => {
  const response = createResponse();
  let nextCalled = false;
  await requireEmployee(
    { get: () => undefined },
    response,
    () => { nextCalled = true; },
  );

  assert.equal(response.statusCode, 401);
  assert.equal(nextCalled, false);
});
