import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminCustomer, DetailWidgetProps } from "@medusajs/framework/types"
import { StaffActivity } from "../components/staff-activity"

export default function CustomerActivity({ data }: DetailWidgetProps<AdminCustomer>) {
  return <StaffActivity key={data.id} target={"customer_id=" + encodeURIComponent(data.id)} hideEmpty />
}
export const config = defineWidgetConfig({ zone: "customer.details.after" })
