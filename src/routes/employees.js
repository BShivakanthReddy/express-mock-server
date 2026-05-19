import express from 'express';
import AuthMiddleware from '../middleware/auth.js';
const router = express.Router();

// In-memory employee data with duplicate roles and departments
const employees = [
  { id: 1, name: 'Alice', role: 'Engineer', department: 'Engineering' },
  { id: 2, name: 'Bob', role: 'Engineer', department: 'Engineering' },
  { id: 3, name: 'Charlie', role: 'Manager', department: 'Engineering' },
  { id: 4, name: 'David', role: 'Manager', department: 'HR' },
  { id: 5, name: 'Eve', role: 'HR', department: 'HR' },
  { id: 6, name: 'Frank', role: 'Engineer', department: 'Engineering' },
  { id: 7, name: 'Grace', role: 'HR', department: 'HR' },
  { id: 8, name: 'Heidi', role: 'Engineer', department: 'Support' },
  { id: 9, name: 'Ivan', role: 'Support', department: 'Support' },
  { id: 10, name: 'Judy', role: 'Support', department: 'Support' }
];

// GET /api/v1/employees?sortBy=role&order=desc
router.get('/', AuthMiddleware.authenticate, (req, res) => {
  const { sortBy, order } = req.query;
  let sortedEmployees = [...employees];

  if (sortBy) {
    sortedEmployees.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return order === 'desc' ? 1 : -1;
      if (a[sortBy] > b[sortBy]) return order === 'desc' ? -1 : 1;
      return 0;
    });
  }

  res.json({ success: true, data: sortedEmployees });
});

export default router; 