import ExpoModulesCore
import PencilKit
import MLKitCommon
import MLKitDigitalInkRecognition

// No expected answer value, question text, seed or scoring enters recognition.
// Only digit count is supplied to completion timing, after candidate selection.
enum PencilModel {
  static let model = DigitalInkRecognitionModel(
    modelIdentifier: DigitalInkRecognitionModelIdentifier(forLanguageTag: "en-US")!
  )
  static var ready: Bool { ModelManager.modelManager().isModelDownloaded(model) }
  static var recognizer: DigitalInkRecognizer?

  static func load() {
    if recognizer == nil {
      recognizer = DigitalInkRecognizer.digitalInkRecognizer(
        options: DigitalInkRecognizerOptions(model: model)
      )
    }
  }

  static func prepare(_ promise: Promise) {
    guard UIDevice.current.userInterfaceIdiom == .pad else {
      promise.reject("UNSUPPORTED", "Pencil input requires iPad")
      return
    }
    if ready { load(); promise.resolve(true); return }
    let progress = ModelManager.modelManager().download(model, conditions:
      ModelDownloadConditions(allowsCellularAccess: true, allowsBackgroundDownloading: false))
    let deadline = Date().addingTimeInterval(90)
    func poll() {
      if ready { load(); promise.resolve(true) }
      else if Date() >= deadline || progress.isCancelled {
        promise.reject("MODEL_UNAVAILABLE", "Unable to prepare handwriting model; retry with network")
      } else {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25, execute: poll)
      }
    }
    poll()
  }
}

public final class NhamPencilModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NhamPencil")
    Constants(["supported": UIDevice.current.userInterfaceIdiom == .pad])
    AsyncFunction("prepareAsync") { (promise: Promise) in PencilModel.prepare(promise) }
      .runOnQueue(.main)
    View(PencilAnswerView.self) {
      Events("onInk", "onRecognition")
      Prop("canvasLabel") { (view: PencilAnswerView, value: String) in view.canvas.accessibilityLabel = value }
      Prop("questionVersion") { (view: PencilAnswerView, value: Int) in view.setQuestion(value) }
      Prop("clearVersion") { (view: PencilAnswerView, value: Int) in view.setClear(value) }
      Prop("enabled") { (view: PencilAnswerView, value: Bool) in view.setEnabled(value) }
      Prop("inkColor") { (view: PencilAnswerView, value: UIColor) in view.canvas.tool = PKInkingTool(.pen, color: value, width: 7.5) }
      Prop("settleMs") { (view: PencilAnswerView, value: Double) in view.settleMs = min(600, max(180, value)) }
      Prop("completionDigitCount") { (view: PencilAnswerView, value: Int) in view.setCompletionDigitCount(value) }
    }
  }
}

final class PencilAnswerView: ExpoView, PKCanvasViewDelegate, UIPencilInteractionDelegate {
  let onInk = EventDispatcher()
  let onRecognition = EventDispatcher()
  let canvas = PKCanvasView()
  var settleMs: Double = 240
  private var completionDigitCount = 0
  private var questionVersion = -1
  private var clearVersion = -1
  private var revision = 0
  private var writing: Bool { inkLifecycle.writing }
  private var enabled = false
  private var suppressChanges = false
  private var pending: DispatchWorkItem?
  private var lastStrokeEndedAt = CACurrentMediaTime()
  private var inkLifecycle = PencilInkLifecycle()

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    backgroundColor = .clear
    canvas.backgroundColor = .clear
    canvas.isOpaque = false
    canvas.isScrollEnabled = false
    canvas.bounces = false
    canvas.drawingPolicy = .pencilOnly
    canvas.tool = PKInkingTool(.pen, color: .label, width: 7.5)
    canvas.delegate = self
    canvas.isUserInteractionEnabled = false
    canvas.accessibilityLabel = "Write your answer with Apple Pencil"
    let pencilInteraction = UIPencilInteraction()
    pencilInteraction.delegate = self
    canvas.addInteraction(pencilInteraction)
    addSubview(canvas)
    NotificationCenter.default.addObserver(self, selector: #selector(backgrounded),
      name: UIApplication.willResignActiveNotification, object: nil)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    // Rotating or resizing invalidates coordinates and any result from the old drawing.
    if canvas.bounds.size != bounds.size {
      reset(announceClear: !canvas.drawing.strokes.isEmpty)
    }
    // Keep the stroke's coordinate space stable until the deferred reset too.
    if !writing { canvas.frame = bounds }
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window == nil { reset() }
  }

  deinit { pending?.cancel(); NotificationCenter.default.removeObserver(self) }
  @objc private func backgrounded() { reset() }

  func setQuestion(_ value: Int) {
    if value != questionVersion { questionVersion = value; reset() }
  }
  func setClear(_ value: Int) {
    if value != clearVersion {
      let announce = clearVersion >= 0
      clearVersion = value
      reset(announceClear: announce)
    }
  }
  func setEnabled(_ value: Bool) {
    if enabled != value { enabled = value; reset() }
    canvas.isUserInteractionEnabled = value
  }
  func setCompletionDigitCount(_ value: Int) {
    let count = (3...12).contains(value) ? value : 0
    if count != completionDigitCount { completionDigitCount = count; reset() }
  }
  private func reset(announceClear: Bool = false, emitInkEvent: Bool = true) {
    // Invalidate even if the physical clear must wait. Never fake a tool-up here.
    pending?.cancel(); pending = nil; revision += 1
    inkLifecycle.requestReset(announceClear: announceClear)
    _ = applyResetIfReady(emitInkEvent: emitInkEvent)
  }
  @discardableResult private func applyResetIfReady(emitInkEvent: Bool = true) -> Bool {
    guard !writing, let announce = inkLifecycle.takeReset() else { return false }
    suppressChanges = true
    canvas.drawing = PKDrawing()
    suppressChanges = false
    canvas.frame = bounds
    if emitInkEvent {
      onInk(["version": questionVersion, "revision": revision, "clearVersion": clearVersion,
        "status": announce ? "cleared" : "reset"])
    }
    return true
  }

  func canvasViewDidBeginUsingTool(_ canvasView: PKCanvasView) {
    inkLifecycle.beginStroke()
    guard enabled else { reset(); return }
    revision += 1; pending?.cancel()
    onInk(["version": questionVersion, "revision": revision, "clearVersion": clearVersion, "status": "writing"])
  }
  func pencilInteractionDidTap(_ interaction: UIPencilInteraction) {
    clearFromPencilTap()
  }
  @available(iOS 17.5, *)
  func pencilInteraction(_ interaction: UIPencilInteraction, didReceiveTap tap: UIPencilInteraction.Tap) {
    clearFromPencilTap()
  }
  private func clearFromPencilTap() {
    guard enabled, inkLifecycle.canClearFromPencilTap, window != nil,
      UIApplication.shared.applicationState == .active else { return }
    reset(announceClear: true)
  }
  func canvasViewDrawingDidChange(_ canvasView: PKCanvasView) {
    guard !suppressChanges, enabled else { return }
    revision += 1; pending?.cancel()
    if !writing { scheduleRecognition() }
  }
  func canvasViewDidEndUsingTool(_ canvasView: PKCanvasView) {
    inkLifecycle.endStroke()
    lastStrokeEndedAt = CACurrentMediaTime()
    // Discard the whole invalidated drawing, including the stroke just ended.
    if applyResetIfReady() { return }
    if enabled, !canvas.drawing.strokes.isEmpty {
      onInk(["version": questionVersion, "revision": revision, "clearVersion": clearVersion, "status": "recognizing"])
    }
    scheduleRecognition()
  }
  private func scheduleRecognition() {
    pending?.cancel()
    guard enabled, !writing, !canvas.drawing.strokes.isEmpty else { return }
    let expectedRevision = revision, expectedQuestion = questionVersion
    let work = DispatchWorkItem { [weak self] in
      guard let self, self.isCurrent(expectedQuestion, expectedRevision) else { return }
      self.recognize(expectedQuestion, expectedRevision)
    }
    pending = work
    DispatchQueue.main.asyncAfter(deadline: .now() + settleMs / 1000, execute: work)
  }
  private func isCurrent(_ version: Int, _ generation: Int) -> Bool {
    enabled && !writing && window != nil && UIApplication.shared.applicationState == .active
      && version == questionVersion && generation == revision
  }
  private func recognize(_ version: Int, _ generation: Int) {
    guard PencilModel.ready else {
      onRecognition(["version": version, "revision": generation, "clearVersion": clearVersion, "text": "", "status": "unavailable"])
      return
    }
    PencilModel.load()
    let strokes = canvas.drawing.strokes.map { stroke -> Stroke in
      let origin = stroke.path.creationDate.timeIntervalSince1970
      let points = stroke.path.interpolatedPoints(by: .distance(2)).map { point -> StrokePoint in
        let location = point.location.applying(stroke.transform)
        return StrokePoint(x: Float(location.x), y: Float(location.y),
          t: Int((origin + point.timeOffset) * 1000))
      }
      return Stroke(points: points)
    }
    // ML Kit 7.0.0 calls std::string(preContext.UTF8String) without a null guard.
    // A nil preContext crashes on first recognition (TestFlight build 13).
    // An empty NSString has a valid UTF-8 pointer and supplies no answer context.
    let context = DigitalInkRecognitionContext(preContext: "", writingArea: WritingArea(
      width: Float(canvas.bounds.width), height: Float(canvas.bounds.height)))
    // This input accepts digits only. Pick the highest-ranked numeric candidate,
    // without knowing the equation or its answer; letters alone remain unreadable.
    PencilModel.recognizer?.recognize(ink: Ink(strokes: strokes), context: context) { [weak self] result, error in
      DispatchQueue.main.async { [weak self] in
        guard let self, self.isCurrent(version, generation) else { return }
        let numeric = error == nil ? PencilInkText.firstNumeric(in: result?.candidates.map { $0.text } ?? []) : nil
        let unreadable = error == nil && numeric == nil
        let emit = { [weak self] in
          guard let self, self.isCurrent(version, generation) else { return }
          // isCurrent guarantees tool-up on the main thread. Clear before this
          // event, never on the next tool-down or through a delayed JS command.
          // The unreadable event itself acknowledges the clear (same revision).
          if unreadable { self.reset(emitInkEvent: false) }
          self.onRecognition(["version": version, "revision": generation, "clearVersion": self.clearVersion,
            "text": numeric ?? "",
            "status": error != nil ? "error" : unreadable ? "unreadable" : "recognized",
            "latencyMs": Int((CACurrentMediaTime() - self.lastStrokeEndedAt) * 1000)])
        }
        if let numeric {
          let remaining = PencilInkText.completionDelayMs(numeric, digitCount: self.completionDigitCount,
            elapsedMs: (CACurrentMediaTime() - self.lastStrokeEndedAt) * 1000)
          if remaining > 0 {
            self.onRecognition(["version": version, "revision": generation, "clearVersion": self.clearVersion,
              "text": numeric, "status": "pending"])
            let work = DispatchWorkItem(block: emit)
            self.pending = work
            DispatchQueue.main.asyncAfter(deadline: .now() + remaining / 1000, execute: work)
            return
          }
        }
        emit()
      }
    }
  }
}
