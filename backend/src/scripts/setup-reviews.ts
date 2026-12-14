import { feedSchema } from "../utils/product-feed/schema"
import { orderTelegramSchema } from "../utils/order-telegram/config"
import { staffLinkSchema } from "../utils/staff-links"
import { customerCartSchema } from "../utils/customer-cart"
import { setupChat } from "../utils/chat/schema"
import { setupBanners } from "../utils/homepage-banners"
import { wishlistSchema } from "../utils/wishlist"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { productUrlSchema } from "../utils/product-urls"
import { reviewSchema } from "../utils/review-schema"

import { registrationSchema } from "../utils/registration-code"

import { passwordResetSchema } from "../utils/password-reset"

import { loginRateSchema } from "../utils/login-rate-limit"

export default async function setupReviews({ container }: ExecArgs) {
  const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await db.transaction(async trx => {
    await trx.raw("SELECT pg_advisory_xact_lock(67195051, 1)")
    await setupBanners(trx)
    await setupChat(trx)
    await trx.raw(wishlistSchema)
    await trx.raw(staffLinkSchema)
    await trx.raw(orderTelegramSchema)
    await trx.raw(feedSchema)
    await trx.raw(customerCartSchema)
    await trx.raw(reviewSchema)
    await trx.raw(productUrlSchema)
    await trx.raw(registrationSchema)
    await trx.raw(passwordResetSchema)
    await trx.raw(loginRateSchema)
  })
  container.resolve("logger").info("Review schema ready")
}
