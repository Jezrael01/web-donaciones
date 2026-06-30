import { supabase, isMock, mockDb } from './supabase.js';

// Meta en USD
const GOAL_USD = process.env.GOAL_USD || 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let donations = [];
    
    if (isMock) {
      donations = mockDb;
    } else {
      const { data, error } = await supabase.from('donations').select('*');
      if (error) throw error;
      donations = data;
    }
    
    let totalBs = 0;
    let totalUsd = 0;
    
    donations.forEach(d => {
      totalBs += parseFloat(d.monto_bs || 0);
      totalUsd += parseFloat(d.monto_usd || 0);
    });
    
    const count = donations.length;
    const progressPercent = Math.min((totalUsd / GOAL_USD) * 100, 100);
    
    res.status(200).json({
      totalBs: totalBs.toFixed(2),
      totalUsd: totalUsd.toFixed(2),
      count,
      goal: GOAL_USD,
      progressPercent: progressPercent.toFixed(2)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
