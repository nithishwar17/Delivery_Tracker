import express from 'express';
import { supabase } from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import {
  submitDelivery,
  verifyOTP,
  getDeliveries,
  resolveDelivery,
} from '../controllers/deliveryController.js';

const router = express.Router();

// Driver submits delivery
router.post('/submit', authenticateToken, requireRole('driver'), submitDelivery);

// Verify OTP
router.post('/verify-otp', authenticateToken, verifyOTP);

// Admin fetch all deliveries
router.get('/', authenticateToken, getDeliveries);

// Admin resolve delivery
router.patch('/:id/resolve', authenticateToken, requireRole('admin'), resolveDelivery);

// Admin mark as disputed
router.put('/:id/dispute', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('deliveries')
      .update({
        resolved: false,
        status: 'Disputed'
      })
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Delivery marked as disputed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;