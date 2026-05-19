const paginationMiddleware = (defaultLimit = 10, maxLimit = 100) => {
  return (req, res, next) => {
    // Parse and validate pagination parameters
    req.pagination = {
      page: Math.max(1, parseInt(req.query.page) || 1),
      limit: Math.min(maxLimit, Math.max(1, parseInt(req.query.limit) || defaultLimit)),
      offset: Math.max(0, parseInt(req.query.offset) || 0),
      cursor: req.query.cursor || null,
      sortBy: req.query.sortBy || 'id',
      sortOrder: ['asc', 'desc'].includes(req.query.sortOrder) ? req.query.sortOrder : 'asc',
      paginationType: ['page', 'cursor', 'offset'].includes(req.query.paginationType) ? req.query.paginationType : 'page'
    };
    
    // Parse multi-sort fields if provided
    if (req.query.sortFields) {
      try {
        req.pagination.sortFields = JSON.parse(req.query.sortFields);
      } catch (e) {
        req.pagination.sortFields = [];
      }
    } else {
      req.pagination.sortFields = [];
    }
    
    // Validate pagination parameters
    if (req.pagination.page < 1) {
      return res.status(400).json({
        error: 'Invalid pagination parameters',
        code: 'PAGINATION_ERROR',
        details: [{ field: 'page', message: 'Page must be a positive integer' }]
      });
    }
    
    if (req.pagination.limit < 1 || req.pagination.limit > maxLimit) {
      return res.status(400).json({
        error: 'Invalid pagination parameters',
        code: 'PAGINATION_ERROR',
        details: [{ field: 'limit', message: `Limit must be between 1 and ${maxLimit}` }]
      });
    }
    
    if (req.pagination.offset < 0) {
      return res.status(400).json({
        error: 'Invalid pagination parameters',
        code: 'PAGINATION_ERROR',
        details: [{ field: 'offset', message: 'Offset must be a non-negative integer' }]
      });
    }
    
    next();
  };
};

export default paginationMiddleware; 