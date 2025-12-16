// Report Service - Generates various reports required by the rental agreement system

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'ETB'
  }).format(amount);
};

// Format date
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

// Generate monthly performance sheet
export const generatePerformanceSheet = (machinery, period) => {
  const performanceData = [];
  
  machinery.forEach(machine => {
    if (machine.dailyPerformance) {
      // Filter performance records for the specified period
      const periodRecords = machine.dailyPerformance.filter(record => {
        const recordDate = new Date(record.date);
        const [year, month] = period.split('-');
        return recordDate.getFullYear() == year && (recordDate.getMonth() + 1) == month;
      });
      
      // Calculate total hours for the period
      const totalHours = periodRecords.reduce((sum, record) => sum + (record.hours || 0), 0);
      
      performanceData.push({
        machineryType: machine.type,
        plateNumber: machine.plateNumber,
        engineNumber: machine.engineNumber,
        totalHours: totalHours,
        records: periodRecords
      });
    }
  });
  
  return {
    reportType: 'Monthly Performance Sheet',
    period: period,
    generatedAt: new Date().toISOString(),
    data: performanceData
  };
};

// Generate payment history report
export const generatePaymentHistoryReport = (payments) => {
  return {
    reportType: 'Payment History',
    generatedAt: new Date().toISOString(),
    data: payments.map(payment => ({
      period: payment.period,
      contractId: payment.contractId,
      totalAmount: formatCurrency(payment.totalAmount),
      withholdingTax: `${payment.withholdingTaxPercent}% (${formatCurrency(payment.withholdingTaxAmount)})`,
      netPayable: formatCurrency(payment.netPayableAmount),
      status: payment.status,
      approvedByLessee: payment.approvedByLessee ? 'Yes' : 'No',
      approvedByLessor: payment.approvedByLessor ? 'Yes' : 'No',
      paymentDate: payment.paymentDate ? formatDate(payment.paymentDate) : 'Not Paid',
      createdAt: formatDate(payment.createdAt)
    }))
  };
};

// Generate machinery working hours report
export const generateMachineryWorkingHoursReport = (machinery) => {
  const reportData = [];
  
  machinery.forEach(machine => {
    if (machine.dailyPerformance) {
      // Calculate total hours across all records
      const totalHours = machine.dailyPerformance.reduce((sum, record) => sum + (record.hours || 0), 0);
      
      // Calculate average hours per day
      const avgHoursPerDay = machine.dailyPerformance.length > 0 ? 
        (totalHours / machine.dailyPerformance.length).toFixed(2) : 0;
      
      reportData.push({
        machineryType: machine.type,
        plateNumber: machine.plateNumber,
        engineNumber: machine.engineNumber,
        totalHours: totalHours,
        averageHoursPerDay: avgHoursPerDay,
        totalDays: machine.dailyPerformance.length,
        lastUpdated: formatDate(machine.lastUpdated)
      });
    }
  });
  
  return {
    reportType: 'Machinery Working Hours',
    generatedAt: new Date().toISOString(),
    data: reportData
  };
};

// Generate repair & maintenance report
export const generateMaintenanceReport = (machinery) => {
  const reportData = [];
  
  machinery.forEach(machine => {
    if (machine.maintenanceRecords) {
      const totalMaintenanceCost = machine.maintenanceRecords.reduce((sum, record) => sum + (record.cost || 0), 0);
      
      reportData.push({
        machineryType: machine.type,
        plateNumber: machine.plateNumber,
        engineNumber: machine.engineNumber,
        totalMaintenanceRecords: machine.maintenanceRecords.length,
        totalMaintenanceCost: formatCurrency(totalMaintenanceCost),
        maintenanceRecords: machine.maintenanceRecords.map(record => ({
          date: formatDate(record.date),
          type: record.type,
          description: record.description,
          technician: record.technician,
          cost: formatCurrency(record.cost),
          status: record.status
        })),
        lastUpdated: formatDate(machine.lastUpdated)
      });
    }
  });
  
  return {
    reportType: 'Repair & Maintenance',
    generatedAt: new Date().toISOString(),
    data: reportData
  };
};

// Generate insurance history report
export const generateInsuranceReport = (machinery) => {
  const reportData = [];
  
  machinery.forEach(machine => {
    if (machine.insurance) {
      const totalClaims = machine.insurance.claims ? machine.insurance.claims.length : 0;
      const totalClaimAmount = machine.insurance.claims ? 
        machine.insurance.claims.reduce((sum, claim) => sum + (claim.amount || 0), 0) : 0;
      
      reportData.push({
        machineryType: machine.type,
        plateNumber: machine.plateNumber,
        engineNumber: machine.engineNumber,
        insuranceDocument: machine.insurance.document,
        expiryDate: formatDate(machine.insurance.expiryDate),
        status: machine.insurance.status,
        totalClaims: totalClaims,
        totalClaimAmount: formatCurrency(totalClaimAmount),
        claims: machine.insurance.claims ? machine.insurance.claims.map(claim => ({
          date: formatDate(claim.date),
          description: claim.description,
          amount: formatCurrency(claim.amount),
          status: claim.status
        })) : [],
        lastUpdated: formatDate(machine.lastUpdated)
      });
    }
  });
  
  return {
    reportType: 'Insurance History',
    generatedAt: new Date().toISOString(),
    data: reportData
  };
};

// Generate contract expiry report
export const generateContractExpiryReport = (contracts) => {
  const today = new Date();
  
  // Filter active contracts and calculate days until expiry
  const expiringContracts = contracts
    .filter(contract => contract.status === 'active')
    .map(contract => {
      const expiryDate = new Date(contract.endDate);
      const timeDiff = expiryDate.getTime() - today.getTime();
      const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      return {
        ...contract,
        daysUntilExpiry: daysUntilExpiry,
        expiryStatus: daysUntilExpiry > 30 ? 'Active' : 
                     daysUntilExpiry > 0 ? 'Expiring Soon' : 'Expired'
      };
    })
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
  
  return {
    reportType: 'Contract Expiry',
    generatedAt: new Date().toISOString(),
    data: expiringContracts.map(contract => ({
      machineryType: contract.machineryType,
      lesseeCompany: contract.lesseeCompanyName,
      lessorCompany: contract.lessorCompanyName,
      startDate: formatDate(contract.startDate),
      endDate: formatDate(contract.endDate),
      daysUntilExpiry: contract.daysUntilExpiry,
      expiryStatus: contract.expiryStatus,
      totalAmount: formatCurrency(contract.totalContractAmount)
    }))
  };
};

// Generate machinery replacement report
export const generateReplacementReport = (machinery) => {
  const reportData = [];
  
  machinery.forEach(machine => {
    if (machine.replacementMachinery && machine.replacementMachinery.assigned) {
      reportData.push({
        originalMachineryType: machine.type,
        originalPlateNumber: machine.plateNumber,
        replacementMachineryType: machine.replacementMachinery.type,
        replacementPlateNumber: machine.replacementMachinery.plateNumber,
        deliveryTime: machine.replacementMachinery.deliveryTime,
        status: machine.replacementMachinery.status,
        lastUpdated: formatDate(machine.lastUpdated)
      });
    }
  });
  
  return {
    reportType: 'Machinery Replacement',
    generatedAt: new Date().toISOString(),
    data: reportData
  };
};

// Export all report generators
export {
  formatCurrency,
  formatDate
};