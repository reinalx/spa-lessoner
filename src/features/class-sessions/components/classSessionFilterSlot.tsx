import type { ClassFilterSlot } from '@/features/entries'
import { ClassFilterField, ClassFilterOptions, ClassFilterValue } from './ClassSessionFilter'

export const classSessionFilterSlot: ClassFilterSlot = {
  field: (props) => <ClassFilterField {...props} />,
  menu: (props) => <ClassFilterOptions {...props} />,
  value: (props) => <ClassFilterValue {...props} />,
}
