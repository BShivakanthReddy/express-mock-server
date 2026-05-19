import { EventEmitter } from 'events';

class AsyncEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.sseClients = new Map(); // Store SSE connections
    this.wsClients = new Map(); // Store WebSocket connections
    this.eventHistory = []; // Store recent events
    this.maxHistorySize = 1000;
  }

  // Override emit to store events in history
  emit(event, data) {
    const eventData = {
      id: Date.now() + Math.random(),
      event,
      data,
      timestamp: new Date().toISOString()
    };

    // Store in history
    this.eventHistory.push(eventData);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    // Emit to SSE clients
    this.broadcastToSSE(eventData);

    // Emit to WebSocket clients
    this.broadcastToWS(eventData);

    // Call parent emit
    return super.emit(event, data);
  }

  // SSE Client Management
  addSSEClient(clientId, response) {
    this.sseClients.set(clientId, {
      response,
      connectedAt: new Date().toISOString(),
      lastPing: Date.now()
    });

    console.log(`SSE client ${clientId} connected. Total clients: ${this.sseClients.size}`);

    // Send connection established event
    this.sendSSEMessage(clientId, {
      event: 'connected',
      data: { clientId, message: 'Connected to event stream' }
    });

    // Setup keep-alive
    const keepAlive = setInterval(() => {
      if (this.sseClients.has(clientId)) {
        this.sendSSEMessage(clientId, {
          event: 'ping',
          data: { timestamp: new Date().toISOString() }
        });
      } else {
        clearInterval(keepAlive);
      }
    }, 30000); // Ping every 30 seconds
  }

  removeSSEClient(clientId) {
    if (this.sseClients.has(clientId)) {
      this.sseClients.delete(clientId);
      console.log(`SSE client ${clientId} disconnected. Total clients: ${this.sseClients.size}`);
    }
  }

  sendSSEMessage(clientId, eventData) {
    const client = this.sseClients.get(clientId);
    if (!client) return false;

    try {
      const sseData = `id: ${eventData.id || Date.now()}\n` +
                     `event: ${eventData.event}\n` +
                     `data: ${JSON.stringify(eventData.data)}\n\n`;

      client.response.write(sseData);
      client.lastPing = Date.now();
      return true;
    } catch (error) {
      console.error(`Failed to send SSE message to ${clientId}:`, error);
      this.removeSSEClient(clientId);
      return false;
    }
  }

  broadcastToSSE(eventData) {
    const clientIds = Array.from(this.sseClients.keys());
    clientIds.forEach(clientId => {
      this.sendSSEMessage(clientId, eventData);
    });
  }

  // WebSocket Client Management
  addWSClient(clientId, websocket) {
    this.wsClients.set(clientId, {
      websocket,
      connectedAt: new Date().toISOString(),
      lastPing: Date.now()
    });

    console.log(`WebSocket client ${clientId} connected. Total clients: ${this.wsClients.size}`);

    // Send connection established event
    this.sendWSMessage(clientId, {
      event: 'connected',
      data: { clientId, message: 'Connected to WebSocket' }
    });
  }

  removeWSClient(clientId) {
    if (this.wsClients.has(clientId)) {
      this.wsClients.delete(clientId);
      console.log(`WebSocket client ${clientId} disconnected. Total clients: ${this.wsClients.size}`);
    }
  }

  sendWSMessage(clientId, eventData) {
    const client = this.wsClients.get(clientId);
    if (!client || client.websocket.readyState !== 1) { // 1 = OPEN
      this.removeWSClient(clientId);
      return false;
    }

    try {
      client.websocket.send(JSON.stringify({
        id: eventData.id || Date.now(),
        event: eventData.event,
        data: eventData.data,
        timestamp: eventData.timestamp || new Date().toISOString()
      }));
      
      client.lastPing = Date.now();
      return true;
    } catch (error) {
      console.error(`Failed to send WebSocket message to ${clientId}:`, error);
      this.removeWSClient(clientId);
      return false;
    }
  }

  broadcastToWS(eventData) {
    const clientIds = Array.from(this.wsClients.keys());
    clientIds.forEach(clientId => {
      this.sendWSMessage(clientId, eventData);
    });
  }

  // Event History
  getEventHistory(limit = 50, eventType = null) {
    let events = [...this.eventHistory];
    
    if (eventType) {
      events = events.filter(e => e.event === eventType);
    }
    
    return events
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  clearEventHistory() {
    const count = this.eventHistory.length;
    this.eventHistory = [];
    return count;
  }

  // Client Statistics
  getClientStats() {
    return {
      sse: {
        total: this.sseClients.size,
        clients: Array.from(this.sseClients.keys())
      },
      websocket: {
        total: this.wsClients.size,
        clients: Array.from(this.wsClients.keys())
      },
      events: {
        totalInHistory: this.eventHistory.length,
        maxHistorySize: this.maxHistorySize
      }
    };
  }

  // Trigger custom events
  triggerCustomEvent(eventType, data) {
    this.emit(eventType, data);
    return {
      success: true,
      event: eventType,
      data,
      timestamp: new Date().toISOString(),
      clientsNotified: {
        sse: this.sseClients.size,
        websocket: this.wsClients.size
      }
    };
  }

  // Broadcast system notifications
  broadcastNotification(message, level = 'info') {
    const notification = {
      message,
      level, // info, warning, error, success
      timestamp: new Date().toISOString(),
      id: Date.now()
    };

    this.emit('system:notification', notification);
    return notification;
  }

  // Cleanup inactive clients
  cleanupInactiveClients(maxInactiveTime = 300000) { // 5 minutes
    const now = Date.now();
    let cleanedUp = 0;

    // Cleanup SSE clients
    for (const [clientId, client] of this.sseClients.entries()) {
      if (now - client.lastPing > maxInactiveTime) {
        this.removeSSEClient(clientId);
        cleanedUp++;
      }
    }

    // Cleanup WebSocket clients
    for (const [clientId, client] of this.wsClients.entries()) {
      if (now - client.lastPing > maxInactiveTime || client.websocket.readyState !== 1) {
        this.removeWSClient(clientId);
        cleanedUp++;
      }
    }

    return cleanedUp;
  }
}

// Singleton instance
const eventEmitter = new AsyncEventEmitter();

// Setup periodic cleanup
setInterval(() => {
  eventEmitter.cleanupInactiveClients();
}, 60000); // Cleanup every minute

export default eventEmitter; 