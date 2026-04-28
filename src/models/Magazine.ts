import { LibraryItem } from "./LibraryItem";
import { Borrowable } from "../interfaces/Borrowable";
import { ItemCategory } from "../types";

export class Magazine extends LibraryItem implements Borrowable {
  private publisher: string;
  private available: boolean = true;
  private borrowCount: number = 0;
  private _issueNumber: number;

  public get issueNumber(): number {
    return this._issueNumber;
  }

  constructor(
    id: string,
    title: string,
    year: number,
    publisher: string,
    issueNumber: number
  ) {
    super(id, title, year);

    this._issueNumber = issueNumber;

    Object.defineProperty(this, "issueNumber", {
        get: () => this._issueNumber,
        set: () => {
        throw new Error("issueNumber bersifat readonly");
        },
        enumerable: true,
        configurable: false,
    });

    this.publisher = publisher;
  }

  public isAvailable(): boolean {
    return this.available;
  }

  public borrow(): boolean {
    if (!this.available) return false;
    this.available = false;
    this.borrowCount++;
    return true;
  }

  public returnItem(): void {
    this.available = true;
  }

  public getBorrowCount(): number {
    return this.borrowCount;
  }

  public getCategory(): ItemCategory {
    return "magazine";
  }

  public getDescription(): string {
    return `${this.title} - Issue ${this.issueNumber}`;
  }
}