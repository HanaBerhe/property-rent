import { supabase } from './client';

/**
 * Machinery Service - Handles maintenance and performance records
 */

// Maintenance Records
export const createMaintenanceRecord = async (maintenanceData) => {
  const { data, error } = await supabase
    .from('maintenance_records')
    .insert([maintenanceData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getMaintenanceRecords = async (equipmentId) => {
  const { data, error } = await supabase
    .from('maintenance_records')
    .select('*')
    .eq('equipment_id', equipmentId)
    .order('maintenance_date', { ascending: false });

  if (error) throw error;
  return data;
};

export const updateMaintenanceRecord = async (id, updates) => {
  const { data, error } = await supabase
    .from('maintenance_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Performance Records
export const createPerformanceRecord = async (performanceData) => {
  const { data, error } = await supabase
    .from('performance_records')
    .insert([performanceData])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getPerformanceRecords = async (equipmentId) => {
  const { data, error } = await supabase
    .from('performance_records')
    .select('*')
    .eq('equipment_id', equipmentId)
    .order('record_date', { ascending: false });

  if (error) throw error;
  return data;
};

export const updatePerformanceRecord = async (id, updates) => {
  const { data, error } = await supabase
    .from('performance_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Reports
export const getEquipmentWorkingHours = async (vendorId = null) => {
  let query = supabase
    .from('performance_records')
    .select(`
      equipment_id,
      hours_used,
      equipment:equipment_id (title, category)
    `);

  if (vendorId) {
    query = query.eq('vendor_id', vendorId);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Aggregate hours by equipment
  const aggregated = {};
  data.forEach((record) => {
    const equipmentId = record.equipment_id;
    if (!aggregated[equipmentId]) {
      aggregated[equipmentId] = {
        equipment: record.equipment,
        totalHours: 0,
        recordCount: 0,
      };
    }
    aggregated[equipmentId].totalHours += parseFloat(record.hours_used) || 0;
    aggregated[equipmentId].recordCount += 1;
  });

  return Object.values(aggregated);
};

export const getPerformanceStats = async (vendorId = null) => {
  let query = supabase
    .from('performance_records')
    .select('hours_used, fuel_consumed, efficiency_rating');

  if (vendorId) {
    query = query.eq('vendor_id', vendorId);
  }

  const { data, error } = await query;
  if (error) throw error;

  const totalHours = data.reduce((sum, r) => sum + (parseFloat(r.hours_used) || 0), 0);
  const totalFuel = data.reduce((sum, r) => sum + (parseFloat(r.fuel_consumed) || 0), 0);
  const avgEfficiency = data.length > 0
    ? data.reduce((sum, r) => sum + (r.efficiency_rating || 0), 0) / data.length
    : 0;

  return {
    totalHours,
    totalFuel,
    avgEfficiency,
    totalRecords: data.length,
  };
};
