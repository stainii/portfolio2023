// "2019 - 2023" becomes "2019 – 2023"
export const formatPeriod = (period) => period?.replace(/\s*-\s*/, ' – ');
