import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../app.js';

let server;
let baseURL;

before(async () => {
  await mongoose.connect(
    process.env.MONGO_TEST_URI ||
    'mongodb://127.0.0.1:27017/todo-mini-test'
  );

  server = await new Promise(resolve => {
    const instance = app.listen(0, '127.0.0.1', () => {
      resolve(instance);
    });
  });

  baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }

  if (server) {
    await new Promise(resolve => server.close(resolve));
  }
});

test('Health check', async () => {
  const response = await fetch(`${baseURL}/api/health`);

  assert.equal(response.status, 200);
});

test('Complete todo CRUD lifecycle', async () => {
  const created = await fetch(`${baseURL}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Learn Kubernetes' })
  });

  assert.equal(created.status, 201);

  const todo = await created.json();

  assert.equal(todo.title, 'Learn Kubernetes');
  assert.equal(todo.completed, false);

  const list = await fetch(`${baseURL}/api/todos`);
  const todos = await list.json();

  assert.ok(todos.some(item => item._id === todo._id));

  const updated = await fetch(
    `${baseURL}/api/todos/${todo._id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true })
    }
  );

  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).completed, true);

  const deleted = await fetch(
    `${baseURL}/api/todos/${todo._id}`,
    { method: 'DELETE' }
  );

  assert.equal(deleted.status, 204);
});

test('Reject empty todo title', async () => {
  const response = await fetch(`${baseURL}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '' })
  });

  assert.equal(response.status, 400);
});
