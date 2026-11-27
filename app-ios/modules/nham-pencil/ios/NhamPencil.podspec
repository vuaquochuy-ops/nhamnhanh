Pod::Spec.new do |s|
  s.name = 'NhamPencil'
  s.version = '1.0.0'
  s.summary = 'Apple Pencil input with offline digital ink recognition'
  s.description = s.summary
  s.license = { :type => 'MIT' }
  s.author = 'Nham Nhanh'
  s.homepage = 'https://nham-nhanh.vercel.app'
  s.source = { :git => 'https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'GoogleMLKit/DigitalInkRecognition', '8.0.0'
  s.source_files = '**/*.swift'
  s.frameworks = 'PencilKit', 'UIKit'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
