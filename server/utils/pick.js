// Only allow listed fields from req.body (stops people writing random fields)
export const pick = (obj = {}, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
