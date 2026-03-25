import type { AuthServiceConfig } from '../config'

import type { EmailCodePurpose } from './challenges'

import nodemailer from 'nodemailer'

const transportCache = new Map<string, nodemailer.Transporter>()

function resolvePurposeLabel(purpose: EmailCodePurpose) {
  switch (purpose) {
    case 'change_email':
      return '修改邮箱'
    case 'delete_account':
      return '删除账户'
    case 'disable_two_factor':
      return '关闭双重验证'
    case 'enable_two_factor':
      return '开启双重验证'
    case 'forgot_password':
      return '找回密码'
    case 'login_two_factor':
      return '登录双重验证'
    case 'password_reset':
      return '重置密码'
    case 'register':
      return '注册账号'
    default:
      return '身份校验'
  }
}

function getTransporter(config: AuthServiceConfig) {
  if (!config.smtpUrl) {
    throw new Error('SMTP transport is not configured')
  }

  const cached = transportCache.get(config.smtpUrl)
  if (cached) {
    return cached
  }

  const parsed = new URL(config.smtpUrl)
  const secure = parsed.protocol === 'smtps:' || parsed.port === '465'
  const transporter = nodemailer.createTransport({
    auth: {
      pass: decodeURIComponent(parsed.password),
      user: decodeURIComponent(parsed.username),
    },
    host: parsed.hostname,
    port: Number(parsed.port) || (secure ? 465 : 587),
    secure,
  })
  transportCache.set(config.smtpUrl, transporter)
  return transporter
}

export async function sendAuthCodeEmail(
  config: AuthServiceConfig,
  params: {
    code: string
    email: string
    expiresAt: string
    purpose: EmailCodePurpose
  },
) {
  const label = resolvePurposeLabel(params.purpose)
  const expiresAt = new Date(params.expiresAt).toLocaleString('zh-CN', {
    hour12: false,
  })

  await getTransporter(config).sendMail({
    from: config.emailFrom!,
    html: `
      <div style="font-family:Arial,'PingFang SC','Hiragino Sans GB',sans-serif;line-height:1.6;color:#183122">
        <h2 style="margin-bottom:12px;">GoodJob 认证中心</h2>
        <p>你正在进行“${label}”操作。</p>
        <p>验证码：</p>
        <div style="display:inline-block;padding:12px 18px;border-radius:12px;background:#ecf7f0;color:#0c8f4a;font-size:24px;font-weight:700;letter-spacing:6px;">
          ${params.code}
        </div>
        <p style="margin-top:16px;">验证码有效期至 ${expiresAt}。</p>
        <p style="color:#5d7568;">如果这不是你的操作，请忽略此邮件。</p>
      </div>
    `.trim(),
    subject: `GoodJob 验证码 · ${label}`,
    text: `GoodJob 认证中心\n\n你正在进行“${label}”操作。\n验证码：${params.code}\n有效期至：${expiresAt}\n\n如果这不是你的操作，请忽略此邮件。`,
    to: params.email,
  })
}
