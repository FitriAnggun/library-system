export class LoanRecord {
  public loanId: string;
  public memberId: string;
  public itemId: string;
  public borrowDate: Date;
  public returnDate: Date | null;

  constructor(
    loanId: string,
    memberId: string,
    itemId: string,
    borrowDate?: Date
  ) {
    this.loanId = loanId;
    this.memberId = memberId;
    this.itemId = itemId;
    this.borrowDate = borrowDate ?? new Date();
    this.returnDate = null;
  }

  public isReturned(): boolean {
    return this.returnDate !== null;
  }

  public markReturned(date?: Date): void {
    if (this.isReturned()) {
      throw new Error("Item sudah dikembalikan.");
    }
    this.returnDate = date ?? new Date();
  }

  public getDaysOverdue(dueDays: number): number {
    const end = this.returnDate ?? new Date();

    const diffDays = Math.floor(
      (end.getTime() - this.borrowDate.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    return Math.max(0, diffDays - dueDays);
  }

  public getFine(dueDays: number, ratePerDay: number): number {
    return this.getDaysOverdue(dueDays) * ratePerDay;
  }
}