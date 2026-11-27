import Foundation

// Exercise the exact Swift policy linked into the native Pencil view. These cases
// reproduce candidate ambiguity; they do not simulate ML Kit interpreting actual ink.
let cases: [([String], String?)] = [
  (["g", "9", "q"], "9"),
  (["q", "g", "9"], "9"),
  (["g", "q"], nil),
  ([], nil),
  (["", " ", "9"], "9"),
  (["19", "l9", "49"], "19"),
  (["l9", "19", "49"], "19"),
  (["4g", "49", "99"], "49"),
  (["gg", "99", "49"], "99"),
  (["9", "4", "0"], "9"),
  (["4", "9", "0"], "4"),
  (["0", "9"], "0"),
  (["g", "8", "9"], "8"),
  (["g", "99", "9"], "99"),
  (["g", "85", "156"], "85"),
  (["O", "l", "I"], nil),
  (["9?", "9.0", "-9", "9/1"], nil),
  (["9?", "9.0", "-9", "9"], "9"),
  (["５ ９", "59"], "59"),
  ([" 1\t9\n", "99"], "19"),
  (["0009", "9"], "0009"),
  (["1234567890123", "9"], "9"),
  (["1234567890123"], nil),
  (["123456789012"], "123456789012"),
]
for (candidates, expected) in cases {
  precondition(PencilInkText.firstNumeric(in: candidates) == expected, "Numeric candidate ordering/validation failed")
}
for value in 0...999 {
  let text = String(value)
  precondition(PencilInkText.firstNumeric(in: [text, "9"]) == text, "A top-ranked number must remain unchanged")
}
print("PASS Swift Pencil selection: 24 ambiguity/invalid/normalization cases and 1000 top-ranked numbers; no answer access")

// The 1.5s pause starts at the last pen-up, including recognition time. Enough
// digits keep the fast path even when the numeric value is wrong.
let timingCases: [(String, Int, Double, Double)] = [
  ("1", 3, 450, 1050),
  ("85", 3, 450, 1050),
  ("1", 3, 1499, 1),
  ("85", 3, 1500, 0),
  ("85", 3, 1800, 0),
  ("156", 3, 450, 0),
  ("999", 3, 450, 0),
  ("1569", 3, 450, 0),
  ("156", 4, 450, 1050),
  ("1560", 4, 450, 0),
  ("1", 2, 240, 0),
  ("12", 2, 240, 0),
  ("1", 0, 240, 0),
]
for (text, count, elapsed, expected) in timingCases {
  precondition(PencilInkText.completionDelayMs(text, digitCount: count, elapsedMs: elapsed) == expected,
    "Incomplete answer completion deadline failed")
}
print("PASS Swift Pencil timing: 13 cases for partial/full/extra digits, 1500ms boundary and slow recognition")

// A reset request must never manufacture tool-up or leak into the next stroke.
var lifecycle = PencilInkLifecycle()
precondition(lifecycle.takeReset() == nil)
lifecycle.beginStroke()
precondition(lifecycle.writing && !lifecycle.canClearFromPencilTap)
lifecycle.requestReset()
precondition(lifecycle.takeReset() == nil && lifecycle.writing)
lifecycle.requestReset(announceClear: true)
precondition(lifecycle.takeReset() == nil)
lifecycle.endStroke()
precondition(!lifecycle.writing && lifecycle.canClearFromPencilTap)
precondition(lifecycle.takeReset() == true) // Requests coalesce, keeping the explicit-clear acknowledgement.
precondition(lifecycle.takeReset() == nil)
lifecycle.beginStroke()
precondition(lifecycle.takeReset() == nil) // No next-stroke clear.
lifecycle.endStroke()
lifecycle.requestReset()
precondition(lifecycle.takeReset() == false) // Idle reset is available immediately.
print("PASS Swift reset lifecycle: defer until tool-up, coalescing, tap gating and no next-stroke clear")
#if os(macOS)
runPencilViewRegressions()
#endif
