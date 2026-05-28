export interface TreasureReward {
  treasureId: 1 | 2 | 3
  percentage: number
  rarityTier: 'común' | 'raro' | 'legendario'
}

export interface RewardSession {
  treasures: TreasureReward[]
  totalPercentage: number
  sessionId: string
  generatedAt: number
}

// Bell-curve skewed distribution: 25% común (5-7), 60% raro (8-12), 15% legendario (13-15)
export function generateTreasureReward(treasureId: 1 | 2 | 3): TreasureReward {
  const roll = Math.random()
  let percentage: number
  let rarityTier: TreasureReward['rarityTier']

  if (roll < 0.25) {
    percentage = 5 + Math.floor(Math.random() * 3)
    rarityTier = 'común'
  } else if (roll < 0.85) {
    percentage = 8 + Math.floor(Math.random() * 5)
    rarityTier = 'raro'
  } else {
    percentage = 13 + Math.floor(Math.random() * 3)
    rarityTier = 'legendario'
  }

  return { treasureId, percentage, rarityTier }
}

export function generateFullSession(): RewardSession {
  const treasures: TreasureReward[] = [
    generateTreasureReward(1),
    generateTreasureReward(2),
    generateTreasureReward(3),
  ]
  return {
    treasures,
    totalPercentage: treasures.reduce((sum, t) => sum + t.percentage, 0),
    sessionId: crypto.randomUUID(),
    generatedAt: Date.now(),
  }
}

export function rarityLabel(tier: TreasureReward['rarityTier']): string {
  return { común: '✦ Común', raro: '✦✦ Raro', legendario: '✦✦✦ Legendario' }[tier]
}

export function rarityColor(tier: TreasureReward['rarityTier']): string {
  return { común: '#FCD34D', raro: '#F59E0B', legendario: '#EF4444' }[tier]
}
