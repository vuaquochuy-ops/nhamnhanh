Pod::Spec.new do |s|
  s.name = 'NhamFeedback'
  s.version = '1.0.0'
  s.summary = 'Prepared game sound and haptic feedback'
  s.description = s.summary
  s.license = { :type => 'MIT' }
  s.author = 'Nham Nhanh'
  s.homepage = 'https://nham-nhanh.vercel.app'
  s.source = { :git => 'https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
  s.frameworks = 'AVFoundation', 'UIKit'
end
