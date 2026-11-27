import Foundation

/// Same eight-voice priority budget as web. No unbounded tap/audio queue.
struct FeedbackVoices {
  struct Voice {
    let sound: String
    let index: Int
    let priority: Int
    let serial: UInt64
  }
  private(set) var active: [Voice] = []
  private var serial: UInt64 = 0
  let limit: Int

  init(limit: Int = 8) { self.limit = max(1, limit) }

  mutating func reserve(sound: String, count: Int, priority: Int) -> (voice: Voice, retired: Voice?)? {
    guard count > 0 else { return nil }
    let occupied = active.filter { $0.sound == sound }
    var retired: Voice?
    let index: Int
    if let free = (0..<count).first(where: { i in !occupied.contains { $0.index == i } }) {
      index = free
    } else {
      guard let oldest = occupied.min(by: { $0.serial < $1.serial }), oldest.priority <= priority else { return nil }
      retired = oldest
      index = oldest.index
    }
    if retired == nil && active.count >= limit {
      guard let lowest = active.min(by: { a, b in
        a.priority == b.priority ? a.serial < b.serial : a.priority < b.priority
      }), lowest.priority <= priority else { return nil }
      retired = lowest
    }
    if let old = retired { complete(old) }
    serial &+= 1
    let next = Voice(sound: sound, index: index, priority: priority, serial: serial)
    active.append(next)
    return (next, retired)
  }

  mutating func complete(_ voice: Voice) { active.removeAll { $0.serial == voice.serial } }
  mutating func reset() { active.removeAll() }
}
