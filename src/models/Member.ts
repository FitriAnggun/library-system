export class Member {
  public readonly memberId!: string;
  private name: string;
  private email: string;
  private activeLoans: Set<string> = new Set();

  public static readonly MAX_LOANS: number = 3;

  constructor(id: string, name: string, email: string) {
    Object.defineProperty(this, "memberId", {
        value: id,
        writable: false,
        configurable: false,
    });

    this.name = name;
    this.email = email;
  }

  public getName(): string {
    return this.name;
  }

  public getEmail(): string {
    return this.email;
  }

  public canBorrow(): boolean {
    return this.activeLoans.size < Member.MAX_LOANS;
  }

  public addLoan(itemId: string): void {
    if (!this.canBorrow()) {
      throw new Error("Tidak dapat meminjam, batas pinjam aktif (3 item) sudah tercapai.");
    }
    if (this.activeLoans.has(itemId)) {
      throw new Error("Item sudah dipinjam oleh anggota ini.");
    }
    this.activeLoans.add(itemId);
  }

  public removeLoan(itemId: string): void {
    if (!this.activeLoans.has(itemId)) {
      throw new Error("Item tidak ditemukan dalam pinjaman aktif.");
    }
    this.activeLoans.delete(itemId);
  }

  public hasActiveLoan(itemId: string): boolean {
    return this.activeLoans.has(itemId);
  }

  public getActiveLoanCount(): number {
    return this.activeLoans.size;
  }
}