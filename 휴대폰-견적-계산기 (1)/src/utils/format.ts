export const formatNumber = (val: string | number): string => {
  const num = typeof val === 'string' ? val.replace(/[^0-9]/g, '') : val.toString();
  if (!num) return '0';
  return Number(num).toLocaleString();
};

export const parseNumber = (val: string): number => {
  return Number(val.replace(/[^0-9]/g, '')) || 0;
};
