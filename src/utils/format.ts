/**
 * Formats a numeric price into Pakistani Rupees (PKR / Rs.).
 * Example: formatPrice(1500) -> "?1,500"
 */
export const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Formats an ISO date string or Date object into a clean readable date.
 * Example: formatDate("2026-10-18") -> "18 Oct 2026"
 */
export const formatDate = (
  date: string | Date | null | undefined,
  includeTime = false
): string => {
  if (!date) return 'N/A';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return 'Invalid Date';

  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime && {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
  };

  return new Intl.DateTimeFormat('en-PK', options).format(dateObj);
};

/**
 * Truncates long descriptions with ellipses for product cards.
 */
export const truncateText = (text: string, maxLength = 100): string => {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
};

/**
 * Converts a product or category title into a clean URL slug.
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+\$/g, '');
};  
