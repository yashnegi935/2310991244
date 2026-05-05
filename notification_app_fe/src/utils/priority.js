/**
 * PRIORITY CALCULATION LOGIC
 * Weight Mapping: Placement → 3, Result → 2, Event → 1
 * Priority = Weight(Type) + Recency
 */

const WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1
};

export const calculatePriorityAndSort = (notifications, topN = 10) => {
  if (!notifications || notifications.length === 0) return [];

  // Step 1: Map type → weight and Convert timestamp → Date
  const processed = notifications.map(notif => {
    // Normalizing timestamp to handle potential malformed external data
    // Replace space with T to make standard ISO string if it's YYYY-MM-DD HH:mm:ss
    let timeStr = notif.Timestamp;
    if (timeStr && timeStr.indexOf(' ') !== -1) {
      timeStr = timeStr.replace(' ', 'T'); 
    }
    
    const weight = WEIGHTS[notif.Type] || 0;
    const dateObj = new Date(timeStr);
    const timestampVal = isNaN(dateObj.getTime()) ? 0 : dateObj.getTime();

    return {
      ...notif,
      weight,
      timestampVal
    };
  });

  // Step 2 & 3: Sort by weight DESC, then timestamp DESC
  processed.sort((a, b) => {
    if (b.weight !== a.weight) {
      return b.weight - a.weight; 
    }
    return b.timestampVal - a.timestampVal; 
  });

  // Step 4: Slice top N
  return processed.slice(0, topN);
};
