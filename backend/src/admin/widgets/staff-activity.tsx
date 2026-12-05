import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { DetailWidgetProps, AdminUser } from "@medusajs/framework/types"
import { StaffActivity } from "../components/staff-activity"

export default function UserActivity({ data }: Partial<DetailWidgetProps<AdminUser>>) {
  const target = "user_id=" + encodeURIComponent(data?.id ?? "me")
  return <StaffActivity key={target} target={target} hideEmpty />
}

export const config = defineWidgetConfig({ zone: ["user.details.after", "profile.details.after"] })
