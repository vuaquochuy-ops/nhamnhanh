import Foundation
import CoreGraphics
import ImageIO

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let out = root.appendingPathComponent("outputs/screen-time-content-2026-11-17")

func read(_ path: String) throws -> CGImage {
    let url = URL(fileURLWithPath: path)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        throw NSError(domain: "Icons", code: 1, userInfo: [NSLocalizedDescriptionKey: path])
    }
    return img
}
func write(_ img: CGImage, _ name: String) throws {
    let url = out.appendingPathComponent(name)
    guard let dst = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil) else {
        throw NSError(domain: "Icons", code: 2)
    }
    CGImageDestinationAddImage(dst, img, nil)
    guard CGImageDestinationFinalize(dst) else { throw NSError(domain: "Icons", code: 3) }
    print(name, img.width, img.height)
}
func crop(_ img: CGImage, _ r: CGRect) throws -> CGImage {
    guard let c = img.cropping(to: r) else { throw NSError(domain: "Icons", code: 4) }
    return c
}
let nham = try read("/Users/danghuy/Downloads/IMG_4969.jpg")
let sudoku = try read("/Users/danghuy/Downloads/IMG_4968.jpg")
let nhamCrop = try crop(nham, CGRect(x: 60, y: 102, width: 354, height: 353))
let sudokuCrop = try crop(sudoku, CGRect(x: 60, y: 193, width: 354, height: 354))
try write(nhamCrop, "nham-nhanh-app-store-source.png")
try write(sudokuCrop, "sudoku-com-app-store-source.png")

for (name, rect) in [
    ("03-this-week-overview-v5", CGRect(x: 65, y: 1660, width: 100, height: 184)),
    ("04-this-week-apps-v5", CGRect(x: 65, y: 1090, width: 100, height: 210))
] {
    let img = try read(out.appendingPathComponent(name + ".png").path)
    try write(crop(img, rect), name + "-icon-before.png")
}

struct Pixels {
    var bytes: [UInt8]
    let width: Int
    let height: Int
    let space: CGColorSpace
    init(_ image: CGImage) {
        width = image.width; height = image.height
        space = image.colorSpace ?? CGColorSpaceCreateDeviceRGB()
        bytes = [UInt8](repeating: 0, count: width * height * 4)
        bytes.withUnsafeMutableBytes { buffer in
            let c = CGContext(data: buffer.baseAddress, width: width, height: height,
                              bitsPerComponent: 8, bytesPerRow: width * 4,
                              space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
            c.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
        }
    }
    func image() -> CGImage {
        let data = Data(bytes) as CFData
        return CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32,
                       bytesPerRow: width * 4, space: space,
                       bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
                       provider: CGDataProvider(data: data)!, decode: nil,
                       shouldInterpolate: true, intent: .defaultIntent)!
    }
    func lightBounds(_ rect: CGRect) -> CGRect {
        var minX = width, minY = height, maxX = 0, maxY = 0
        for y in Int(rect.minY)..<Int(rect.maxY) {
            for x in Int(rect.minX)..<Int(rect.maxX) {
                let i = (y * width + x) * 4
                if min(bytes[i], bytes[i+1], bytes[i+2]) > 150 {
                    minX = min(minX, x); maxX = max(maxX, x)
                    minY = min(minY, y); maxY = max(maxY, y)
                }
            }
        }
        return CGRect(x: minX, y: minY, width: maxX-minX+1, height: maxY-minY+1)
    }
}
for (name, rois) in [
    ("03-this-week-overview-v5", [CGRect(x: 75, y: 1660, width: 75, height: 90), CGRect(x: 75, y: 1760, width: 75, height: 84)]),
    ("04-this-week-apps-v5", [CGRect(x: 75, y: 1090, width: 75, height: 100), CGRect(x: 75, y: 1200, width: 75, height: 95)])
] {
    let p = Pixels(try read(out.appendingPathComponent(name + ".png").path))
    print("bounds", name, rois.map { p.lightBounds($0) })
}

// Remove only black background connected to the crop boundary. The official
// icon pixels inside the rounded mask, including navy strokes, stay intact.
func transparentCorners(_ image: CGImage) -> CGImage {
    var p = Pixels(image)
    var seen = [Bool](repeating: false, count: p.width * p.height)
    var queue: [Int] = []
    func eligible(_ n: Int) -> Bool {
        let i = n * 4
        return max(p.bytes[i], p.bytes[i+1], p.bytes[i+2]) < 110
    }
    for y in 0..<p.height {
        for x in 0..<p.width where x == 0 || y == 0 || x == p.width-1 || y == p.height-1 {
            let n = y * p.width + x
            if eligible(n) { queue.append(n); seen[n] = true }
        }
    }
    var head = 0
    while head < queue.count {
        let n = queue[head]; head += 1
        let x = n % p.width, y = n / p.width
        var adjacent: [Int] = []
        if x > 0 { adjacent.append(n-1) }; if x+1 < p.width { adjacent.append(n+1) }
        if y > 0 { adjacent.append(n-p.width) }; if y+1 < p.height { adjacent.append(n+p.width) }
        for m in adjacent where !seen[m] && eligible(m) { seen[m] = true; queue.append(m) }
    }
    for n in queue { for c in 0..<4 { p.bytes[n*4+c] = 0 } }
    return p.image()
}
func resize(_ image: CGImage, _ size: Int) -> Pixels {
    let c = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
                      bytesPerRow: size * 4, space: image.colorSpace!,
                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    c.interpolationQuality = .high
    c.draw(image, in: CGRect(x: 0, y: 0, width: size, height: size))
    return Pixels(c.makeImage()!)
}
let iconSize = 63
let nhamReady = resize(transparentCorners(nhamCrop), iconSize)
let sudokuReady = resize(transparentCorners(sudokuCrop), iconSize)
try write(nhamReady.image(), "nham-nhanh-official-63.png")
try write(sudokuReady.image(), "sudoku-com-official-63.png")

for (input, output, locations) in [
    ("03-this-week-overview-v5", "03-this-week-overview-v6", [(80,1674),(80,1774)]),
    ("04-this-week-apps-v5", "04-this-week-apps-v6", [(80,1108),(80,1211)])
] {
    let original = Pixels(try read(out.appendingPathComponent(input + ".png").path))
    var final = original
    var allowed = [Bool](repeating: false, count: final.width * final.height)
    for (index, point) in locations.enumerated() {
        let (left, top) = point
        // Clear the old generated icon and its fringe using only adjacent card pixels.
        for y in (top-1)...(top+iconSize) {
            let a = (y * final.width + left-4)*4
            let b = (y * final.width + left+iconSize+3)*4
            for x in (left-1)...(left+iconSize) {
                let n = y*final.width+x; allowed[n] = true
                let t = Double(x-(left-4))/Double(iconSize+7)
                for c in 0..<3 {
                    final.bytes[n*4+c] = UInt8((Double(original.bytes[a+c])*(1-t) + Double(original.bytes[b+c])*t).rounded())
                }
                final.bytes[n*4+3] = 255
            }
        }
        let icon = index == 0 ? nhamReady : sudokuReady
        for y in 0..<iconSize {
            for x in 0..<iconSize {
                let s = (y*iconSize+x)*4, d = ((top+y)*final.width+left+x)*4
                let alpha = Double(icon.bytes[s+3])/255
                for c in 0..<3 {
                    final.bytes[d+c] = UInt8(min(255, Double(icon.bytes[s+c]) + Double(final.bytes[d+c])*(1-alpha)).rounded())
                }
            }
        }
    }
    try write(final.image(), output + ".png")
    let saved = Pixels(try read(out.appendingPathComponent(output + ".png").path))
    var inside = 0, outside = 0
    for n in 0..<(original.width * original.height) {
        let i = n*4
        if (0..<4).contains(where: { original.bytes[i+$0] != saved.bytes[i+$0] }) {
            if allowed[n] { inside += 1 } else { outside += 1 }
        }
    }
    precondition(outside == 0, "Unexpected pixel changes outside icon patches")
    print("VERIFY", output, "changed pixels inside icons:", inside, "outside:", outside)
    let roi = CGRect(x: 65, y: locations[0].1-15, width: 100, height: min(210, final.height-locations[0].1+15))
    try write(crop(final.image(), roi), output + "-icon-detail.png")
}
