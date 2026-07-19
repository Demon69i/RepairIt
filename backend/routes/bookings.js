const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, updateData } = require('../utils/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

const VALID_STATUSES = ['Requested', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'];

function enrichBooking(booking, users, services) {
  const customer = users.find((u) => u.id === booking.customerId);
  const technician = booking.technicianId ? users.find((u) => u.id === booking.technicianId) : null;
  const service = services.find((s) => s.id === booking.serviceId);
  return {
    ...booking,
    customerName: customer?.name || 'Unknown',
    customerPhone: customer?.phone || '',
    technicianName: technician?.name || null,
    technicianPhone: technician?.phone || null,
    serviceName: service?.name || booking.serviceId,
    serviceIcon: service?.icon || '🔧'
  };
}

// POST /api/bookings - customer creates a new booking request
router.post('/', authenticate, authorize('customer'), async (req, res) => {
  try {
    const { serviceId, technicianId, date, timeSlot, address, problemDescription } = req.body;
    if (!serviceId || !date || !timeSlot || !address) {
      return res.status(400).json({ message: 'Service, date, time slot, and address are required.' });
    }

    const services = readData('services');
    const service = services.find((s) => s.id === serviceId);
    if (!service) return res.status(404).json({ message: 'Service category not found.' });

    if (technicianId) {
      const users = readData('users');
      const tech = users.find((u) => u.id === technicianId && u.role === 'technician');
      if (!tech) return res.status(404).json({ message: 'Selected technician not found.' });
    }

    const newBooking = {
      id: uuidv4(),
      customerId: req.user.id,
      technicianId: technicianId || null,
      serviceId,
      date,
      timeSlot,
      address,
      problemDescription: problemDescription || '',
      estimatedCost: service.baseFee,
      status: 'Requested',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: [{ status: 'Requested', at: new Date().toISOString() }]
    };

    await updateData('bookings', (bookings) => [...bookings, newBooking]);
    res.status(201).json({ message: 'Booking request created.', booking: newBooking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating booking.' });
  }
});

// GET /api/bookings/my - bookings relevant to the logged-in user
router.get('/my', authenticate, (req, res) => {
  const bookings = readData('bookings');
  const users = readData('users');
  const services = readData('services');

  let mine;
  if (req.user.role === 'customer') {
    mine = bookings.filter((b) => b.customerId === req.user.id);
  } else if (req.user.role === 'technician') {
    mine = bookings.filter(
      (b) => b.technicianId === req.user.id || (b.status === 'Requested' && !b.technicianId)
    );
  } else {
    mine = bookings; // admin sees all
  }

  const enriched = mine
    .map((b) => enrichBooking(b, users, services))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(enriched);
});

// GET /api/bookings/:id
router.get('/:id', authenticate, (req, res) => {
  const bookings = readData('bookings');
  const users = readData('users');
  const services = readData('services');
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });

  const isOwner = booking.customerId === req.user.id || booking.technicianId === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this booking.' });
  }
  res.json(enrichBooking(booking, users, services));
});

// PUT /api/bookings/:id/status - update booking status (technician accepts/progresses, customer cancels)
router.put('/:id/status', authenticate, async (req, res) => {
  try {
<<<<<<< HEAD
    const { status, visitCharge, laborCharge, partsCost } = req.body;
=======
    const { status } = req.body;
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const bookings = readData('bookings');
    const target = bookings.find((b) => b.id === req.params.id);
    if (!target) return res.status(404).json({ message: 'Booking not found.' });

    // authorization rules
    const isCustomer = req.user.id === target.customerId;
    const isAssignedTech = req.user.id === target.technicianId;
    const isUnassignedTechAccepting = req.user.role === 'technician' && !target.technicianId && status === 'Accepted';
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isAssignedTech && !isUnassignedTechAccepting && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this booking.' });
    }
    if (isCustomer && status !== 'Cancelled') {
      return res.status(403).json({ message: 'Customers can only cancel a booking.' });
    }

<<<<<<< HEAD
    // Completing a job requires the technician to finalize a pricing breakdown first
    let pricing = null;
    if (status === 'Completed') {
      if (!isAssignedTech && !isAdmin) {
        return res.status(403).json({ message: 'Only the assigned technician can complete this job.' });
      }
      const v = Number(visitCharge);
      const l = Number(laborCharge);
      const p = Number(partsCost);
      if ([v, l, p].some((n) => Number.isNaN(n) || n < 0)) {
        return res
          .status(400)
          .json({ message: 'Visit charge, labor charge, and parts cost are required to complete a job.' });
      }
      pricing = {
        visitCharge: v,
        laborCharge: l,
        partsCost: p,
        finalCost: v + l + p
      };
    }

=======
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
    let updatedBooking = null;
    await updateData('bookings', (all) =>
      all.map((b) => {
        if (b.id !== req.params.id) return b;
        updatedBooking = {
          ...b,
          status,
          technicianId: isUnassignedTechAccepting ? req.user.id : b.technicianId,
<<<<<<< HEAD
          pricing: pricing || b.pricing || null,
=======
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
          updatedAt: new Date().toISOString(),
          statusHistory: [...b.statusHistory, { status, at: new Date().toISOString() }]
        };
        return updatedBooking;
      })
    );

    // bump technician's completedJobs count when marked Completed
    if (status === 'Completed' && updatedBooking.technicianId) {
      await updateData('users', (users) =>
        users.map((u) => {
          if (u.id !== updatedBooking.technicianId || !u.technicianProfile) return u;
          return {
            ...u,
            technicianProfile: {
              ...u.technicianProfile,
              completedJobs: (u.technicianProfile.completedJobs || 0) + 1
            }
          };
        })
      );
    }

    res.json({ message: `Booking status updated to ${status}.`, booking: updatedBooking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating booking status.' });
  }
});

module.exports = router;
