import { ItemCategory } from "../types";

export abstract class LibraryItem {
  public readonly itemId: string = undefined!;
  protected title: string;
  protected year: number;

  constructor(itemId: string, title: string, year: number) {
    if (new.target === LibraryItem) {
        throw new Error("LibraryItem tidak bisa diinstansiasi langsung");
    }

    Object.defineProperty(this, "itemId", {
        value: itemId,
        writable: false,
        configurable: false,
    });

    this.title = title;
    this.year = year;
  }

  public getTitle(): string {
    return this.title;
  }

  public getYear(): number {
    return this.year;
  }

  public abstract getCategory(): ItemCategory;
  public abstract getDescription(): string;

  public toString(): string {
    return `[${this.getCategory()}] ${this.itemId} - ${this.title} (${this.year})`;
  }
}