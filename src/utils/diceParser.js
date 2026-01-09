/**
 * Dice Parser - Handles D&D dice notation
 * Supports: XdY, XdY+Z, XdYkH (keep highest), XdYkL (keep lowest), advantage, disadvantage
 */

// Roll a single die
function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

// Roll multiple dice
function rollDice(count, sides) {
  const rolls = [];
  for (let i = 0; i < count; i++) {
    rolls.push(rollDie(sides));
  }
  return rolls;
}

// Parse and execute a dice expression
export function parseDiceExpression(expression) {
  const result = {
    expression,
    rolls: [],
    total: 0,
    breakdown: ''
  };

  // Remove spaces and convert to lowercase
  const expr = expression.toLowerCase().replace(/\s+/g, '');

  // Handle advantage/disadvantage shortcuts
  if (expr === 'adv' || expr === 'advantage') {
    return rollWithAdvantage(20);
  }
  if (expr === 'dis' || expr === 'disadvantage') {
    return rollWithDisadvantage(20);
  }

  // Split by + and - while keeping the operators
  const parts = expr.split(/([+-])/);
  let currentSign = 1;
  const breakdownParts = [];

  for (const part of parts) {
    if (part === '+') {
      currentSign = 1;
      continue;
    }
    if (part === '-') {
      currentSign = -1;
      continue;
    }
    if (!part) continue;

    // Check if it's a dice roll (XdY format)
    const diceMatch = part.match(/^(\d*)d(\d+)(k[hl]?(\d+)?)?$/);

    if (diceMatch) {
      const count = parseInt(diceMatch[1]) || 1;
      const sides = parseInt(diceMatch[2]);
      const keepMode = diceMatch[3];

      const rolls = rollDice(count, sides);
      let keptRolls = [...rolls];
      let droppedRolls = [];

      // Handle keep highest/lowest
      if (keepMode) {
        const keepCount = parseInt(diceMatch[4]) || 1;
        const sorted = [...rolls].sort((a, b) => b - a);

        if (keepMode.includes('h') || keepMode === 'k') {
          // Keep highest
          keptRolls = sorted.slice(0, keepCount);
          droppedRolls = sorted.slice(keepCount);
        } else if (keepMode.includes('l')) {
          // Keep lowest
          keptRolls = sorted.slice(-keepCount);
          droppedRolls = sorted.slice(0, -keepCount);
        }
      }

      const subtotal = keptRolls.reduce((sum, r) => sum + r, 0) * currentSign;
      result.total += subtotal;

      result.rolls.push({
        dice: `${count}d${sides}`,
        rolls,
        kept: keptRolls,
        dropped: droppedRolls,
        subtotal: Math.abs(subtotal)
      });

      // Build breakdown string
      const rollStr = rolls.map((r, i) => {
        if (droppedRolls.includes(r) && !keptRolls.includes(r)) {
          return `~~${r}~~`;
        }
        return r;
      }).join(', ');

      breakdownParts.push(`${currentSign === -1 ? '-' : ''}[${rollStr}]`);
    } else {
      // It's a flat modifier
      const modifier = parseInt(part);
      if (!isNaN(modifier)) {
        result.total += modifier * currentSign;
        breakdownParts.push(`${currentSign === -1 ? '-' : '+'}${modifier}`);
      }
    }
  }

  result.breakdown = breakdownParts.join(' ');
  return result;
}

// Roll with advantage (2d20, keep highest)
export function rollWithAdvantage(sides = 20, modifier = 0) {
  const rolls = rollDice(2, sides);
  const kept = Math.max(...rolls);
  const dropped = Math.min(...rolls);

  return {
    expression: `2d${sides}kh1${modifier >= 0 ? '+' : ''}${modifier}`,
    rolls: [{
      dice: `2d${sides}`,
      rolls,
      kept: [kept],
      dropped: [dropped],
      subtotal: kept
    }],
    total: kept + modifier,
    breakdown: `[${rolls[0] === kept ? rolls[0] : `~~${rolls[0]}~~`}, ${rolls[1] === kept ? rolls[1] : `~~${rolls[1]}~~`}]${modifier !== 0 ? ` + ${modifier}` : ''}`,
    advantage: true
  };
}

// Roll with disadvantage (2d20, keep lowest)
export function rollWithDisadvantage(sides = 20, modifier = 0) {
  const rolls = rollDice(2, sides);
  const kept = Math.min(...rolls);
  const dropped = Math.max(...rolls);

  return {
    expression: `2d${sides}kl1${modifier >= 0 ? '+' : ''}${modifier}`,
    rolls: [{
      dice: `2d${sides}`,
      rolls,
      kept: [kept],
      dropped: [dropped],
      subtotal: kept
    }],
    total: kept + modifier,
    breakdown: `[${rolls[0] === kept ? rolls[0] : `~~${rolls[0]}~~`}, ${rolls[1] === kept ? rolls[1] : `~~${rolls[1]}~~`}]${modifier !== 0 ? ` + ${modifier}` : ''}`,
    disadvantage: true
  };
}

// Roll a standard d20 check
export function rollD20(modifier = 0, advantageMode = 'normal') {
  if (advantageMode === 'advantage') {
    return rollWithAdvantage(20, modifier);
  }
  if (advantageMode === 'disadvantage') {
    return rollWithDisadvantage(20, modifier);
  }

  const roll = rollDie(20);
  return {
    expression: `1d20${modifier >= 0 ? '+' : ''}${modifier}`,
    rolls: [{ dice: '1d20', rolls: [roll], kept: [roll], dropped: [], subtotal: roll }],
    total: roll + modifier,
    breakdown: `[${roll}]${modifier !== 0 ? ` + ${modifier}` : ''}`,
    natural20: roll === 20,
    natural1: roll === 1
  };
}

// Roll for damage
export function rollDamage(diceExpr, modifier = 0, critical = false) {
  let expr = diceExpr;

  // Double dice on critical
  if (critical) {
    const match = diceExpr.match(/^(\d*)d(\d+)$/);
    if (match) {
      const count = (parseInt(match[1]) || 1) * 2;
      expr = `${count}d${match[2]}`;
    }
  }

  const result = parseDiceExpression(`${expr}+${modifier}`);
  result.critical = critical;
  return result;
}

// Roll initiative
export function rollInitiative(modifier = 0) {
  return rollD20(modifier);
}

// Quick roll functions
export const quickRoll = {
  d4: (mod = 0) => parseDiceExpression(`1d4+${mod}`),
  d6: (mod = 0) => parseDiceExpression(`1d6+${mod}`),
  d8: (mod = 0) => parseDiceExpression(`1d8+${mod}`),
  d10: (mod = 0) => parseDiceExpression(`1d10+${mod}`),
  d12: (mod = 0) => parseDiceExpression(`1d12+${mod}`),
  d20: (mod = 0) => parseDiceExpression(`1d20+${mod}`),
  d100: () => parseDiceExpression('1d100'),
  stats: () => {
    // 4d6 drop lowest, 6 times
    const stats = [];
    for (let i = 0; i < 6; i++) {
      const result = parseDiceExpression('4d6kh3');
      stats.push(result.total);
    }
    return stats;
  }
};
