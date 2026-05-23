const express = require('express');
const db = require('../db');

module.exports = function(io) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const tasks = db.getTasksByUserId(req.user.id);
    res.json(tasks);
  });

  router.post('/', (req, res) => {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Missing title' });
    const task = db.createTask(req.user.id, title, description || '');
    io.emit('taskUpdated', { action: 'created', task });
    res.json(task);
  });

  router.put('/:id', (req, res) => {
    const id = req.params.id;
    const { title, description, completed } = req.body;
    const task = db.getTaskById(id);
    if (!task || task.userId !== req.user.id) return res.status(404).json({ error: 'Not found' });
    const updated = db.updateTask(id, { title: title || task.title, description: description || task.description, completed: !!completed });
    io.emit('taskUpdated', { action: 'updated', task: updated });
    res.json(updated);
  });

  router.delete('/:id', (req, res) => {
    const id = req.params.id;
    const task = db.getTaskById(id);
    if (!task || task.userId !== req.user.id) return res.status(404).json({ error: 'Not found' });
    db.deleteTask(id);
    io.emit('taskUpdated', { action: 'deleted', id: Number(id) });
    res.json({ success: true });
  });

  return router;
}
