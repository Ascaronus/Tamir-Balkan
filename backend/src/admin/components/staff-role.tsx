import { createContext, useContext } from "react"

export const StaffRole = createContext(false)
export const useAppointedStaff = () => useContext(StaffRole)
