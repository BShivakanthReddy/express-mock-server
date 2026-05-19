import ResponseHelper from '../utils/responseHelper.js';

class PaginationMockController {
  static items = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    name: `Mock Item ${index + 1}`,
    category: index % 2 === 0 ? 'even-page-data' : 'odd-page-data',
    value: (index + 1) * 10,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, index, 0)).toISOString()
  }));

  static rateLimitState = new Map();

  static getConfig(query = {}, requestIp = 'anonymous') {
    const blockedPage = Math.max(1, Number.parseInt(query.blockedPage, 10) || 2);
    const cooldownSeconds = Math.max(1, Number.parseInt(query.cooldownSeconds, 10) || 60);
    const key = query.key || requestIp || 'anonymous';

    return {
      blockedPage,
      cooldownSeconds,
      key,
      stateKey: `${key}:${blockedPage}`
    };
  }

  static buildRateLimitResponse({ page, config, blockedUntil, remainingSeconds, message }) {
    return {
      success: false,
      error: message,
      code: 'PAGE_RATE_LIMIT',
      pagination: {
        currentPage: page,
        blockedPage: config.blockedPage
      },
      rateLimit: {
        key: config.key,
        cooldownSeconds: config.cooldownSeconds,
        remainingSeconds,
        blockedUntil: new Date(blockedUntil).toISOString()
      }
    };
  }

  static async getRateLimitedPage(req, res) {
    try {
      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 10));
      const config = PaginationMockController.getConfig(req.query, req.ip);

      if (page === config.blockedPage) {
        const now = Date.now();
        const currentState = PaginationMockController.rateLimitState.get(config.stateKey);

        if (!currentState) {
          const blockedUntil = now + (config.cooldownSeconds * 1000);
          PaginationMockController.rateLimitState.set(config.stateKey, {
            blockedUntil,
            releasedAt: null
          });

          return res.status(429).json(
            PaginationMockController.buildRateLimitResponse({
              page,
              config,
              blockedUntil,
              remainingSeconds: config.cooldownSeconds,
              message: 'This page is temporarily rate limited'
            })
          );
        }

        if (!currentState.releasedAt && now < currentState.blockedUntil) {
          const remainingSeconds = Math.max(
            1,
            Math.ceil((currentState.blockedUntil - now) / 1000)
          );

          return res.status(429).json(
            PaginationMockController.buildRateLimitResponse({
              page,
              config,
              blockedUntil: currentState.blockedUntil,
              remainingSeconds,
              message: 'This page is still rate limited'
            })
          );
        }

        if (!currentState.releasedAt) {
          PaginationMockController.rateLimitState.set(config.stateKey, {
            ...currentState,
            releasedAt: new Date().toISOString()
          });
        }
      }

      const result = ResponseHelper.paginate(PaginationMockController.items, page, limit);
      result.links = ResponseHelper.generatePaginationLinks(
        req,
        result.pagination.currentPage,
        result.pagination.totalPages,
        result.pagination.pageSize
      );
      result.mockBehavior = {
        key: config.key,
        blockedPage: config.blockedPage,
        cooldownSeconds: config.cooldownSeconds,
        rateLimited: false
      };

      const finalState = PaginationMockController.rateLimitState.get(config.stateKey);
      if (page === config.blockedPage && finalState?.releasedAt) {
        result.mockBehavior.rateLimitReleasedAt = finalState.releasedAt;
      }

      return res.json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
        code: 'PAGINATION_MOCK_ERROR'
      });
    }
  }

  static resetRateLimitedPage(req, res) {
    const query = { ...req.query, ...req.body };
    const config = PaginationMockController.getConfig(query, req.ip);
    const deleted = PaginationMockController.rateLimitState.delete(config.stateKey);

    res.json({
      success: true,
      message: deleted ? 'Rate limit mock state reset' : 'No saved rate limit mock state found',
      key: config.key,
      blockedPage: config.blockedPage
    });
  }
}

export default PaginationMockController;
