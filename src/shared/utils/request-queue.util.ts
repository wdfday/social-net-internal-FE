// Request queue utility to prevent API overload
class RequestQueue {
  private queue: Array<() => Promise<any>> = [];
  private isProcessing = false;
  private maxConcurrent = 3; // Maximum concurrent requests
  private activeTasks = 0;
  private delay = 100; // Delay between requests in ms

  async add<T>(requestFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await requestFn();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.activeTasks >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0 && this.activeTasks < this.maxConcurrent) {
      const task = this.queue.shift();
      if (task) {
        this.activeTasks++;
        
        // Execute task without blocking the queue
        task()
          .finally(() => {
            this.activeTasks--;
            // Small delay to prevent overwhelming the server
            setTimeout(() => {
              this.processQueue();
            }, this.delay);
          });
      }
    }

    this.isProcessing = false;
  }

  clear(): void {
    this.queue = [];
  }

  getQueueSize(): number {
    return this.queue.length;
  }

  setMaxConcurrent(max: number): void {
    this.maxConcurrent = max;
  }

  setDelay(delayMs: number): void {
    this.delay = delayMs;
  }
}

// Export singleton instance
export const reactionRequestQueue = new RequestQueue();

// Configure for reaction requests
reactionRequestQueue.setMaxConcurrent(2); // Only 2 concurrent reaction requests
reactionRequestQueue.setDelay(50); // 50ms delay between requests 