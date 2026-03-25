import { UAParser } from 'ua-parser-js'

interface UAResult {
  browser: string
  os: string
  deviceType: 'desktop' | 'mobile' | 'tablet'
}

export function parseUserAgent(uaString: string): UAResult {
  if (!uaString) {
    return { browser: '', os: '', deviceType: 'desktop' }
  }

  const parser = new UAParser(uaString)
  const browser = parser.getBrowser()
  const os = parser.getOS()
  const device = parser.getDevice()

  let deviceType: 'desktop' | 'mobile' | 'tablet' = 'desktop'
  if (device.type === 'mobile')
    deviceType = 'mobile'
  else if (device.type === 'tablet')
    deviceType = 'tablet'

  return {
    browser: browser.name ?? '',
    os: os.name ?? '',
    deviceType,
  }
}

// IP → 国家码（可选，需要 GeoLite2 数据库文件）
// 初始版本先返回空，后续接入 maxmind
export function resolveCountry(_ip: string): string {
  // TODO: Phase A 先返回空，后续接入 maxmind GeoLite2
  return ''
}
