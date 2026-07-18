const express = require('express');
const { readData, updateData } = require('../utils/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

// GET /api/users/me
router.get('/me', authenticate, (req, res) => {
  const users = readData('users');
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json(sanitizeUser(user));
});

// PUT /api/users/me - update own profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const { name, phone, address, skills, experience, category } = req.body;
    let updatedUser = null;

    await updateData('users', (users) =>
      users.map((u) => {
        if (u.id !== req.user.id) return u;
        updatedUser = {
          ...u,
          name: name ?? u.name,
          phone: phone ?? u.phone,
          address: address ?? u.address,
          technicianProfile: u.technicianProfile
            ? {
                ...u.technicianProfile,
                skills: skills ?? u.technicianProfile.skills,
                experience: experience ?? u.technicianProfile.experience,
                category: category ?? u.technicianProfile.category
              }
            : u.technicianProfile
        };
        return updatedUser;
      })
    );

    if (!updatedUser) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'Profile updated.', user: sanitizeUser(updatedUser) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating profile.' });
  }
});

// GET /api/users/technicians?category=svc-electrician - browse technicians
router.get('/technicians', authenticate, (req, res) => {
  const { category } = req.query;
  const users = readData('users');
  let technicians = users.filter((u) => u.role === 'technician');
  if (category) {
    technicians = technicians.filter((t) => t.technicianProfile?.category === category);
  }
  res.json(technicians.map(sanitizeUser));
});

// GET /api/users/technicians/:id
router.get('/technicians/:id', authenticate, (req, res) => {
  const users = readData('users');
  const tech = users.find((u) => u.id === req.params.id && u.role === 'technician');
  if (!tech) return res.status(404).json({ message: 'Technician not found.' });
  res.json(sanitizeUser(tech));
});

// GET /api/users - admin only, list all users
router.get('/', authenticate, authorize('admin'), (req, res) => {
  const users = readData('users');
  res.json(users.map(sanitizeUser));
});

// PUT /api/users/:id/verify - admin verifies a technician
router.put('/:id/verify', authenticate, authorize('admin'), async (req, res) => {
  let updatedUser = null;
  await updateData('users', (users) =>
    users.map((u) => {
      if (u.id !== req.params.id || u.role !== 'technician') return u;
      updatedUser = {
        ...u,
        technicianProfile: { ...u.technicianProfile, verified: true }
      };
      return updatedUser;
    })
  );
  if (!updatedUser) return res.status(404).json({ message: 'Technician not found.' });
  res.json({ message: 'Technician verified.', user: sanitizeUser(updatedUser) });
});

// DELETE /api/users/:id - admin removes a user
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  let found = false;
  await updateData('users', (users) => {
    const filtered = users.filter((u) => u.id !== req.params.id);
    found = filtered.length !== users.length;
    return filtered;
  });
  if (!found) return res.status(404).json({ message: 'User not found.' });
  res.json({ message: 'User removed.' });
});

module.exports = router;
