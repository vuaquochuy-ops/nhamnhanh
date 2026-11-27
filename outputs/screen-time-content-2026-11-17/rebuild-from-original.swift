import Foundation
import AppKit
import CoreGraphics
import CoreText
import ImageIO

let out = URL(fileURLWithPath: FileManager.default.currentDirectoryPath).appendingPathComponent("outputs/screen-time-content-2026-11-17")
func readImage(_ path: String) -> CGImage {
    let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil)!
    return CGImageSourceCreateImageAtIndex(s, 0, nil)!
}
func saveImage(_ image: CGImage, _ name: String) {
    let d = CGImageDestinationCreateWithURL(out.appendingPathComponent(name) as CFURL, "public.png" as CFString, 1, nil)!
    CGImageDestinationAddImage(d, image, nil)
    precondition(CGImageDestinationFinalize(d))
}
struct Raster {
    var data: [UInt8]
    let w: Int, h: Int
    let space: CGColorSpace
    init(_ image: CGImage) {
        w = image.width; h = image.height; space = image.colorSpace ?? CGColorSpaceCreateDeviceRGB()
        data = [UInt8](repeating: 0, count: w*h*4)
        data.withUnsafeMutableBytes { b in
            let c = CGContext(data: b.baseAddress, width: w, height: h, bitsPerComponent: 8,
                              bytesPerRow: w*4, space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
            c.draw(image, in: CGRect(x:0,y:0,width:w,height:h))
        }
    }
    func image() -> CGImage {
        CGImage(width:w,height:h,bitsPerComponent:8,bitsPerPixel:32,bytesPerRow:w*4,space:space,
                bitmapInfo:CGBitmapInfo(rawValue:CGImageAlphaInfo.premultipliedLast.rawValue),
                provider:CGDataProvider(data:Data(data) as CFData)!,decode:nil,shouldInterpolate:true,intent:.defaultIntent)!
    }
    func color(_ x: Int, _ y: Int) -> [Int] {
        let i=(y*w+x)*4; return (0..<3).map{Int(data[i+$0])}
    }
    func whiteBands(x0:Int,x1:Int,y0:Int,y1:Int) -> [(Int,Int)] {
        var ranges:[(Int,Int)] = []; var start:Int? = nil
        for y in y0..<min(y1,h) {
            var n=0
            for x in x0..<x1 {
                let i=(y*w+x)*4
                if min(data[i],data[i+1],data[i+2])>210 {n += 1}
            }
            if n>3 {if start == nil {start=y}}
            else if let s=start {ranges.append((s,y-1));start=nil}
        }
        if let s=start {ranges.append((s,min(y1,h)-1))}
        return ranges
    }
    func common(_ r:CGRect) -> [(String,Int)] {
        var counts:[String:Int]=[:]
        for y in Int(r.minY)..<Int(r.maxY) {
            for x in Int(r.minX)..<Int(r.maxX) {
                let c=color(x,y).map(String.init).joined(separator:",")
                counts[c,default:0] += 1
            }
        }
        return counts.sorted{$0.value>$1.value}.prefix(7).map{($0.key,$0.value)}
    }
}

let originals = ["4957","4958","4959","4960"].map{readImage("/Users/danghuy/Downloads/IMG_\($0).PNG")}
if CommandLine.arguments.contains("--inspect") {
    for (i,img) in originals.enumerated() {
        let r=Raster(img), start=[2200,1340,2200,760][i]
        print("IMG",[4957,4958,4959,4960][i],"title bands",r.whiteBands(x0:252,x1:1040,y0:start,y1:i==3 ? 1840:2778))
    }
    let r=Raster(originals[1])
    print("ORIGINAL SPACE",originals[1].colorSpace?.name as Any)
    if FileManager.default.fileExists(atPath:out.appendingPathComponent("04-this-week-apps-v7.png").path){
        let im=readImage(out.appendingPathComponent("04-this-week-apps-v7.png").path),p=Raster(im)
        print("OUTPUT SPACE",im.colorSpace?.name as Any,"output fill",p.color(260,1400),"original bg",r.color(260,1428),"output unchanged bg",p.color(80,1500))
    }
    print("duration colors",r.common(CGRect(x:860,y:1430,width:155,height:40)))
    print("card color",r.color(80,1500),"bar color",r.color(270,1448))
    var bx0=1000,bx1=0
    for y in 1370..<1425 {for x in 252..<1050 {let c=r.color(x,y);if c.min()!>210 {bx0=min(bx0,x);bx1=max(bx1,x)}}}
    print("original Messenger ink x",bx0,bx1)
    var dx0=1100,dx1=0,dy0=1500,dy1=0
    for y in 1425..<1475 {for x in 850..<1040 {let c=r.color(x,y);if c == [89,89,93] {dx0=min(dx0,x);dx1=max(dx1,x);dy0=min(dy0,y);dy1=max(dy1,y)}}}
    print("original duration ink",dx0,dx1,dy0,dy1)
    for point:CGFloat in [13,13.333333,14] {
        let line=CTLineCreateWithAttributedString(NSAttributedString(string:"8h 53m",attributes:[.font:NSFont.systemFont(ofSize:point)]))
        print("duration 3x",point,CTLineGetBoundsWithOptions(line,.useGlyphPathBounds))
    }
    for point:CGFloat in [16,17,18] {
        let f=NSFont.systemFont(ofSize:point)
        let line=CTLineCreateWithAttributedString(NSAttributedString(string:"Messenger",attributes:[.font:f]))
        print("3x point",point,"bounds",CTLineGetBoundsWithOptions(line,.useGlyphPathBounds))
    }
    for size:CGFloat in [40,44,50,100] {
        let f=NSFont.systemFont(ofSize:size)
        let line=CTLineCreateWithAttributedString(NSAttributedString(string:"Messenger",attributes:[.font:f]))
        print("font",size,f.fontName,"cap",f.capHeight,"bounds",CTLineGetBoundsWithOptions(line,.useGlyphPathBounds))
    }
    exit(0)
}

func rgb(_ r:CGFloat,_ g:CGFloat,_ b:CGFloat) -> CGColor {
    CGColor(colorSpace:originals[0].colorSpace!,components:[r/255,g/255,b/255,1])!
}
let bg=rgb(28,28,30), white=rgb(255,255,255), secondary=rgb(142,142,147)
let smallGrey=rgb(89,89,93), barGrey=rgb(58,58,60)
let blue=rgb(58,138,248), cyan=rgb(84,199,217), orange=rgb(249,158,72), green=rgb(95,199,97)
func textLine(_ s:String,_ pt:CGFloat,_ color:CGColor=white) -> CTLine {
    CTLineCreateWithAttributedString(NSAttributedString(string:s,attributes:[.font:NSFont.systemFont(ofSize:pt),.foregroundColor:NSColor(cgColor:color)!]))
}
func removeBlackCorners(_ image:CGImage) -> CGImage {
    var p=Raster(image); var seen=[Bool](repeating:false,count:p.w*p.h), queue:[Int]=[]
    func dark(_ n:Int)->Bool {let i=n*4;return max(p.data[i],p.data[i+1],p.data[i+2])<110}
    for y in 0..<p.h {for x in 0..<p.w where x==0 || y==0 || x==p.w-1 || y==p.h-1 {
        let n=y*p.w+x;if dark(n){seen[n]=true;queue.append(n)}
    }}
    var head=0
    while head<queue.count {
        let n=queue[head];head += 1;let x=n%p.w,y=n/p.w
        var near:[Int]=[]
        if x>0{near.append(n-1)};if x+1<p.w{near.append(n+1)}
        if y>0{near.append(n-p.w)};if y+1<p.h{near.append(n+p.w)}
        for m in near where !seen[m] && dark(m){seen[m]=true;queue.append(m)}
    }
    for n in queue {for c in 0..<4{p.data[n*4+c]=0}}
    return p.image()
}
final class Canvas {
    let original:Raster, c:CGContext
    var edits:[CGRect]=[]
    init(_ image:CGImage){
        original=Raster(image)
        c=CGContext(data:nil,width:image.width,height:image.height,bitsPerComponent:8,bytesPerRow:image.width*4,
                    space:original.space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        c.draw(image,in:CGRect(x:0,y:0,width:image.width,height:image.height))
        c.setAllowsFontSmoothing(false);c.setShouldAntialias(true)
    }
    func native(_ r:CGRect)->CGRect {CGRect(x:r.minX,y:CGFloat(original.h)-r.maxY,width:r.width,height:r.height)}
    func patch(_ r:CGRect,_ body:()->Void){
        edits.append(r);c.saveGState();c.clip(to:native(r));body();c.restoreGState()
    }
    func fill(_ r:CGRect,_ color:CGColor=bg){c.setFillColor(color);c.fill(native(r))}
    func text(_ s:String,x:CGFloat,baseline:CGFloat,point:CGFloat,color:CGColor=white,right:Bool=false){
        let line=textLine(s,point,color)
        let width=CGFloat(CTLineGetTypographicBounds(line,nil,nil,nil))*3
        c.saveGState();c.translateBy(x:right ? x-width:x,y:CGFloat(original.h)-baseline);c.scaleBy(x:3,y:3)
        c.textMatrix = .identity;c.textPosition = .zero;CTLineDraw(line,c);c.restoreGState()
    }
    func image(_ im:CGImage,_ r:CGRect,rounded:Bool=false){
        c.saveGState()
        if rounded {c.addPath(CGPath(roundedRect:native(r),cornerWidth:19,cornerHeight:19,transform:nil));c.clip()}
        c.interpolationQuality = .high;c.draw(im,in:native(r));c.restoreGState()
    }
    func roundBar(_ r:CGRect){c.setFillColor(barGrey);c.addPath(CGPath(roundedRect:native(r),cornerWidth:7.5,cornerHeight:7.5,transform:nil));c.fillPath()}
    func save(_ name:String){
        saveImage(c.makeImage()!,name)
        let saved=Raster(readImage(out.appendingPathComponent(name).path))
        var inside=0,outside=0
        for y in 0..<original.h {for x in 0..<original.w {
            let i=(y*original.w+x)*4
            if (0..<4).contains(where:{original.data[i+$0] != saved.data[i+$0]}) {
                if edits.contains(where:{$0.contains(CGPoint(x:x,y:y))}){inside += 1}else{outside += 1}
            }
        }}
        precondition(outside==0,"Unexpected edits outside selected patches")
        print("VERIFY",name,"size",saved.w,saved.h,"changed",inside,"outside patches",outside)
    }
}

let nham=removeBlackCorners(readImage(out.appendingPathComponent("nham-nhanh-app-store-source.png").path))
let sudoku=removeBlackCorners(readImage(out.appendingPathComponent("sudoku-com-app-store-source.png").path))
func cut(_ image:CGImage,_ x:Int,_ y:Int,_ w:Int=86,_ h:Int=86)->CGImage{image.cropping(to:CGRect(x:x,y:y,width:w,height:h))!}
let icons:[String:CGImage]=[
    "Nhẩm Nhanh":nham,"sudoku.com":sudoku,
    "TikTok":readImage(out.appendingPathComponent("tiktok-official.jpg").path),
    "Zalo":readImage(out.appendingPathComponent("zalo-official.jpg").path),
    "Facebook":cut(originals[3],120,1568),"Messenger":cut(originals[1],120,1368),
    "Safari":cut(originals[1],120,1836),"Threads":cut(originals[1],120,1680),"Photos":cut(originals[1],120,2311)
]
let currentNames=["Facebook","Messenger","Nhẩm Nhanh","sudoku.com","Zalo","Safari","Photos"]
let currentMinutes=[187,103,96,52,47,39,28]
let previousNames=["TikTok","Facebook","Messenger","Safari","Zalo","Threads","Photos"]
let previousMinutes=[1277,636,592,558,487,204,191]
func duration(_ n:Int)->String {n<60 ? "\(n)m" : "\(n/60)h \(n%60)m"}

func appRows(_ canvas:Canvas,current:Bool,overview:Bool){
    let names=current ? currentNames:previousNames, minutes=current ? currentMinutes:previousMinutes
    let oldNames=current ? ["Messenger","Toy Blast","Threads","Safari","staging.nhamnhanh.com","Liên Quân Mobile","Photos"] : ["com.ss.iphone.ugc.Ame","Messenger","Safari","Threads","Liên Quân Mobile","Facebook","chophim.cfd"]
    let iconYs=overview ? [2225,2381,2537,2693] : (current ? [1368,1524,1680,1836,1995,2153,2311]:[783,939,1097,1254,1410,1568,1723])
    let barYs=overview ? [2298,2454,2610,2766] : (current ? [1441,1597,1753,1909,2065,2224,2381]:[856,1012,1168,1327,1483,1639,1795])
    for i in 0..<iconYs.count {
        let bands=canvas.original.whiteBands(x0:252,x1:1040,y0:iconYs[i],y1:min(iconYs[i]+65,2778))
        let ink=CTLineGetBoundsWithOptions(textLine(oldNames[i],17),.useGlyphPathBounds)
        let baseline=CGFloat((Double(bands.first?.0 ?? iconYs[i]+6)+Double(ink.maxY)*3).rounded())
        let ir=CGRect(x:116,y:iconYs[i]-3,width:95,height:94)
        canvas.patch(ir){canvas.fill(ir);canvas.image(icons[names[i]]!,CGRect(x:120,y:iconYs[i],width:86,height:86),rounded:true)}
        let r=CGRect(x:248,y:iconYs[i]-7,width:888,height:barYs[i]+34-(iconYs[i]-7))
        canvas.patch(r){
            canvas.fill(r)
            canvas.text(names[i],x:252,baseline:baseline,point:17)
            let length=594*CGFloat(minutes[i])/CGFloat(minutes[0])
            canvas.roundBar(CGRect(x:252,y:CGFloat(barYs[i]),width:length,height:15))
            canvas.text(duration(minutes[i]),x:252+length+18,baseline:CGFloat(barYs[i]+23),point:13,color:smallGrey)
        }
    }
}

func summary(_ a:Canvas,current:Bool){
    let r=CGRect(x:114,y:772,width:475,height:115)
    a.patch(r){a.fill(r);a.text(current ? "3h 4m":"10h 7m",x:120,baseline:862,point:34)}
    if current {
        let r=CGRect(x:634,y:810,width:535,height:70)
        let arrow=cut(originals[0],637,821,48,48)
        a.patch(r){
            a.fill(r)
            a.c.saveGState();a.c.translateBy(x:0,y:CGFloat(a.original.h)*2-821*2-48);a.c.scaleBy(x:1,y:-1)
            a.c.draw(arrow,in:CGRect(x:637,y:CGFloat(a.original.h)-821-48,width:48,height:48));a.c.restoreGState()
            a.text("70% from last week",x:694,baseline:862,point:17,color:secondary)
        }
    }
    let xs: [CGFloat]=current ? [120,594,1047]:[120,509,1012]
    let values=current ? [337,148,67]:[2117,1637,495]
    if !current {
        let r=CGRect(x:505,y:1298,width:365,height:65)
        a.patch(r){a.fill(r);a.text("Productivity",x:509,baseline:1345,point:15,color:cyan)}
    }
    for i in 0..<3 {
        let r=CGRect(x:xs[i]-3,y:1370,width:i==2 ? 158:310,height:65)
        a.patch(r){a.fill(r);a.text(duration(values[i]),x:xs[i],baseline:1414,point:15)}
    }
    let total=CGRect(x:902,y:1510,width:267,height:75)
    a.patch(total){a.fill(total);a.text(current ? "9h 12m":"70h 49m",x:1164,baseline:1566,point:17,color:secondary,right:true)}
    // The spinner was captured while loading. Remove only that spinner on the past-week original.
    if !current {let r=CGRect(x:564,y:1640,width:75,height:72);a.patch(r){a.fill(r,rgb(0,0,0))}}
}

func chart(_ a:Canvas,current:Bool){
    let plot=CGRect(x:120,y:926,width:949,height:272)
    let left:CGFloat=120,top:CGFloat=927,bottom:CGFloat=1197,width:CGFloat=948,height:CGFloat=270
    let maximum:CGFloat=current ? 240:720
    let totals=current ? [198,183,171]:[559,595,613,577,649,625,631]
    var social:[Int],games:[Int]
    if current {social=[125,112,100];games=[47,48,53]}
    else {
        social=totals.map{Int((Double($0)*2117/4249).rounded())}
        games=totals.map{Int((Double($0)*1637/4249).rounded())}
        social[6] += 2117-social.reduce(0,+);games[6] += 1637-games.reduce(0,+)
    }
    a.patch(plot){
        a.fill(plot)
        a.c.setStrokeColor(rgb(65,65,68));a.c.setLineWidth(1)
        for i in 0...4 {let y=top+height*CGFloat(i)/4;a.c.move(to:CGPoint(x:left,y:CGFloat(a.original.h)-y));a.c.addLine(to:CGPoint(x:left+width,y:CGFloat(a.original.h)-y));a.c.strokePath()}
        a.c.setLineDash(phase:0,lengths:[6,6])
        for i in 0...7 {let x=left+width*CGFloat(i)/7;a.c.move(to:CGPoint(x:x,y:CGFloat(a.original.h)-top));a.c.addLine(to:CGPoint(x:x,y:CGFloat(a.original.h)-bottom));a.c.strokePath()}
        a.c.setLineDash(phase:0,lengths:[])
        for i in 0..<totals.count {
            let x:CGFloat=154+CGFloat(i)*width/7,h=height*CGFloat(totals[i])/maximum
            let rr=CGRect(x:x,y:bottom-h,width:68,height:h)
            a.c.saveGState()
            let p=CGMutablePath(),r=a.native(rr),radius:CGFloat=6
            p.move(to:CGPoint(x:r.minX,y:r.minY));p.addLine(to:CGPoint(x:r.maxX,y:r.minY));p.addLine(to:CGPoint(x:r.maxX,y:r.maxY-radius))
            p.addQuadCurve(to:CGPoint(x:r.maxX-radius,y:r.maxY),control:CGPoint(x:r.maxX,y:r.maxY))
            p.addLine(to:CGPoint(x:r.minX+radius,y:r.maxY));p.addQuadCurve(to:CGPoint(x:r.minX,y:r.maxY-radius),control:CGPoint(x:r.minX,y:r.maxY));p.closeSubpath()
            a.c.addPath(p);a.c.clip()
            let vals=[social[i],games[i],totals[i]-social[i]-games[i]],colors=[blue,cyan,orange]
            var y=bottom
            for j in 0..<3 {let sh=height*CGFloat(vals[j])/maximum;y -= sh;a.fill(CGRect(x:x,y:y,width:68,height:sh+0.2),colors[j])}
            a.c.restoreGState()
        }
        let avg:CGFloat=current ? 184:607,y=bottom-height*avg/maximum
        a.c.setStrokeColor(green);a.c.setLineWidth(4);a.c.setLineDash(phase:0,lengths:[9,15])
        a.c.move(to:CGPoint(x:left,y:CGFloat(a.original.h)-y));a.c.addLine(to:CGPoint(x:left+width,y:CGFloat(a.original.h)-y));a.c.strokePath();a.c.setLineDash(phase:0,lengths:[])
    }
    let axis=CGRect(x:1074,y:903,width:90,height:52)
    a.patch(axis){a.fill(axis);a.text(current ? "4h":"12h",x:1081,baseline:940,point:13,color:smallGrey)}
    let label=CGRect(x:1074,y:956,width:90,height:130)
    a.patch(label){a.fill(label);let y=bottom-height*(current ? 184:607)/maximum;a.text("avg",x:1081,baseline:y+14,point:13,color:green)}
}

func scrolledSummary(_ a:Canvas){
    let values=[337,148,67],xs:[CGFloat]=[120,594,1047]
    for i in 0..<3 {
        let r=CGRect(x:xs[i]-7,y:510,width:i==2 ? 155:300,height:65)
        a.patch(r){
            // Copy the original glass background at each row, preserving its vertical fade.
            let stripeX=[440,930,1010][i]
            let stripe=cut(a.original.image(),stripeX,510,1,65)
            a.image(stripe,r)
            a.text(duration(values[i]),x:xs[i],baseline:556,point:15)
        }
    }
    let r=CGRect(x:902,y:657,width:267,height:75)
    a.patch(r){a.fill(r);a.text("9h 12m",x:1164,baseline:708,point:17,color:secondary,right:true)}
}

let cases:[(Int,String,Bool,Bool)]=[
    (2,"01-last-week-overview-v7.png",false,true),
    (3,"02-last-week-apps-v7.png",false,false),
    (0,"03-this-week-overview-v7.png",true,true),
    (1,"04-this-week-apps-v7.png",true,false)
]
for (index,name,current,overview) in cases {
    let a=Canvas(originals[index])
    if overview {summary(a,current:current);chart(a,current:current)}
    else if current {scrolledSummary(a)}
    appRows(a,current:current,overview:overview)
    a.save(name)
}
