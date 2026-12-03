import { errorHandler, type MedusaErrorHandlerFunction } from '@medusajs/framework/http'

const medusaErrorHandler = errorHandler()

// Body-parser runs before route handlers, so their failure() catch cannot handle
// upload limits. Medusa's default handler maps entity.too.large to an unknown 500.
export const chatBodyErrorHandler: MedusaErrorHandlerFunction = (error, req, res, next) => {
  const isChat = /^\/(?:store\/chat|admin\/tamir-chat)(?:\/|$)/.test(req.path)
  const isWishlist = /^\/store\/wishlist\/?$/.test(req.path)
  if (isChat || isWishlist) {
    let code: string | undefined
    if (error?.type === 'entity.too.large' && error.status === 413) {
      code = /^\/store\/chat\/image-message\/?$/.test(req.path) ? 'CHAT_IMAGE_TOO_LARGE' : 'PAYLOAD_TOO_LARGE'
    } else if (error?.type === 'entity.parse.failed' && error.status === 400) {
      code = 'INVALID_JSON'
    }
    if (code) {
      res.setHeader('Cache-Control', 'no-store')
      res.status(error.status).json({ code })
      return
    }
  }
  return medusaErrorHandler(error, req, res, next)
}
