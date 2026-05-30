type CashCallback = (amount: number, pos?: { x: number; y: number }) => void
const listeners: CashCallback[] = []

export const cashEvents = {
  onEarn: (cb: CashCallback) => {
    listeners.push(cb)
    return () => { listeners.splice(listeners.indexOf(cb), 1) }
  },
  emit: (amount: number, pos?: { x: number; y: number }) => {
    listeners.forEach((cb) => cb(amount, pos))
  },
}
