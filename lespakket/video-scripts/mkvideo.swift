import AVFoundation
import AppKit
// gebruik: mkvideo frames.txt out.mp4 breedte hoogte fps   (frames.txt: "pad<TAB>tijd_in_seconden" per regel)
let a = CommandLine.arguments
let lines = try! String(contentsOfFile: a[1]).split(separator: "\n").map { $0.split(separator: "\t") }
let W = Int(a[3])!, H = Int(a[4])!, fps = Int32(a[5])!
let url = URL(fileURLWithPath: a[2]); try? FileManager.default.removeItem(at: url)
let writer = try! AVAssetWriter(outputURL: url, fileType: .mp4)
let settings: [String: Any] = [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 6_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel]]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)
func buffer(_ path: String) -> CVPixelBuffer? {
  guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return nil }
  var pb: CVPixelBuffer?; CVPixelBufferCreate(nil, W, H, kCVPixelFormatType_32ARGB, nil, &pb)
  CVPixelBufferLockBaseAddress(pb!, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: W, height: H, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
  CVPixelBufferUnlockBaseAddress(pb!, []); return pb
}
let end = Double(lines.last![1])! + 0.5
var idx = 0; var cur: CVPixelBuffer? = buffer(String(lines[0][0])); var n: Int64 = 0
let total = Int64(end * Double(fps))
while n < total {
  let tt = Double(n) / Double(fps)
  var changed = false
  while idx + 1 < lines.count, Double(lines[idx + 1][1])! <= tt { idx += 1; changed = true }
  if changed, let nb = buffer(String(lines[idx][0])) { cur = nb }
  while !input.isReadyForMoreMediaData { usleep(2000) }
  adaptor.append(cur!, withPresentationTime: CMTime(value: n, timescale: fps)); n += 1
}
input.markAsFinished(); let sem = DispatchSemaphore(value: 0); writer.finishWriting { sem.signal() }; sem.wait()
print("klaar", n, "frames", writer.status.rawValue, writer.error?.localizedDescription ?? "")
