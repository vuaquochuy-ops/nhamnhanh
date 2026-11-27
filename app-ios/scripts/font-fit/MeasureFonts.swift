// Standalone iOS Simulator executable; never builds or installs the game.
// xcrun swiftc -sdk $(xcrun --sdk iphonesimulator --show-sdk-path) -target arm64-apple-ios17.0-simulator MeasureFonts.swift -o /tmp/nn-font-measure
// xcrun simctl spawn booted /tmp/nn-font-measure [optional-Roboto.ttf] > font-measurements.json
import UIKit
import CoreText
let sizes = Array(24...104)
let alphabet = String((32...126).compactMap(UnicodeScalar.init).map(Character.init)) + String((0x00a0...0x024f).compactMap(UnicodeScalar.init).map(Character.init)) + String((0x1e00...0x1eff).compactMap(UnicodeScalar.init).map(Character.init)) + "×÷−=√⁰¹²³⁴⁵⁶⁷⁸⁹"
var fonts: [String: [String: Any]] = [:]
var robotoName: String? = nil
if CommandLine.arguments.count > 1 {
 let url = URL(fileURLWithPath: CommandLine.arguments[1])
 CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
 let descriptors = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor] ?? []
 robotoName = descriptors.first.flatMap { CTFontDescriptorCopyAttribute($0, kCTFontNameAttribute) as? String }
}
func width(_ text: String, _ font: UIFont, _ tracking: Bool) -> Double {
 var attributes: [NSAttributedString.Key: Any] = [.font: font]
 if tracking { attributes[.kern] = -font.pointSize / 64 }
 let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: attributes))
 return CTLineGetTypographicBounds(line, nil, nil, nil)
}
func measuredFont(_ platform:String, _ f:CGFloat)->UIFont {
 return platform == "ios" ? UIFont.monospacedDigitSystemFont(ofSize: f, weight: .heavy) : UIFont(descriptor: UIFont(name: robotoName!, size: f)!.fontDescriptor.addingAttributes([UIFontDescriptor.AttributeName(rawValue: kCTFontVariationAttribute as String): [NSNumber(value: 0x77676874): 800, NSNumber(value: 0x77647468): 100, NSNumber(value: 0x6974616c): 0]]), size: f)
}
if CommandLine.arguments.count > 2 {
 let url=URL(fileURLWithPath:CommandLine.arguments[2])
 let rows=try JSONSerialization.jsonObject(with:Data(contentsOf:url)) as! [[String:Any]]
 var maxExcess=0.0, worst="", count=0
 for row in rows {
  let text=row["text"] as! String, platform=row["os"] as! String, f=row["font"] as! Double, table=row["tableWidth"] as! Double
  let real=width(text,measuredFont(platform,CGFloat(f)),true),excess=real-table
  count += 1
  if excess>maxExcess {maxExcess=excess;worst="\(platform) \(text) @\(f)"}
 }
 let report:[String:Any] = ["count":count,"maximumActualMinusTablePt":maxExcess,"worst":worst,"pass":maxExcess<0.0001]
 FileHandle.standardOutput.write(try JSONSerialization.data(withJSONObject:report,options:[.prettyPrinted,.sortedKeys]))
 exit(maxExcess<0.0001 ? 0:1)
}
for platform in robotoName == nil ? ["ios"] : ["ios", "android"] {
 var rows: [String: [String: Double]] = [:]
 var probes: [String: [String: Double]] = [:]
 var name = ""
 for size in sizes {
  let f = CGFloat(size)
  let font = measuredFont(platform, f)
  name = font.fontName
  var row: [String: Double] = [:]
  for character in alphabet { row[String(character)] = width(String(character), font, false) / Double(size) }
  rows[String(size)] = row
  var samples: [String: Double] = [:]
  for text in ["50% của 460", "25% của 132", "(12 + 11) × 3 + 15", "√9801", "7 × 8", "75% of 132", "(99 + 99) × 9 + 99", "? × 99 = 9801"] { samples[text] = width(text, font, true) }
  probes[String(size)] = samples
 }
 fonts[platform] = ["font": name, "advancesEm": rows, "probesPt": probes]
}
let output: [String: Any] = ["system": UIDevice.current.systemVersion, "weight": 800, "trackingEm": -1.0/64, "sizes": sizes, "fonts": fonts]
let data = try JSONSerialization.data(withJSONObject: output, options: [.prettyPrinted, .sortedKeys])
FileHandle.standardOutput.write(data)
