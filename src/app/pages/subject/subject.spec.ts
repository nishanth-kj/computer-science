import { ComponentFixture, TestBed } from "@angular/core/testing";
import { pageProviders } from "@/app/pages/page-spec";
import { SubjectPage } from "./subject";

describe("SubjectPage", () => {
  let component: SubjectPage;
  let fixture: ComponentFixture<SubjectPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectPage],
      providers: pageProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(SubjectPage);
    fixture.componentRef.setInput("id", "dsa");
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("renders the topics of the section", () => {
    expect(fixture.nativeElement.textContent).toContain("Dynamic Programming");
  });
});
