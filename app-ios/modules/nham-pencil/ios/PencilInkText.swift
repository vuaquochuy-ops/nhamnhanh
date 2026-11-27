import Foundation

// Only the input alphabet is known here. No question or expected answer enters selection.
enum PencilInkText {
  static func numeric(_ text: String) -> String? {
    let value = text.precomposedStringWithCompatibilityMapping.filter { !$0.isWhitespace }
    guard (1...12).contains(value.utf8.count), value.utf8.allSatisfy({ (48...57).contains($0) }) else { return nil }
    return value
  }

  // ML Kit orders candidates most likely first. Retain that ordering among numbers;
  // do not substitute letters, pad/truncate digits, or prefer a mathematically correct answer.
  static func firstNumeric(in candidates: [String]) -> String? {
    for text in candidates {
      if let value = numeric(text) { return value }
    }
    return nil
  }

  // Completion timing only, after candidate selection. The expected value never
  // enters recognition. Shorter answers remain valid submissions after this pause.
  static func completionDelayMs(_ text: String, digitCount: Int, elapsedMs: Double) -> Double {
    guard digitCount >= 3, text.count < digitCount else { return 0 }
    return max(0, 1500 - elapsedMs)
  }
}
