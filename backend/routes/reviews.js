const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, updateData } = require('../utils/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews - customer leaves a review after a completed booking
router.post('/', authenticate, authorize('customer'), async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating) {
      return res.status(400).json({ message: 'Booking ID and rating are required.' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const bookings = readData('bookings');
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.customerId !== req.user.id) {
      return res.status(403).json({ message: 'You can only review your own bookings.' });
    }
    if (booking.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only review a completed booking.' });
    }

    const reviews = readData('reviews');
    const alreadyReviewed = reviews.find((r) => r.bookingId === bookingId);
    if (alreadyReviewed) {
      return res.status(409).json({ message: 'This booking has already been reviewed.' });
    }

    const newReview = {
      id: uuidv4(),
      bookingId,
      customerId: req.user.id,
      technicianId: booking.technicianId,
      rating: Number(rating),
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    await updateData('reviews', (all) => [...all, newReview]);

    // recalculate technician's average rating
    const updatedReviews = readData('reviews').filter((r) => r.technicianId === booking.technicianId);
    const avgRating =
      updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length;

    await updateData('users', (users) =>
      users.map((u) => {
        if (u.id !== booking.technicianId || !u.technicianProfile) return u;
        return {
          ...u,
          technicianProfile: {
            ...u.technicianProfile,
            rating: Math.round(avgRating * 10) / 10,
            totalReviews: updatedReviews.length
          }
        };
      })
    );

    res.status(201).json({ message: 'Review submitted.', review: newReview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error submitting review.' });
  }
});

// GET /api/reviews/technician/:id - all reviews for a technician
router.get('/technician/:id', authenticate, (req, res) => {
  const reviews = readData('reviews');
  const users = readData('users');
  const techReviews = reviews
    .filter((r) => r.technicianId === req.params.id)
    .map((r) => {
      const customer = users.find((u) => u.id === r.customerId);
      return { ...r, customerName: customer?.name || 'Anonymous' };
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(techReviews);
});

module.exports = router;
