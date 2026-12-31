export class Rejection extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

export class LoanService {
  constructor({ loans, bureau, config }) {
    this.loans = loans;
    this.bureau = bureau;
    this.config = config;
  }

  async request(account, amount) {
    if (!Number.isInteger(amount) || amount <= 0) throw new Rejection('invalid_amount');
    if (account.status !== 'active') throw new Rejection('account_not_active');

    const debt = this.loans.list(account.id).reduce((sum, loan) => sum + loan.amount, 0);
    if (debt + amount > this.config.maximumDebt) throw new Rejection('maximum_debt_exceeded');

    const score = await this.bureau.score(account.id);
    if (score === null) return this.loans.create(account.id, amount, 'pending_review');
    if (score < this.config.minimumScore) throw new Rejection('low_score');
    return this.loans.create(account.id, amount, 'approved');
  }
}
