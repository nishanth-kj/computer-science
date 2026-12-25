import { TestBed } from "@angular/core/testing";
import { pageProviders } from "@/app/pages/page-spec";
import { PracticePage } from "./practice";

describe("PracticePage", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PracticePage], providers: pageProviders() }).compileComponents();
  });

  it("lists the subjects that have questions", () => {
    const fixture = TestBed.createComponent(PracticePage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Discrete Mathematics");
  });

  it("asks the questions of one subject", async () => {
    const fixture = TestBed.createComponent(PracticePage);
    fixture.componentRef.setInput("id", "networks");
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector("cs-quiz")).not.toBeNull();
  });
});
