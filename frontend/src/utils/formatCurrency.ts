/**
 * Format a number as Vietnamese Dong (VND)
 * @param amount - The amount to format
 * @returns Formatted string with VND currency (e.g., "1,000,000 VND")
 */
export const formatVND = (amount: number | string): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) {
    return '0 VND';
  }

  // Format with thousand separators
  const formatted = numAmount.toLocaleString('vi-VN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return `${formatted} VND`;
};

/**
 * Format a number as Vietnamese Dong (VND) with shorter notation
 * @param amount - The amount to format
 * @returns Formatted string with VND currency (e.g., "1,000,000 đ")
 */
export const formatVNDShort = (amount: number | string): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) {
    return '0 đ';
  }

  // Format with thousand separators
  const formatted = numAmount.toLocaleString('vi-VN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return `${formatted} đ`;
};

