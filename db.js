const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data.json');

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (err) {
    return { users: [], tasks: [], _meta: { nextUserId: 1, nextTaskId: 1 } };
  }
}

function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getUserByUsername(username) {
  const db = readDB();
  return db.users.find(u => u.username === username) || null;
}

function createUser(username, password) {
  const db = readDB();
  const user = { id: db._meta.nextUserId++, username, password };
  db.users.push(user);
  writeDB(db);
  return user;
}

function getUserById(id) {
  const db = readDB();
  return db.users.find(u => u.id === Number(id)) || null;
}

function getTasksByUserId(userId) {
  const db = readDB();
  return db.tasks.filter(t => t.userId === Number(userId)).sort((a,b)=>b.createdAt - a.createdAt);
}

function createTask(userId, title, description) {
  const db = readDB();
  const task = { id: db._meta.nextTaskId++, userId: Number(userId), title, description: description||'', completed: false, createdAt: Date.now(), updatedAt: Date.now() };
  db.tasks.push(task);
  writeDB(db);
  return task;
}

function getTaskById(id) {
  const db = readDB();
  return db.tasks.find(t => t.id === Number(id)) || null;
}

function updateTask(id, changes) {
  const db = readDB();
  const idx = db.tasks.findIndex(t => t.id === Number(id));
  if (idx === -1) return null;
  db.tasks[idx] = { ...db.tasks[idx], ...changes, updatedAt: Date.now() };
  writeDB(db);
  return db.tasks[idx];
}

function deleteTask(id) {
  const db = readDB();
  const idx = db.tasks.findIndex(t => t.id === Number(id));
  if (idx === -1) return false;
  db.tasks.splice(idx,1);
  writeDB(db);
  return true;
}

module.exports = {
  getUserByUsername,
  createUser,
  getUserById,
  getTasksByUserId,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
}
