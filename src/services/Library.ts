import { Member } from "../models/Member";
import { LibraryItem } from "../models/LibraryItem";
import { LoanRecord } from "../models/LoanRecord";
import { Borrowable } from "../interfaces/Borrowable";
import { CatalogSummary, MemberStats, ItemCategory } from "../types";

export class Library {
  public name: string;

  public members: Map<string, Member>;
  public items: Map<string, LibraryItem>;
  public loanHistory: LoanRecord[];
  public loanCounter: number;

  private static readonly DUE_DAYS = 7;
  private static readonly FINE_RATE = 1000;

  constructor(name: string) {
    this.name = name;
    this.members = new Map();
    this.items = new Map();
    this.loanHistory = [];
    this.loanCounter = 0;
  }

  // =====================
  // TYPE GUARD
  // =====================
  private isBorrowable(item: LibraryItem): item is LibraryItem & Borrowable {
    return (
      "borrow" in item &&
      "returnItem" in item &&
      "isAvailable" in item &&
      "getBorrowCount" in item
    );
  }

  private generateLoanId(): string {
    this.loanCounter++;
    return `LN-${String(this.loanCounter).padStart(4, "0")}`;
  }

  // =====================
  // BASIC
  // =====================

  public addItem(item: LibraryItem): void {
    if (this.items.has(item.itemId)) {
      throw new Error(`Item dengan ID '${item.itemId}' sudah ada`);
    }
    this.items.set(item.itemId, item);
  }

  public registerMember(member: Member): void {
    if (this.members.has(member.memberId)) {
      throw new Error(`Member dengan ID '${member.memberId}' sudah ada`);
    }
    this.members.set(member.memberId, member);
  }

  public findItem(itemId: string): LibraryItem {
    const item = this.items.get(itemId);
    if (!item) {
      throw new Error(`Item dengan ID '${itemId}' tidak ditemukan`);
    }
    return item;
  }

  public findMember(memberId: string): Member {
    const member = this.members.get(memberId);
    if (!member) {
      throw new Error(`Anggota dengan ID '${memberId}' tidak ditemukan`);
    }
    return member;
  }

  // =====================
  // SEARCH & CATALOG
  // =====================

  public searchItems(keyword: string): LibraryItem[] {
    const key = keyword.toLowerCase();

    return Array.from(this.items.values()).filter(item =>
      item.getTitle().toLowerCase().includes(key)
    );
  }

  public filterByCategory(category: ItemCategory): LibraryItem[] {
    return Array.from(this.items.values()).filter(
        item => item.getCategory() === category
    );
  }

  public sortByYear(desc: boolean): LibraryItem[] {
    return Array.from(this.items.values()).sort((a, b) => {
        return desc
        ? b.getYear() - a.getYear()   // descending
        : a.getYear() - b.getYear();  // ascending
    });
  }

  public getCatalogSummary(): CatalogSummary {
    const result: CatalogSummary = {
      total: this.items.size,
      byCategory: new Map<ItemCategory, number>()
    };

    for (const item of this.items.values()) {
      const cat = item.getCategory();
      const current = result.byCategory.get(cat) || 0;
      result.byCategory.set(cat, current + 1);
    }

    return result;
  }

  // =====================
  // BORROW
  // =====================

  public borrowItem(
    memberId: string,
    itemId: string,
    borrowDate?: Date
  ): LoanRecord {
    const member = this.findMember(memberId);
    const item = this.findItem(itemId);

    if (!member.canBorrow()) {
    throw new Error(
        "Tidak dapat meminjam, batas pinjam aktif (3 item) sudah tercapai."
    );
    }

    if (!this.isBorrowable(item)) {
    throw new Error(
        "Item ini tidak dapat dipinjam. Buku digital dapat diakses langsung tanpa peminjaman."
    );
    }

    if (!item.isAvailable()) {
    throw new Error("Item tidak tersedia, stok habis.");
    }

    const success = item.borrow();
    if (!success) {
      throw new Error("Gagal meminjam item.");
    }

    member.addLoan(itemId);

    const record = new LoanRecord(
      this.generateLoanId(),
      memberId,
      itemId,
      borrowDate
    );

    this.loanHistory.push(record);

    return record;
  }

  // =====================
  // RETURN
  // =====================

  public returnItem(memberId: string, itemId: string): LoanRecord {
    const member = this.findMember(memberId);
    const item = this.findItem(itemId);

    if (!member.hasActiveLoan(itemId)) {
      throw new Error(
        "Anggota ini tidak memiliki pinjaman aktif untuk item tersebut."
      );
    }

    const record = this.loanHistory.find(
      r =>
        r.memberId === memberId &&
        r.itemId === itemId &&
        !r.isReturned()
    );

    if (!record) {
      throw new Error("Record pinjaman tidak ditemukan.");
    }

    record.markReturned(new Date());

    if (this.isBorrowable(item)) {
      item.returnItem();
    }

    member.removeLoan(itemId);

    return record;
  }

  // =====================
  // REPORT
  // =====================

  public getActiveLoans(): LoanRecord[] {
    return this.loanHistory.filter(r => !r.isReturned());
  }

  public getOverdueLoans(dueDays: number): LoanRecord[] {
    return this.getActiveLoans().filter(
      r => r.getDaysOverdue(dueDays) > 0
    );
  }

  public getMemberStats(memberId: string): MemberStats {
    const member = this.findMember(memberId);

    const records = this.loanHistory.filter(
      r => r.memberId === memberId
    );

    const totalBorrowed = records.length;
    const activeLoans = member.getActiveLoanCount();

    const totalFine = records
      .filter(r => !r.isReturned())
      .reduce(
        (sum, r) =>
          sum + r.getFine(Library.DUE_DAYS, Library.FINE_RATE),
        0
      );

    return {
      memberId,
      name: member.getName(),
      totalBorrowed,
      activeLoans,
      totalFine
    };
  }

  public getMostBorrowedItems(n: number): LibraryItem[] {
    return Array.from(this.items.values())
      .filter(
        (item): item is LibraryItem & Borrowable =>
          this.isBorrowable(item)
      )
      .sort((a, b) => b.getBorrowCount() - a.getBorrowCount())
      .slice(0, n);
  }

  public getTotalFines(dueDays: number, ratePerDay: number): number {
    return this.getActiveLoans().reduce(
      (sum, r) => sum + r.getFine(dueDays, ratePerDay),
      0
    );
  }
}