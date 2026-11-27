import Foundation

func check(_ condition: @autoclosure () -> Bool, _ message: String) {
  if !condition() { fatalError(message) }
}
var pool = FeedbackVoices()
var held: [FeedbackVoices.Voice] = []
for i in 0..<8 {
  let value = pool.reserve(sound: "cue\(i)", count: 2, priority: i == 0 ? 4 : 2)!
  check(value.retired == nil, "Initial eight voices are independent")
  held.append(value.voice)
}
check(pool.reserve(sound: "key", count: 3, priority: 0) == nil, "A key cannot interrupt eight important effects")
let key = pool.reserve(sound: "key", count: 3, priority: 2)!
check(key.retired?.sound == "cue1", "Retire the oldest eligible low-priority voice")
check(pool.active.count == 8, "Never exceed the web eight-voice budget")
check(pool.active.contains(where: { $0.sound == "cue0" }), "Keep higher-priority feedback")
pool.reset()
for i in 0..<3 {
  let value = pool.reserve(sound: "key", count: 3, priority: 0)!
  check(value.voice.index == i, "Repeated digits get independent prepared voices")
}
let reuse = pool.reserve(sound: "key", count: 3, priority: 0)!
check(reuse.retired?.index == 0, "Only reuse oldest key when key pool is full")
pool.complete(reuse.retired!)
check(pool.active.contains(where: { $0.serial == reuse.voice.serial }), "Late completion must not release a reused voice")
pool.complete(reuse.voice)
check(pool.active.count == 2, "Current completion releases exactly one voice")
pool.reset()
check(pool.active.isEmpty, "Mute/background clears all leases")
check(pool.reserve(sound: "missing", count: 0, priority: 2) == nil, "No voice for an unknown/empty cue")
var seed: UInt64 = 987654321
for _ in 0..<20_000 {
  seed = seed &* 6364136223846793005 &+ 1
  let n = Int((seed >> 32) % 100)
  if n < 8 { pool.reset() }
  else if n < 35, let first = pool.active.first { pool.complete(first) }
  else { _ = pool.reserve(sound: "cue\(n % 12)", count: n % 12 == 0 ? 3 : 2, priority: n % 5) }
  check(pool.active.count <= 8, "Random stress: bounded active count")
  let identities = Set(pool.active.map { "\($0.sound):\($0.index)" })
  check(identities.count == pool.active.count, "No two active requests own the same player")
}
print("PASS: actual Swift voice policy, priority protection, repeated keys, stale completion, mute/reset and 20,000 stress operations")

// Reproduce iPad: interruption began -> background -> active, with no ended.
let bank = SoundBank()
check(bank.canPlay, "New bank accepts effects")
bank.interruption(true)
check(!bank.canPlay, "A real interruption blocks effects")
bank.suspend()
var activationAttempts = 0
bank.resume { activationAttempts += 1 }
check(activationAttempts == 1 && bank.canPlay, "Active restores effects even when iOS omitted interruption ended")
bank.interruption(true)
enum ActivationFailure: Error { case busy }
bank.resume { throw ActivationFailure.busy }
check(!bank.canPlay, "Failed session activation must keep effects blocked")
bank.resume { activationAttempts += 1 }
check(bank.canPlay, "A later active event retries recovery")
bank.setEnabled(false)
bank.suspend()
bank.resume { activationAttempts += 1 }
check(!bank.canPlay, "Recovery must preserve the user's mute setting")
bank.setEnabled(true)
check(bank.canPlay, "Explicit unmute works after recovery")
bank.suspend()
bank.interruption(false)
check(!bank.canPlay, "Interruption ended in background must not enable playback")
print("PASS: actual native audio gate recovers missing interruption-ended, retries activation failure, and preserves mute/background")
