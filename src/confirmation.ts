export type ConfirmFn = (message: string) => boolean;

export function confirmBudgetChange(confirmFn: ConfirmFn): boolean {
  return confirmFn('確定要更改本月預算嗎？');
}

export function confirmClearMonth(confirmFn: ConfirmFn): boolean {
  return confirmFn('確定要清除本月資料嗎？此操作無法復原。');
}
