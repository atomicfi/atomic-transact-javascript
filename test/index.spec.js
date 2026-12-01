import { describe, it, expect, beforeEach, vi } from 'vitest'

const { Atomic, Product } = require('../index')
const { pick } = require('lodash')

describe('JavaScript SDK', () => {
  const mocks = {}
  let iframeElement

  beforeEach(() => {
    vi.stubGlobal('navigator', {
      platform: 'ios',
      vendor: 'mac'
    })

    vi.stubGlobal('crypto', {
      getRandomValues: (buf) => {
        for (let i = 0; i < buf.length; i++) buf[i] = i
        return buf
      }
    })

    mocks.documentAppendChild = vi.fn()
    mocks.elementSetAttribute = vi.fn()
    iframeElement = {
      setAttribute: mocks.elementSetAttribute,
      style: {}
    }
    mocks.documentCreateElement = vi.fn().mockReturnValue(iframeElement)
    mocks.windowAddEventListener = vi.fn()

    vi.stubGlobal('document', {
      body: { style: {}, appendChild: mocks.documentAppendChild },
      createElement: mocks.documentCreateElement
    })
    vi.stubGlobal('window', {
      addEventListener: mocks.windowAddEventListener
    })
  })

  it('should initialize the sdk', () => {
    Atomic.transact({
      config: {
        publicToken: '6e93549e-3571-4f57-b0f7-77b7cb0b5e48',
        tasks: [{ product: Product.DEPOSIT }]
      }
    })

    expect(mocks.documentAppendChild).toHaveBeenCalled()
    expect(iframeElement.setAttribute.mock.calls).toMatchSnapshot()
    expect(pick(iframeElement, ['style', 'src', 'id'])).toMatchSnapshot()
  })

  it('should pass the customer Uplink session to Transact', () => {
    const customerUplinkSession = {
      url: 'wss://relay.example/session/token',
      credential: 'credential'
    }

    Atomic.transact({
      config: {
        publicToken: '6e93549e-3571-4f57-b0f7-77b7cb0b5e48',
        tasks: [{ product: Product.VERIFY }],
        customerUplinkSession
      }
    })

    const encoded = iframeElement.src.split('/initialize/')[1].split('#')[0]
    expect(JSON.parse(atob(encoded)).customerUplinkSession).toEqual(
      customerUplinkSession
    )
  })

  it('should initialize inside of a container', () => {
    // TODO
  })

  it('should responsd to Transact events', () => {
    // TODO
  })

  it('should be able to manually close the session', () => {
    // TODO
  })
})
