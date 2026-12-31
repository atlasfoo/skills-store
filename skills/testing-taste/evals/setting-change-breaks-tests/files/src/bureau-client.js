export class BureauClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  /** Credit score of an account, or null when the bureau can't answer. */
  async score(accountId) {
    try {
      const response = await fetch(`${this.baseUrl}/score/${accountId}`);
      return response.ok ? (await response.json()).score : null;
    } catch {
      return null;
    }
  }
}
