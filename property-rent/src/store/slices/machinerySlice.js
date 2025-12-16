import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  machinery: [
    // Sample machinery data
    {
      id: 1,
      contractId: 1,
      type: 'Excavator',
      plateNumber: 'EX-2023-001',
      engineNumber: 'ENG-87654321',
      dailyPerformance: [
        { date: '2023-06-01', hours: 8, notes: 'Normal operation' },
        { date: '2023-06-02', hours: 7, notes: 'Normal operation' },
        { date: '2023-06-03', hours: 0, notes: 'Breakdown - hydraulic system', breakdown: true }
      ],
      maintenanceRecords: [
        { id: 1, date: '2023-06-03', type: 'repair', description: 'Hydraulic system repair', technician: 'Mike Johnson', cost: 15000, status: 'completed' }
      ],
      insurance: {
        document: 'insurance_policy_001.pdf',
        expiryDate: '2024-05-31',
        status: 'active',
        claims: [
          { id: 1, date: '2023-06-03', description: 'Hydraulic system breakdown', amount: 10000, status: 'submitted' }
        ]
      },
      replacementMachinery: {
        assigned: true,
        type: 'Excavator (Backup)',
        plateNumber: 'EX-BACKUP-001',
        deliveryTime: '2023-06-03T14:30:00',
        status: 'delivered'
      },
      status: 'operational',
      lastUpdated: '2023-06-03'
    }
  ],
  loading: false,
  error: null,
};

const machinerySlice = createSlice({
  name: 'machinery',
  initialState,
  reducers: {
    addMachinery: (state, action) => {
      state.machinery.push(action.payload);
    },
    updateMachinery: (state, action) => {
      const index = state.machinery.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.machinery[index] = { ...state.machinery[index], ...action.payload };
      }
    },
    removeMachinery: (state, action) => {
      state.machinery = state.machinery.filter(item => item.id !== action.payload);
    },
    addDailyPerformance: (state, action) => {
      const { machineryId, performance } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine) {
        if (!machine.dailyPerformance) {
          machine.dailyPerformance = [];
        }
        machine.dailyPerformance.push(performance);
        machine.lastUpdated = new Date().toISOString().split('T')[0];
      }
    },
    addMaintenanceRecord: (state, action) => {
      const { machineryId, maintenance } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine) {
        if (!machine.maintenanceRecords) {
          machine.maintenanceRecords = [];
        }
        machine.maintenanceRecords.push(maintenance);
        machine.lastUpdated = new Date().toISOString().split('T')[0];
      }
    },
    updateMaintenanceStatus: (state, action) => {
      const { machineryId, maintenanceId, status } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine && machine.maintenanceRecords) {
        const maintenance = machine.maintenanceRecords.find(m => m.id === maintenanceId);
        if (maintenance) {
          maintenance.status = status;
          machine.lastUpdated = new Date().toISOString().split('T')[0];
        }
      }
    },
    addInsuranceClaim: (state, action) => {
      const { machineryId, claim } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine && machine.insurance) {
        if (!machine.insurance.claims) {
          machine.insurance.claims = [];
        }
        machine.insurance.claims.push(claim);
        machine.lastUpdated = new Date().toISOString().split('T')[0];
      }
    },
    updateInsuranceClaimStatus: (state, action) => {
      const { machineryId, claimId, status } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine && machine.insurance && machine.insurance.claims) {
        const claim = machine.insurance.claims.find(c => c.id === claimId);
        if (claim) {
          claim.status = status;
          machine.lastUpdated = new Date().toISOString().split('T')[0];
        }
      }
    },
    assignReplacementMachinery: (state, action) => {
      const { machineryId, replacement } = action.payload;
      const machine = state.machinery.find(m => m.id === machineryId);
      if (machine) {
        machine.replacementMachinery = replacement;
        machine.lastUpdated = new Date().toISOString().split('T')[0];
      }
    },
    fetchMachinery: (state) => {
      // In a real app, this would fetch from an API
      // For now, we'll just return the existing state
      return state;
    }
  },
});

export const { 
  addMachinery, 
  updateMachinery, 
  removeMachinery,
  addDailyPerformance,
  addMaintenanceRecord,
  updateMaintenanceStatus,
  addInsuranceClaim,
  updateInsuranceClaimStatus,
  assignReplacementMachinery,
  fetchMachinery
} = machinerySlice.actions;
export default machinerySlice.reducer;