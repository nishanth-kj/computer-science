import { bestVoice } from "./narrator";
import { toSpeech } from "./speech";

describe("toSpeech", () => {
  it.each([
    ["Sorting takes O(n log n) time", "Sorting takes O of n log n time."],
    ["The cost is O(n^2)", "The cost is O of n squared."],
    ["a <= b and c != d", "a is at most b and c is not equal to d."],
    ["3 * 4 = 12", "3 times 4 equals 12."],
    ["Wait 20 ms, then read 4 KB", "Wait 20 milliseconds, then read 4 kilobytes."],
    ["The server answers SYN-ACK", "The server answers sin ack."],
    ["Layer 4 — Transport", "Layer 4, Transport."],
    ["Pages are copied (only on write).", "Pages are copied, only on write."],
    ["P(wet) = 0.2 × 0.9", "P of wet equals 0.2 times 0.9."],
    ["Av = λv, so (1 − x)² is 0", "Av equals lambda v, so, 1 minus x, squared is 0."],
    ["Read and/or write", "Read and/or write."],
  ])("reads %s", (written, said) => expect(toSpeech(written)).toBe(said));
});

describe("bestVoice", () => {
  const voice = (name: string, lang = "en-US") => ({ name, lang });

  it("prefers natural voices and avoids poor ones", () => {
    const voices = [voice("Albert"), voice("Microsoft David"), voice("Google US English"), voice("Microsoft Aria Online (Natural)")];
    expect(bestVoice(voices)?.name).toBe("Microsoft Aria Online (Natural)");
    expect(bestVoice(voices.slice(0, 3))?.name).toBe("Google US English");
    expect(bestVoice(voices.slice(0, 2))?.name).toBe("Microsoft David");
  });

  it("uses only English voices", () => {
    expect(bestVoice([voice("Google Deutsch", "de-DE")])).toBeUndefined();
  });
});
