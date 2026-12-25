import { ComponentFixture, TestBed } from "@angular/core/testing";
import { pageProviders } from "@/app/pages/page-spec";
import { LessonPage } from "./lesson";

describe("LessonPage", () => {
  let component: LessonPage;
  let fixture: ComponentFixture<LessonPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonPage],
      providers: pageProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(LessonPage);
    fixture.componentRef.setInput("slug", "variables");
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("renders the topic", () => {
    expect(fixture.nativeElement.textContent).toContain("Variables");
  });
});
