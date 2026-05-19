import { faker } from '@faker-js/faker';
import ResponseHelper from '../utils/responseHelper.js';
import MockScenarios from '../utils/mockScenarios.js';

class WebhookController {
  static webhookEvents = [];

  // Simulate webhook endpoints for testing
  static async receiveWebhook(req, res) {
    try {
      const { scenario = 'success' } = req.query;
      
      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'webhook');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }
      
      // Log webhook for testing purposes
      const webhookEvent = {
        id: faker.string.uuid(),
        timestamp: new Date().toISOString(),
        headers: req.headers,
        body: req.body,
        method: req.method,
        url: req.originalUrl,
        scenario,
        metadata: {
          userAgent: req.get('User-Agent'),
          contentType: req.get('Content-Type'),
          contentLength: req.get('Content-Length'),
          ip: req.ip
        }
      };

      WebhookController.webhookEvents.push(webhookEvent);
      
      // Keep only last 100 events
      if (WebhookController.webhookEvents.length > 100) {
        WebhookController.webhookEvents = WebhookController.webhookEvents.slice(-100);
      }

      // Handle different scenarios
      switch (scenario) {
        case 'timeout':
          await new Promise(resolve => setTimeout(resolve, 15000));
          break;
        case 'error':
          return res.status(500).json({ error: 'Webhook processing failed' });
        case 'unauthorized':
          return res.status(401).json({ error: 'Unauthorized webhook' });
        case 'invalid_signature':
          return res.status(403).json({ error: 'Invalid webhook signature' });
        case 'processing_error':
          return res.status(422).json({ error: 'Webhook data processing failed' });
      }

      res.json({
        message: 'Webhook received successfully',
        eventId: webhookEvent.id,
        processed: true,
        timestamp: webhookEvent.timestamp,
        responseTime: `${Date.now() - new Date(webhookEvent.timestamp).getTime()}ms`
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get webhook events for debugging
  static async getWebhookEvents(req, res) {
    try {
      const { limit = 10, eventId } = req.query;
      
      if (eventId) {
        const event = WebhookController.webhookEvents.find(e => e.id === eventId);
        if (!event) {
          return res.status(404).json(ResponseHelper.notFound('Webhook event'));
        }
        return res.json(ResponseHelper.success(event, 'Webhook event retrieved successfully'));
      }
      
      const events = WebhookController.webhookEvents
        .slice(-parseInt(limit))
        .reverse();
      
      res.json(ResponseHelper.success({
        events,
        totalEvents: WebhookController.webhookEvents.length,
        lastEventAt: events.length > 0 ? events[0].timestamp : null
      }, 'Webhook events retrieved successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Clear webhook events
  static async clearWebhookEvents(req, res) {
    try {
      const clearedCount = WebhookController.webhookEvents.length;
      WebhookController.webhookEvents = [];
      
      res.json(ResponseHelper.success({
        clearedCount,
        timestamp: new Date().toISOString()
      }, 'Webhook events cleared successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Simulate outgoing webhook
  static async sendWebhook(req, res) {
    try {
      const { url, event, data, scenario = 'success' } = req.body;

      if (!url || !event) {
        return res.status(400).json({
          error: 'URL and event type are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }

      // Handle mock scenarios
      const scenarioResult = MockScenarios.handleScenario(scenario, 'send_webhook');
      if (scenarioResult.error) {
        return res.status(scenarioResult.status).json(scenarioResult.response);
      }

      const webhookPayload = {
        id: faker.string.uuid(),
        event,
        data: data || {},
        timestamp: new Date().toISOString(),
        source: 'mock-server',
        version: '1.0.0'
      };

      // Simulate webhook delivery
      const deliveryResult = {
        webhookId: webhookPayload.id,
        url,
        event,
        status: 'delivered',
        attempts: 1,
        deliveredAt: new Date().toISOString(),
        responseTime: faker.number.int({ min: 100, max: 2000 }),
        httpStatus: 200
      };

      // Handle different delivery scenarios
      switch (scenario) {
        case 'delivery_failed':
          deliveryResult.status = 'failed';
          deliveryResult.httpStatus = 500;
          deliveryResult.error = 'Target server returned 500';
          break;
        case 'timeout':
          deliveryResult.status = 'timeout';
          deliveryResult.httpStatus = 408;
          deliveryResult.error = 'Request timeout';
          break;
        case 'retry':
          deliveryResult.attempts = 3;
          deliveryResult.status = 'delivered_after_retry';
          break;
      }

      res.json(ResponseHelper.success({
        webhook: webhookPayload,
        delivery: deliveryResult
      }, 'Webhook sent successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get webhook statistics
  static async getWebhookStats(req, res) {
    try {
      const totalEvents = WebhookController.webhookEvents.length;
      const eventsByMethod = WebhookController.webhookEvents.reduce((acc, event) => {
        acc[event.method] = (acc[event.method] || 0) + 1;
        return acc;
      }, {});

      const eventsByScenario = WebhookController.webhookEvents.reduce((acc, event) => {
        acc[event.scenario] = (acc[event.scenario] || 0) + 1;
        return acc;
      }, {});

      const stats = {
        totalEvents,
        eventsByMethod,
        eventsByScenario,
        lastEventAt: totalEvents > 0 ? WebhookController.webhookEvents[totalEvents - 1].timestamp : null,
        firstEventAt: totalEvents > 0 ? WebhookController.webhookEvents[0].timestamp : null,
        averageEventsPerMinute: totalEvents > 0 ? (totalEvents / ((Date.now() - new Date(WebhookController.webhookEvents[0].timestamp).getTime()) / 60000)).toFixed(2) : 0
      };

      res.json(ResponseHelper.success(stats, 'Webhook statistics retrieved successfully'));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // Test webhook endpoint with custom response
  static async testWebhook(req, res) {
    try {
      const { 
        responseCode = 200, 
        responseBody = { message: 'Test webhook response' },
        delay = 0 
      } = req.body;

      // Apply delay if specified
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Log the test webhook
      const testEvent = {
        id: faker.string.uuid(),
        type: 'test',
        timestamp: new Date().toISOString(),
        request: {
          headers: req.headers,
          body: req.body,
          method: req.method,
          url: req.originalUrl
        },
        response: {
          code: responseCode,
          body: responseBody
        }
      };

      WebhookController.webhookEvents.push(testEvent);

      res.status(responseCode).json(responseBody);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

export default WebhookController; 