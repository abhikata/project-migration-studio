export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function doneToday(rows: {date:string}[], date = new Date()): boolean {
  return rows.some(row=>row.date===localDay(date));
}