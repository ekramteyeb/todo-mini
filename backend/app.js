import express from 'express';
import mongoose from 'mongoose';

const app = express();

app.use(express.json());

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const Todo = mongoose.model('Todo', todoSchema);

app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;

  res.status(ready ? 200 : 503).json({
    status: ready ? 'ok' : 'unavailable'
  });
});

app.get('/api/todos', async (req, res, next) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    next(error);
  }
});

app.post('/api/todos', async (req, res, next) => {
  try {
    const { title } = req.body ?? {};

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      title.trim().length > 200
    ) {
      return res.status(400).json({
        error: 'Title must contain 1-200 characters'
      });
    }

    const todo = await Todo.create({
      title: title.trim()
    });

    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
});

app.patch('/api/todos/:id', async (req, res, next) => {
  try {
    const { completed } = req.body ?? {};

    if (typeof completed !== 'boolean') {
      return res.status(400).json({
        error: 'Completed must be a boolean'
      });
    }

    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      { completed },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({
        error: 'Todo not found'
      });
    }

    res.json(todo);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      return res.status(404).json({
        error: 'Todo not found'
      });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  if (
    error.name === 'CastError' ||
    error.name === 'ValidationError' ||
    error.status === 400
  ) {
    return res.status(400).json({
      error: 'Invalid request'
    });
  }

  console.error(error);

  res.status(500).json({
    error: 'Internal server error'
  });
});

export default app;
