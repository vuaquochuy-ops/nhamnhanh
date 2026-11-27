// Host substitutes for UIKit/PencilKit/ML Kit. The Python runner compiles the
// unchanged production PencilAnswerView against these types. This checks event
// ordering and drawing assignments, NOT actual ink rendering or recognition.
import Foundation
import CoreGraphics

final class AppContext {}
class ExpoView: NSObject {
  var backgroundColor: UIColor?
  var bounds = CGRect(x: 0, y: 0, width: 300, height: 180)
  var window: NSObject? = NSObject()
  required init(appContext: AppContext? = nil) { super.init() }
  func layoutSubviews() {}
  func didMoveToWindow() {}
  func addSubview(_ view: PKCanvasView) {}
}
struct UIColor { static let clear = UIColor(), label = UIColor() }
struct PKInkingTool {
  enum Kind { case pen }
  init(_ kind: Kind, color: UIColor, width: Double) {}
}
protocol PKCanvasViewDelegate: AnyObject {
  func canvasViewDidBeginUsingTool(_ canvasView: PKCanvasView)
  func canvasViewDidEndUsingTool(_ canvasView: PKCanvasView)
  func canvasViewDrawingDidChange(_ canvasView: PKCanvasView)
}
protocol UIPencilInteractionDelegate: AnyObject {}
final class UIPencilInteraction {
  final class Tap {}
  weak var delegate: UIPencilInteractionDelegate?
}
final class UIApplication {
  enum State { case active, inactive }
  static let shared = UIApplication()
  static let willResignActiveNotification = Notification.Name("PencilHarnessWillResignActive")
  var applicationState = State.active
}
final class EventDispatcher {
  var events = [[String: Any]]()
  var observer: (([String: Any]) -> Void)?
  func callAsFunction(_ event: [String: Any]) { events.append(event); observer?(event) }
}
struct PKDrawing { var strokes = [PKStroke]() }
struct PKStroke {
  let path = StrokePath(), transform = StrokeTransform()
}
struct StrokeTransform {}
struct StrokeLocation {
  let x: Double = 1, y: Double = 2
  func applying(_ transform: StrokeTransform) -> StrokeLocation { self }
}
struct PKStrokePoint { let location = StrokeLocation(), timeOffset: Double = 0 }
struct StrokePath {
  enum Interpolation { case distance(Double) }
  let creationDate = Date()
  func interpolatedPoints(by: Interpolation) -> [PKStrokePoint] { [PKStrokePoint()] }
}
final class PKCanvasView {
  enum Policy { case pencilOnly }
  var backgroundColor: UIColor?, isOpaque = false, isScrollEnabled = false, bounces = false
  var drawingPolicy = Policy.pencilOnly, tool = PKInkingTool(.pen, color: .label, width: 7.5)
  var isUserInteractionEnabled = false, accessibilityLabel = ""
  weak var delegate: PKCanvasViewDelegate?
  var bounds = CGRect.zero
  var frame = CGRect.zero { didSet { bounds = CGRect(origin: .zero, size: frame.size) } }
  // Independent physical-tool flag: a buggy reset cannot evade this assertion
  // merely by assigning the production view's `writing` flag to false.
  private(set) var toolIsDown = false
  private(set) var drawingAssignments = 0
  private var storedDrawing = PKDrawing()
  var drawing: PKDrawing {
    get { storedDrawing }
    set {
      precondition(Thread.isMainThread, "Drawing replacement must stay on the main thread")
      precondition(!toolIsDown, "Production view replaced drawing during a physical stroke")
      drawingAssignments += 1; storedDrawing = newValue
      delegate?.canvasViewDrawingDidChange(self)
    }
  }
  func addInteraction(_ interaction: UIPencilInteraction) {}
  func beginTool() { toolIsDown = true; delegate?.canvasViewDidBeginUsingTool(self) }
  func addStroke() { storedDrawing.strokes.append(PKStroke()); delegate?.canvasViewDrawingDidChange(self) }
  func endTool() { toolIsDown = false; delegate?.canvasViewDidEndUsingTool(self) }
}
struct StrokePoint { init(x: Float, y: Float, t: Int) {} }
struct Stroke { init(points: [StrokePoint]) {} }
struct Ink { init(strokes: [Stroke]) {} }
struct WritingArea { let width: Float, height: Float }
struct DigitalInkRecognitionContext { let preContext: String, writingArea: WritingArea }
struct RecognitionCandidate { let text: String }
struct RecognitionResult { let candidates: [RecognitionCandidate] }
final class HostRecognizer {
  var requests = [(RecognitionResult?, Error?) -> Void]()
  func recognize(ink: Ink, context: DigitalInkRecognitionContext,
    completion: @escaping (RecognitionResult?, Error?) -> Void) {
    precondition(context.preContext == "", "Empty preContext crash fix must remain")
    requests.append(completion)
  }
}
enum PencilModel {
  static var ready = true
  static var recognizer: HostRecognizer? = HostRecognizer()
  static func load() {}
}
func CACurrentMediaTime() -> Double { ProcessInfo.processInfo.systemUptime }

private func pump(until predicate: () -> Bool) {
  let deadline = Date().addingTimeInterval(2)
  while !predicate(), Date() < deadline { RunLoop.current.run(until: Date().addingTimeInterval(0.005)) }
  precondition(predicate(), "Timed out waiting for production recognition callback")
}
private func fixture() -> PencilAnswerView {
  PencilModel.ready = true; PencilModel.recognizer = HostRecognizer()
  UIApplication.shared.applicationState = .active
  let view = PencilAnswerView()
  view.setQuestion(1); view.setClear(0); view.setEnabled(true)
  view.settleMs = 0 // Only speeds the host scheduler; production clamps stay unchanged.
  view.onInk.events.removeAll(); view.onRecognition.events.removeAll()
  return view
}
private func revision(_ view: PencilAnswerView) -> Int {
  Mirror(reflecting: view).children.first { $0.label == "revision" }!.value as! Int
}

func runPencilViewRegressions() {
  // Actual emit branch must replace unreadable ink BEFORE notifying JS. No
  // drawing assignment is allowed when the user immediately starts the retry.
  let retry = fixture(), canvas = retry.canvas
  retry.onRecognition.observer = { [weak retry] event in
    if event["status"] as? String == "unreadable" {
      precondition(retry!.canvas.drawing.strokes.isEmpty, "Clear must precede unreadable event")
    }
  }
  for _ in 0..<5 {
    let requests = PencilModel.recognizer!.requests.count
    canvas.beginTool(); canvas.addStroke(); canvas.endTool()
    pump { PencilModel.recognizer!.requests.count > requests }
    PencilModel.recognizer!.requests.last!(RecognitionResult(candidates: [.init(text: "?")]), nil)
    let expected = retry.onRecognition.events.count + 1
    pump { retry.onRecognition.events.count == expected }
    precondition(retry.onRecognition.events.last!["status"] as? String == "unreadable")
    let assignments = canvas.drawingAssignments
    canvas.beginTool(); canvas.addStroke()
    precondition(canvas.drawingAssignments == assignments && canvas.drawing.strokes.count == 1,
      "Retry's first stroke must survive tool-down and remain present before tool-up")
    canvas.endTool()
    pump { PencilModel.recognizer!.requests.count > requests + 1 }
    PencilModel.recognizer!.requests.last!(RecognitionResult(candidates: [.init(text: "56")]), nil)
    pump { retry.onRecognition.events.count == expected + 1 }
    precondition(retry.onRecognition.events.last!["status"] as? String == "recognized")
    retry.setClear(Int(retry.onInk.events.last!["clearVersion"] as! Int) + 1)
  }

  let resets: [(String, (PencilAnswerView) -> Void)] = [
    ("question", { $0.setQuestion(2) }),
    ("clearVersion", { $0.setClear(1) }),
    ("disable", { $0.setEnabled(false) }),
    ("completion count", { $0.setCompletionDigitCount(3) }),
    ("resize", { $0.bounds.size = CGSize(width: 500, height: 180); $0.layoutSubviews() }),
    ("background", { _ in NotificationCenter.default.post(name: UIApplication.willResignActiveNotification, object: nil) }),
    ("detach", { $0.window = nil; $0.didMoveToWindow() }),
  ]
  for (name, request) in resets {
    let view = fixture(), c = view.canvas
    c.beginTool(); c.addStroke()
    let assignments = c.drawingAssignments, oldRevision = revision(view), oldFrame = c.frame
    request(view)
    precondition(revision(view) > oldRevision, name + " must invalidate revision immediately")
    precondition(c.drawingAssignments == assignments && c.drawing.strokes.count == 1, name + " must defer clear")
    if name == "resize" { precondition(c.frame == oldFrame, "Do not move the active stroke's coordinate space") }
    c.addStroke(); c.endTool()
    precondition(c.drawingAssignments == assignments + 1 && c.drawing.strokes.isEmpty, name + " must clear the entire ended stroke")
    precondition(c.frame == view.bounds)
    RunLoop.current.run(until: Date().addingTimeInterval(0.01))
    precondition(PencilModel.recognizer!.requests.isEmpty, name + " must not recognize invalidated ink")
  }

  let burst = fixture(), bc = burst.canvas
  bc.beginTool(); bc.addStroke()
  let beforeBurst = bc.drawingAssignments
  burst.setClear(1); burst.setEnabled(false); burst.setQuestion(3)
  burst.setClear(2); burst.setEnabled(true)
  precondition(bc.drawingAssignments == beforeBurst)
  bc.endTool()
  precondition(bc.drawingAssignments == beforeBurst + 1 && bc.drawing.strokes.isEmpty)
  precondition(burst.onInk.events.last!["version"] as? Int == 3 && burst.onInk.events.last!["clearVersion"] as? Int == 2,
    "Coalesced reset must acknowledge the latest question/clear epoch")
  burst.setEnabled(false)
  let beforeDisabledBegin = bc.drawingAssignments
  bc.beginTool(); bc.addStroke()
  precondition(bc.drawingAssignments == beforeDisabledBegin, "A late tool-down callback after disable must still defer reset")
  bc.endTool()
  precondition(bc.drawing.strokes.isEmpty && bc.drawingAssignments == beforeDisabledBegin + 1)

  let tap = fixture(), c = tap.canvas
  c.beginTool(); c.addStroke()
  let assignments = c.drawingAssignments, oldRevision = revision(tap)
  tap.pencilInteractionDidTap(UIPencilInteraction())
  tap.pencilInteraction(UIPencilInteraction(), didReceiveTap: UIPencilInteraction.Tap())
  precondition(c.drawingAssignments == assignments && revision(tap) == oldRevision, "Both double-tap delegates must ignore tool-down")
  c.addStroke(); c.endTool()
  precondition(c.drawing.strokes.count == 2, "Ignored tap must not leave a deferred clear")
  pump { !PencilModel.recognizer!.requests.isEmpty }
  let stale = PencilModel.recognizer!.requests.last!
  tap.pencilInteractionDidTap(UIPencilInteraction())
  precondition(c.drawing.strokes.isEmpty && c.drawingAssignments == assignments + 1, "Idle double-tap clears immediately")
  stale(RecognitionResult(candidates: [.init(text: "56")]), nil)
  RunLoop.current.run(until: Date().addingTimeInterval(0.02))
  precondition(tap.onRecognition.events.isEmpty, "Clearing must invalidate in-flight recognition")
  c.beginTool(); c.addStroke(); c.endTool()
  tap.pencilInteraction(UIPencilInteraction(), didReceiveTap: UIPencilInteraction.Tap())
  precondition(c.drawing.strokes.isEmpty, "Modern idle double-tap also clears")

  let staleView = fixture(), sc = staleView.canvas
  sc.beginTool(); sc.addStroke(); sc.endTool()
  pump { !PencilModel.recognizer!.requests.isEmpty }
  let oldFailure = PencilModel.recognizer!.requests.last!
  sc.beginTool(); sc.addStroke()
  let beforeStale = sc.drawingAssignments
  oldFailure(RecognitionResult(candidates: [.init(text: "?")]), nil)
  RunLoop.current.run(until: Date().addingTimeInterval(0.02))
  precondition(sc.drawingAssignments == beforeStale && staleView.onRecognition.events.isEmpty,
    "Stale unreadable result must not clear the ongoing retry")
  sc.endTool()
  staleView.setClear(1) // Cancel the remaining scheduled request before the next fixture.

  let errorView = fixture(), ec = errorView.canvas
  ec.beginTool(); ec.addStroke(); ec.endTool()
  pump { !PencilModel.recognizer!.requests.isEmpty }
  let beforeError = ec.drawingAssignments
  PencilModel.recognizer!.requests.last!(nil, NSError(domain: "HostModel", code: 1))
  pump { !errorView.onRecognition.events.isEmpty }
  precondition(errorView.onRecognition.events.last!["status"] as? String == "error")
  precondition(ec.drawingAssignments == beforeError && !ec.drawing.strokes.isEmpty, "Model error retains ink")
  print("PASS actual Swift view with host stand-ins: five unreadable/retry cycles, seven deferred-reset routes, resize frame, double-tap down/up, stale recognition and model-error ink retention; no physical-rendering claim")
}
