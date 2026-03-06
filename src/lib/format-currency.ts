
export const formatIDR = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (amount: number | string) => {
  const value = typeof amount === 'string' ? amount.replace(/\D/g, '') : Math.floor(amount).toString();
  const num = parseInt(value, 10);
  if (isNaN(num)) return '';
  return new Intl.NumberFormat('id-ID').format(num);
};

export const parseNumber = (value: string) => {
  return parseInt(value.replace(/\D/g, ''), 10) || 0;
};
