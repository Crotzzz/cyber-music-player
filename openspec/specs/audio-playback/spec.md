# audio-playback Specification

## Purpose

为播放器提供完整的音频播放控制能力，包括播放与暂停、曲目切换、进度跳转、音量调节以及播放结束后的自动续播，使用户可以顺畅地管理和聆听曲目。

## Requirements

### Requirement: 播放与暂停
系统 SHALL 支持播放选中的曲目以及暂停和继续当前曲目。

#### Scenario: 播放曲目
- **WHEN** 用户点击某首曲目的播放按钮
- **THEN** 该曲目开始播放，界面显示正在播放状态

#### Scenario: 暂停与继续
- **WHEN** 用户点击暂停后再点击继续
- **THEN** 当前曲目从暂停位置继续播放

### Requirement: 曲目切换
系统 SHALL 支持切换到当前曲目的上一首或下一首。

#### Scenario: 下一首
- **WHEN** 用户点击下一首
- **THEN** 系统播放曲库中当前曲目的下一首

#### Scenario: 上一首
- **WHEN** 用户点击上一首
- **THEN** 系统播放曲库中当前曲目的上一首

### Requirement: 播放进度控制
系统 SHALL 展示当前播放进度，并允许用户拖动进度条跳转到指定位置。

#### Scenario: 进度显示
- **WHEN** 曲目正在播放
- **THEN** 界面实时显示已播放时间和总时长

#### Scenario: 拖动跳转
- **WHEN** 用户拖动进度条到某个位置
- **THEN** 播放从该位置继续

### Requirement: 音量调节
系统 SHALL 允许用户调节播放音量。

#### Scenario: 调整音量
- **WHEN** 用户拖动音量控制
- **THEN** 播放音量按新设置生效

### Requirement: 播放结束处理
系统 SHALL 在当前曲目播放结束后自动切换到下一首。

#### Scenario: 自然播放结束
- **WHEN** 当前曲目播放到结尾
- **THEN** 系统自动开始播放下一首曲目

#### Scenario: 最后一首结束
- **WHEN** 曲库中的最后一首播放结束
- **THEN** 系统停止播放并保持在最后一首
