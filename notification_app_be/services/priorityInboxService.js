const axios = require('axios');

class MinHeap {
  constructor(capacity) {
    this.capacity = capacity;
    this.heap = [];
  }

  getScore(notification) {
    // Priority = Weight(Type) + Recency (Timestamp)
    const weights = { 'Placement': 3, 'Result': 2, 'Event': 1 };
    const weight = weights[notification.Type] || 0;
    
    // Convert timestamp string to epoch value
    const timestamp = new Date(notification.Timestamp).getTime();
    
    // Give weight a massive multiplier to ensure it dominates timestamp differences
    return (weight * 10000000000000) + timestamp;
  }

  insert(notification) {
    const score = this.getScore(notification);
    notification.score = score; // Store score for later sorting
    
    if (this.heap.length < this.capacity) {
      // Heap not full, insert and bubble up
      this.heap.push(notification);
      this.bubbleUp(this.heap.length - 1);
    } else {
      // Heap full. Compare with the minimum score (root of the min-heap)
      if (score > this.heap[0].score) {
        // New notification has a higher priority than the lowest in our top N
        this.heap[0] = notification;
        this.sinkDown(0);
      }
    }
  }

  bubbleUp(index) {
    const element = this.heap[index];
    while (index > 0) {
      let parentIndex = Math.floor((index - 1) / 2);
      let parent = this.heap[parentIndex];
      if (element.score >= parent.score) break;
      this.heap[index] = parent;
      this.heap[parentIndex] = element;
      index = parentIndex;
    }
  }

  sinkDown(index) {
    const length = this.heap.length;
    const element = this.heap[index];
    while (true) {
      let leftChildIdx = 2 * index + 1;
      let rightChildIdx = 2 * index + 2;
      let leftChild, rightChild;
      let swap = null;

      if (leftChildIdx < length) {
        leftChild = this.heap[leftChildIdx];
        if (leftChild.score < element.score) {
          swap = leftChildIdx;
        }
      }
      if (rightChildIdx < length) {
        rightChild = this.heap[rightChildIdx];
        if ((swap === null && rightChild.score < element.score) || 
            (swap !== null && rightChild.score < leftChild.score)) {
          swap = rightChildIdx;
        }
      }
      if (swap === null) break;
      this.heap[index] = this.heap[swap];
      this.heap[swap] = element;
      index = swap;
    }
  }

  getTopN() {
    // Return sorted descending (highest score first)
    return this.heap.sort((a, b) => b.score - a.score);
  }
}

const getPriorityInbox = async () => {
  try {
    let data;
    try {
      // Assuming authorization token is provided through environment or proxy config
      const response = await axios.get('http://20.207.122.201/evaluation-service/notifications', {
        headers: { 'Authorization': `Bearer ${process.env.AUTH_TOKEN || 'fallback-token'}` },
        timeout: 5000
      });
      data = response.data.notifications;
    } catch (e) {
      console.warn("External Priority API failed or unreachable. Using fallback sample data to demonstrate MinHeap.");
      // Sample data simulation
      data = [
        { "ID": "u1", "Type": "Placement", "Message": "CSX Corporation hiring", "Timestamp": new Date().toISOString() },
        { "ID": "u2", "Type": "Result", "Message": "mid-sem", "Timestamp": new Date(Date.now() - 3600000).toISOString() },
        { "ID": "u3", "Type": "Event", "Message": "farewell", "Timestamp": new Date(Date.now() + 86400000).toISOString() },
        { "ID": "u4", "Type": "Placement", "Message": "Amazon hiring", "Timestamp": new Date(Date.now() - 7200000).toISOString() },
        { "ID": "u5", "Type": "Result", "Message": "project-review", "Timestamp": new Date(Date.now() - 100000).toISOString() },
        { "ID": "u6", "Type": "Event", "Message": "Orientation", "Timestamp": new Date(Date.now() - 2000000).toISOString() },
        { "ID": "u7", "Type": "Placement", "Message": "Google Interview", "Timestamp": new Date(Date.now() - 50000).toISOString() },
        { "ID": "u8", "Type": "Result", "Message": "external", "Timestamp": new Date(Date.now() - 80000).toISOString() },
        { "ID": "u9", "Type": "Event", "Message": "Hackathon", "Timestamp": new Date(Date.now() - 900000).toISOString() },
        { "ID": "u10", "Type": "Event", "Message": "Tech Talk", "Timestamp": new Date(Date.now() - 1200000).toISOString() },
        { "ID": "u11", "Type": "Placement", "Message": "Microsoft Offer", "Timestamp": new Date(Date.now() - 1000).toISOString() }
      ];
    }
    
    // Top 10 MinHeap implementation
    const minHeap = new MinHeap(10);
    for (const notif of data) {
      minHeap.insert(notif);
    }
    
    return minHeap.getTopN();
  } catch (error) {
    console.error('Error fetching priority inbox:', error);
    throw error;
  }
};

module.exports = { getPriorityInbox, MinHeap };
