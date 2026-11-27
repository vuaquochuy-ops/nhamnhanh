import ExpoModulesCore
import AVFoundation
import UIKit
import QuartzCore

/// UIKit feedback generators live on main and survive between taps.
private final class HapticBank {
  private let selection = UISelectionFeedbackGenerator()
  private let light = UIImpactFeedbackGenerator(style: .light)
  private let medium = UIImpactFeedbackGenerator(style: .medium)
  private let heavy = UIImpactFeedbackGenerator(style: .heavy)
  private let notification = UINotificationFeedbackGenerator()
  private var active = true

  func prepare() {
    active = true
    selection.prepare(); light.prepare(); medium.prepare(); heavy.prepare(); notification.prepare()
  }
  func suspend() { active = false }
  func play(_ kind: String, requestedAt: CFTimeInterval) {
    guard active, UIApplication.shared.applicationState == .active,
      CACurrentMediaTime() - requestedAt < 0.1 else { return }
    switch kind {
    case "select": selection.selectionChanged(); selection.prepare()
    case "light": light.impactOccurred(); light.prepare()
    case "medium": medium.impactOccurred(); medium.prepare()
    case "heavy": heavy.impactOccurred(); heavy.prepare()
    case "success": notification.notificationOccurred(.success); notification.prepare()
    case "error": notification.notificationOccurred(.error); notification.prepare()
    case "warning": notification.notificationOccurred(.warning); notification.prepare()
    default: break
    }
  }
}

public final class NhamFeedbackModule: Module {
  private let sounds = SoundBank()
  private var haptics: HapticBank?
  private var interruptionToken: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("NhamFeedback")
    Constants(["version": 1])

    OnCreate { [weak self] in
      self?.interruptionToken = NotificationCenter.default.addObserver(
        forName: AVAudioSession.interruptionNotification, object: nil, queue: nil
      ) { [weak self] note in
        guard let kind = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
        feedbackQueue.async { self?.sounds.interruption(kind == AVAudioSession.InterruptionType.began.rawValue) }
      }
    }
    AsyncFunction("prepareAsync") { (sources: [String: String]) in
      try self.sounds.prepare(sources)
    }.runOnQueue(feedbackQueue)

    Function("play") { (sound: String, volume: Double, rate: Double, priority: Int) in
      let at = CACurrentMediaTime()
      feedbackQueue.async { self.sounds.play(sound, volume: volume, rate: rate, priority: priority, requestedAt: at) }
    }
    Function("setEnabled") { (enabled: Bool) in
      feedbackQueue.async { self.sounds.setEnabled(enabled) }
    }
    Function("prepareHaptics") {
      DispatchQueue.main.async {
        if self.haptics == nil { self.haptics = HapticBank() }
        self.haptics?.prepare()
      }
    }
    Function("haptic") { (kind: String) in
      let at = CACurrentMediaTime()
      DispatchQueue.main.async { self.haptics?.play(kind, requestedAt: at) }
    }
    OnAppEntersBackground {
      feedbackQueue.async { self.sounds.suspend() }
      DispatchQueue.main.async { self.haptics?.suspend() }
    }
    OnAppBecomesActive {
      // Wait until active, rather than willEnterForeground, so the shared
      // session can be reactivated after unlock / a system interruption.
      feedbackQueue.async {
        self.sounds.resume { try AVAudioSession.sharedInstance().setActive(true) }
      }
      DispatchQueue.main.async { self.haptics?.prepare() }
    }
    OnDestroy {
      if let token = self.interruptionToken { NotificationCenter.default.removeObserver(token) }
      feedbackQueue.async { self.sounds.dispose() }
      DispatchQueue.main.async { self.haptics = nil }
    }
  }
}
