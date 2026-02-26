import { supabase } from '../config/database.js';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const submitDelivery = async (req, res) => {
  try {
    const { photoUrl, latitude, longitude } = req.body;
    const driverId = req.user.id;

    if (!photoUrl || !latitude || !longitude) {
      return res.status(400).json({ error: 'Photo, latitude, and longitude are required' });
    }

    const otp = generateOTP();

    const { data: delivery, error } = await supabase
      .from('deliveries')
      .insert([{
        driver_id: driverId,
        photo_url: photoUrl,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        otp,
        otp_verified: false,
        resolved: false,
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Delivery submitted successfully',
      delivery: {
        id: delivery.id,
        otp: delivery.otp,
        created_at: delivery.created_at,
      },
    });
  } catch (error) {
    console.error('Submit delivery error:', error);
    res.status(500).json({ error: 'Failed to submit delivery' });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { deliveryId, otp } = req.body;

    if (!deliveryId || !otp) {
      return res.status(400).json({ error: 'Delivery ID and OTP are required' });
    }

    const { data: delivery, error: fetchError } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', deliveryId)
      .maybeSingle();

    if (fetchError || !delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }

    if (delivery.driver_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (delivery.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    const { error: updateError } = await supabase
      .from('deliveries')
      .update({ otp_verified: true })
      .eq('id', deliveryId);

    if (updateError) throw updateError;

    res.json({ message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
};

export const getDeliveries = async (req, res) => {
  try {
    let query = supabase
      .from('deliveries')
      .select(`
        *,
        driver:users!deliveries_driver_id_fkey(id, name, email)
      `)
      .order('created_at', { ascending: false });

    if (req.user.role === 'driver') {
      query = query.eq('driver_id', req.user.id);
    }

    const { data: deliveries, error } = await query;

    if (error) throw error;

    res.json({ deliveries });
  } catch (error) {
    console.error('Get deliveries error:', error);
    res.status(500).json({ error: 'Failed to fetch deliveries' });
  }
};

export const resolveDelivery = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('deliveries')
      .update({ resolved: true, resolved_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Delivery marked as resolved' });
  } catch (error) {
    console.error('Resolve delivery error:', error);
    res.status(500).json({ error: 'Failed to resolve delivery' });
  }
};
