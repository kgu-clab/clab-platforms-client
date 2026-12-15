/**
 * 8자리 숫자 문자열을 YYYY-MM-DD 형식으로 변환합니다.
 * @example formatBirth('20031021') // '2003-10-21'
 */
export function formatBirth(raw: string): string {
  if (raw.length !== 8) return raw;
  return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
}

/**
 * 모집 API의 날짜 또는 시간대 없는 LocalDateTime을 YYYY.MM.DD로 표시합니다.
 * @example formatDate('2027-11-06T00:00:00') // '2027.11.06'
 */
export function formatDate(dateString: string): string {
  const date = dateString.match(/^\d{4}-\d{2}-\d{2}(?=T|$)/)?.[0];
  return date ? date.replaceAll('-', '.') : dateString;
}
