export function reportError(operation: string, error: unknown) {
  console.error('[Monitoring]', {
    operation,
    errorType:
      error instanceof Error || error instanceof DOMException ? error.name : 'UnknownError',
  });
}
