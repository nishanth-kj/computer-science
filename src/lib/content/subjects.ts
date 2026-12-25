import { registerLessons } from "./index";
import type { SectionId, Subject } from "./types";

const loading = new Map<SectionId, Promise<Subject>>();

/** Loads the lessons, questions, and links of one subject. Each subject is its own file. */
export function loadSubject(id: SectionId): Promise<Subject> {
  let subject = loading.get(id);
  if (!subject) {
    subject = import(`../../data/content/subjects/${id}.json`).then((file) => {
      const data = file.default as Subject;
      registerLessons(data.lessons);
      return data;
    });
    subject.catch(() => loading.delete(id));
    loading.set(id, subject);
  }
  return subject;
}
