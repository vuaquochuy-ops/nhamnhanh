// Tracks the physical tool sequence. Reset requests invalidate recognition in the
// view immediately, but drawing replacement is allowed only after tool-up.
struct PencilInkLifecycle {
  private(set) var writing = false
  private var resetPending = false
  private var announceClear = false

  var canClearFromPencilTap: Bool { !writing }

  mutating func beginStroke() { writing = true }
  mutating func endStroke() { writing = false }
  mutating func requestReset(announceClear: Bool = false) {
    resetPending = true
    self.announceClear = self.announceClear || announceClear
  }
  // nil means no replacement is allowed; false still means perform the reset,
  // but acknowledge it silently rather than showing the manual-clear message.
  mutating func takeReset() -> Bool? {
    guard !writing, resetPending else { return nil }
    resetPending = false
    let announce = announceClear
    announceClear = false
    return announce
  }
}
