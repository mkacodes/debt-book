export interface ReportFile {
  readonly name: string
  readonly blob: Blob
}

/**
 * Куда уходит отчёт. Сейчас — прямо из приложения в Telegram;
 * позже можно подменить на серверную отправку, не трогая UI и логику отчёта.
 */
export interface ReportSender {
  send(files: readonly ReportFile[], caption: string): Promise<void>
}
