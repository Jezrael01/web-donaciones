import { supabase, isMock, mockDb } from './supabase.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (isMock) {
      return res.status(200).json(mockDb);
    }
    
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }
  
  if (req.method === 'POST') {
    const { monto_bs, tasa_bcv } = req.body;
    
    if (!monto_bs || !tasa_bcv) {
      return res.status(400).json({ error: 'Monto y tasa son requeridos' });
    }
    
    const monto_usd = parseFloat((monto_bs / tasa_bcv).toFixed(2));
    
    const newDonation = {
      monto_bs,
      tasa_bcv,
      monto_usd,
      created_at: new Date().toISOString()
    };
    
    if (isMock) {
      newDonation.id = Date.now();
      mockDb.unshift(newDonation);
      return res.status(201).json(newDonation);
    }
    
    const { data, error } = await supabase
      .from('donations')
      .insert([newDonation])
      .select();
      
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data[0]);
  }
  
  res.status(405).json({ error: 'Method not allowed' });
}
