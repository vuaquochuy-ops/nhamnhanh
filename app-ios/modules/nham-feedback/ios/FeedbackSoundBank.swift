import Foundation
import AVFoundation
import QuartzCore

let feedbackQueue = DispatchQueue(label: "com.nhamnhanh.feedback", qos: .userInteractive)
enum FeedbackError: Error { case invalidSource, unableToPrepare }

/// All player state, construction and playback belongs to feedbackQueue.
/// WAV bytes and prepared voices stay resident; play never opens/decodes a file.
final class SoundBank: NSObject, AVAudioPlayerDelegate {
  private var players: [String: [AVAudioPlayer]] = [:]
  private var pool = FeedbackVoices()
  private var leases: [ObjectIdentifier: FeedbackVoices.Voice] = [:]
  private var enabled = true
  private var foreground = true
  private var interrupted = false
  private var prepared = false

  var canPlay: Bool { enabled && foreground && !interrupted }

  func prepare(_ sources: [String: String]) throws {
    guard !sources.isEmpty, sources.count <= 64 else { throw FeedbackError.invalidSource }
    if prepared && Set(sources.keys) == Set(players.keys) { return }
    var next: [String: [AVAudioPlayer]] = [:]
    var totalBytes = 0
    // Limits guard accidentally passing another asset class, not user content.
    for (name, uri) in sources.sorted(by: { $0.key < $1.key }) {
      guard let url = URL(string: uri), url.isFileURL else { throw FeedbackError.invalidSource }
      let data = try Data(contentsOf: url)
      totalBytes += data.count
      guard data.count <= 2_000_000, totalBytes <= 8_000_000 else { throw FeedbackError.invalidSource }
      var voices: [AVAudioPlayer] = []
      // Retain the existing one-voice-per-effect semantics; only rapid keys
      // need three overlapping copies. Do not double all42 prepared assets.
      for _ in 0..<(name == "key" ? 3 : 1) {
        let player = try AVAudioPlayer(data: data)
        player.enableRate = true
        player.delegate = self
        guard player.prepareToPlay() else { throw FeedbackError.unableToPrepare }
        voices.append(player)
      }
      next[name] = voices
    }
    silence()
    players = next
    prepared = true
  }

  func play(_ sound: String, volume: Double, rate: Double, priority: Int, requestedAt: CFTimeInterval) {
    // Never replay taps queued before a session/background transition or long stall.
    guard prepared, canPlay,
      CACurrentMediaTime() - requestedAt < 0.1,
      volume.isFinite, rate.isFinite, let voices = players[sound],
      let reservation = pool.reserve(sound: sound, count: voices.count, priority: priority) else { return }
    if let old = reservation.retired, let player = players[old.sound]?[old.index] {
      player.pause()
      player.currentTime = 0
      leases.removeValue(forKey: ObjectIdentifier(player))
      // pause (unlike stop) keeps preparation; never prepare/decode in play().
    }
    let player = voices[reservation.voice.index]
    player.volume = Float(min(1, max(0, volume)))
    player.rate = Float(min(2, max(0.25, rate)))
    player.currentTime = 0
    leases[ObjectIdentifier(player)] = reservation.voice
    if !player.play() {
      pool.complete(reservation.voice)
      leases.removeValue(forKey: ObjectIdentifier(player))
    } else {
      // AVAudioPlayer delegate delivery depends on a run loop. The bank is on
      // a serial GCD queue, so also re-arm from a native completion timer.
      // It never runs in JS and a stale lease cannot touch a reused player.
      rearmWhenFinished(player, lease: reservation.voice,
        after: max(0.01, player.duration / Double(player.rate)))
    }
  }

  private func rearmWhenFinished(_ player: AVAudioPlayer, lease: FeedbackVoices.Voice, after seconds: Double) {
    feedbackQueue.asyncAfter(deadline: .now() + seconds) { [weak self] in
      guard let self, self.leases[ObjectIdentifier(player)]?.serial == lease.serial else { return }
      if player.isPlaying { self.rearmWhenFinished(player, lease: lease, after: 0.02); return }
      self.finish(player, lease: lease)
    }
  }
  private func finish(_ player: AVAudioPlayer, lease: FeedbackVoices.Voice) {
    pool.complete(lease)
    leases.removeValue(forKey: ObjectIdentifier(player))
    player.currentTime = 0
    if foreground && !interrupted { _ = player.prepareToPlay() }
  }

  func setEnabled(_ value: Bool) { enabled = value; if !value { silence() } }
  func suspend() { foreground = false; silence() }
  func resume(reactivateSession: () throws -> Void) {
    foreground = true
    // iOS may suspend us after "began" without ever delivering "ended".
    // Only clear that stale interruption after the shared session activates.
    do {
      try reactivateSession()
      interrupted = false
      warm()
    } catch {
      interrupted = true
    }
  }
  func interruption(_ began: Bool) {
    interrupted = began
    if began { silence() } else if foreground { warm() }
  }
  private func warm() {
    // Off the JS/UI thread; also restores prepared state after an interruption.
    for voices in players.values { for player in voices { _ = player.prepareToPlay() } }
  }
  private func silence() {
    for voice in pool.active {
      if let player = players[voice.sound]?[voice.index] { player.pause(); player.currentTime = 0 }
    }
    pool.reset(); leases.removeAll()
  }
  func dispose() { silence(); players.removeAll(); prepared = false }

  func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
    feedbackQueue.async { [weak self] in
      guard let self, let lease = self.leases[ObjectIdentifier(player)], !player.isPlaying else { return }
      // Completion undoes prepareToPlay; re-arm here rather than on next touch.
      self.finish(player, lease: lease)
    }
  }
}

