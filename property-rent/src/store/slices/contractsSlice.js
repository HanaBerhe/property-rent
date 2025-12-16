import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  contracts: [
    // Sample contract data
    {
      id: 1,
      lesseeCompanyName: 'ABC Construction PLC',
      lessorCompanyName: 'Heavy Machinery Ltd',
      lesseeRepName: 'John Smith',
      lessorRepName: 'Sarah Johnson',
      signature: null,
      dateOfAgreement: '2023-05-15',
      machineryType: 'Excavator',
      plateNumber: 'EX-2023-001',
      engineNumber: 'ENG-87654321',
      insuranceStatus: 'Active',
      ownershipDocuments: ['libre.pdf'],
      replacementMachinery: 'Available within 12 hours',
      totalContractAmount: 2098750,
      monthlyPaymentTerms: 'Monthly',
      withholdingTaxPercent: 3,
      performanceSheetPaymentBasis: 'Hours Used',
      originalAgreementDocument: 'contract_001.pdf',
      idCard: 'john_smith_id.pdf',
      ownershipLicense: 'libre_001.pdf',
      delegationLetter: null,
      startDate: '2023-06-01',
      endDate: '2024-05-31',
      status: 'active',
      createdAt: '2023-05-15',
      updatedAt: '2023-05-15'
    }
  ],
  loading: false,
  error: null,
};

const contractsSlice = createSlice({
  name: 'contracts',
  initialState,
  reducers: {
    addContract: (state, action) => {
      state.contracts.push(action.payload);
    },
    updateContract: (state, action) => {
      const index = state.contracts.findIndex(contract => contract.id === action.payload.id);
      if (index !== -1) {
        state.contracts[index] = { ...state.contracts[index], ...action.payload };
      }
    },
    removeContract: (state, action) => {
      state.contracts = state.contracts.filter(contract => contract.id !== action.payload);
    },
    signContract: (state, action) => {
      const { contractId, signature } = action.payload;
      const contract = state.contracts.find(c => c.id === contractId);
      if (contract) {
        contract.signature = signature;
        contract.status = 'signed';
        contract.updatedAt = new Date().toISOString().split('T')[0];
      }
    },
    activateContract: (state, action) => {
      const contract = state.contracts.find(c => c.id === action.payload);
      if (contract) {
        contract.status = 'active';
        contract.updatedAt = new Date().toISOString().split('T')[0];
      }
    },
    fetchContracts: (state) => {
      // In a real app, this would fetch from an API
      // For now, we'll just return the existing state
      return state;
    }
  },
});

export const { addContract, updateContract, removeContract, signContract, activateContract, fetchContracts } = contractsSlice.actions;
export default contractsSlice.reducer;