// Playwright includes expected failures in the built-in "passed" total.
export default class BrowserSummary {
  passed = 0
  known = 0
  unexpected = 0
  skipped = 0

  onTestEnd(test, result) {
    if (result.status === 'skipped') this.skipped++
    else if (result.status !== test.expectedStatus) this.unexpected++
    else if (result.status === 'failed') this.known++
    else this.passed++
  }

  onEnd() {
    console.log(
      `Browser checks: ${this.passed} passed, ${this.known} known failures, ` +
      `${this.unexpected} unexpected results, ${this.skipped} skipped.`
    )
  }
}
