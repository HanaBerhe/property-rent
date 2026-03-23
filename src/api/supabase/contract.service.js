import { supabase } from './client';

/**
 * Contract Management Service
 * Handles contract CRUD operations and lifecycle management
 */

// ============================================
// CONTRACT CRUD
// ============================================

/**
 * Get all contracts (with filters)
 */
export const getContracts = async (filters = {}) => {
  try {
    let query = supabase
      .from('contracts')
      .select(`
        *,
        equipment:equipment_id (title, category),
        lessee:lessee_id (full_name, email),
        lessor:lessor_id (full_name, email, business_name)
      `)
      .order('created_at', { ascending: false });

    // Apply filters
    if (filters.userId) {
      query = query.or(`lessee_id.eq.${filters.userId},lessor_id.eq.${filters.userId}`);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.equipmentId) {
      query = query.eq('equipment_id', filters.equipmentId);
    }

    const { data, error } = await query;
    if (error) throw error;

    return {
      success: true,
      contracts: data || [],
    };
  } catch (error) {
    console.error('Get contracts error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get contract by ID
 */
export const getContractById = async (contractId) => {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .select(`
        *,
        equipment:equipment_id (*),
        lessee:lessee_id (*),
        lessor:lessor_id (*)
      `)
      .eq('id', contractId)
      .single();

    if (error) throw error;

    return {
      success: true,
      contract: data,
    };
  } catch (error) {
    console.error('Get contract error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Create new contract
 */
export const createContract = async (contractData) => {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .insert([contractData])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      contract: data,
      message: 'Contract created successfully',
    };
  } catch (error) {
    console.error('Create contract error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update contract
 */
export const updateContract = async (contractId, updates) => {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .update(updates)
      .eq('id', contractId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      contract: data,
      message: 'Contract updated successfully',
    };
  } catch (error) {
    console.error('Update contract error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete contract
 */
export const deleteContract = async (contractId) => {
  try {
    const { error } = await supabase
      .from('contracts')
      .delete()
      .eq('id', contractId);

    if (error) throw error;

    return {
      success: true,
      message: 'Contract deleted successfully',
    };
  } catch (error) {
    console.error('Delete contract error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// CONTRACT STATUS MANAGEMENT
// ============================================

/**
 * Update contract status
 */
export const updateContractStatus = async (contractId, status, notes = '') => {
  try {
    const updates = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'signed') {
      updates.signed_at = new Date().toISOString();
    } else if (status === 'active') {
      updates.activated_at = new Date().toISOString();
    } else if (status === 'completed') {
      updates.completed_at = new Date().toISOString();
    } else if (status === 'terminated') {
      updates.terminated_at = new Date().toISOString();
      updates.termination_reason = notes;
    }

    const { data, error } = await supabase
      .from('contracts')
      .update(updates)
      .eq('id', contractId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      contract: data,
      message: `Contract status updated to ${status}`,
    };
  } catch (error) {
    console.error('Update contract status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get contract statistics
 */
export const getContractStatistics = async (userId = null) => {
  try {
    let query = supabase.from('contracts').select('status, total_amount');

    if (userId) {
      query = query.or(`lessee_id.eq.${userId},lessor_id.eq.${userId}`);
    }

    const { data, error } = await query;
    if (error) throw error;

    const stats = {
      total: data.length,
      draft: data.filter(c => c.status === 'draft').length,
      pending: data.filter(c => c.status === 'pending_signature').length,
      active: data.filter(c => c.status === 'active').length,
      completed: data.filter(c => c.status === 'completed').length,
      terminated: data.filter(c => c.status === 'terminated').length,
      totalValue: data.reduce((sum, c) => sum + parseFloat(c.total_amount || 0), 0),
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get contract statistics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  getContracts,
  getContractById,
  createContract,
  updateContract,
  deleteContract,
  updateContractStatus,
  getContractStatistics,
};
