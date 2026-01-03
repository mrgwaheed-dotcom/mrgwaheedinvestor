// utils/financialYear.js
const getFinancialYearsBetween = (startDate, endDate) => {
  const years = [];

  const getFY = (date) => {
    const y = date.getFullYear();
    return date.getMonth() >= 3 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  };

  let current = new Date(startDate);
  current.setDate(1);

  while (current <= endDate) {
    const fy = getFY(current);
    if (!years.includes(fy)) {
      years.push(fy);
    }
    current.setMonth(current.getMonth() + 1);
  }

  return years;
};

module.exports = { getFinancialYearsBetween };
