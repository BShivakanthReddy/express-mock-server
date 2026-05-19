class ResponseHelper {
  static paginate(data, page = 1, limit = 10) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    
    // Ensure valid pagination parameters
    const currentPage = parsedPage > 0 ? parsedPage : 1;
    const pageSize = parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;
    
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const paginatedData = data.slice(startIndex, endIndex);
    
    // Calculate number of items sent so far (cumulative count)
    const itemsSentSoFar = Math.min(currentPage * pageSize, totalItems);
    // Calculate number of items left
    const itemsLeft = totalItems - itemsSentSoFar;
    
    return {
      data: paginatedData,
      pagination: {
        currentPage,
        pageSize,
        totalItems,
        totalPages,
        itemsSentSoFar,
        itemsLeft,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        previousPage: currentPage > 1 ? currentPage - 1 : null
      },
      metadata: {
        timestamp: new Date().toISOString(),
        requestedPage: page,
        requestedLimit: limit
      }
    };
  }

  static success(data, message = 'Success', metadata = {}) {
    return {
      success: true,
      message,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        ...metadata
      }
    };
  }

  static error(message = 'An error occurred', code = 'ERROR', details = null) {
    const response = {
      success: false,
      error: message,
      code,
      metadata: {
        timestamp: new Date().toISOString()
      }
    };

    if (details) {
      response.details = details;
    }

    return response;
  }

  static validationError(errors = []) {
    return {
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors,
      metadata: {
        timestamp: new Date().toISOString()
      }
    };
  }

  static notFound(resource = 'Resource') {
    return {
      success: false,
      error: `${resource} not found`,
      code: 'NOT_FOUND',
      metadata: {
        timestamp: new Date().toISOString()
      }
    };
  }

  static unauthorized(message = 'Unauthorized access') {
    return {
      success: false,
      error: message,
      code: 'UNAUTHORIZED',
      metadata: {
        timestamp: new Date().toISOString()
      }
    };
  }

  static forbidden(message = 'Access forbidden') {
    return {
      success: false,
      error: message,
      code: 'FORBIDDEN',
      metadata: {
        timestamp: new Date().toISOString()
      }
    };
  }

  static created(data, message = 'Resource created successfully') {
    return {
      success: true,
      message,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        action: 'create'
      }
    };
  }

  static updated(data, message = 'Resource updated successfully') {
    return {
      success: true,
      message,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        action: 'update'
      }
    };
  }

  static deleted(message = 'Resource deleted successfully') {
    return {
      success: true,
      message,
      metadata: {
        timestamp: new Date().toISOString(),
        action: 'delete'
      }
    };
  }

  static search(data, query, totalFound) {
    return {
      success: true,
      message: `Search results for "${query}"`,
      data,
      metadata: {
        query,
        totalFound,
        timestamp: new Date().toISOString(),
        action: 'search'
      }
    };
  }

  static bulk(results, summary) {
    return {
      success: true,
      message: 'Bulk operation completed',
      data: results,
      summary,
      metadata: {
        timestamp: new Date().toISOString(),
        action: 'bulk'
      }
    };
  }

  // Enhanced Pagination Methods

  static paginateCursor(data, cursor = null, limit = 10, sortField = 'id') {
    const parsedLimit = parseInt(limit);
    const pageSize = parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;
    
    let filteredData = data;
    let itemsSentSoFar = 0;
    
    if (cursor) {
      const cursorIndex = data.findIndex(item => item[sortField].toString() === cursor);
      if (cursorIndex !== -1) {
        filteredData = data.slice(cursorIndex + 1);
        // Items sent so far = all items up to cursor + 1 (since cursor is exclusive)
        itemsSentSoFar = cursorIndex + 1;
      }
    }
    
    const paginatedData = filteredData.slice(0, pageSize);
    const hasMore = filteredData.length > pageSize;
    const nextCursor = hasMore ? paginatedData[paginatedData.length - 1][sortField] : null;
    
    // Update items sent so far to include current page
    itemsSentSoFar += paginatedData.length;
    // Calculate number of items left
    const totalItems = data.length;
    const itemsLeft = totalItems - itemsSentSoFar;
    
    return {
      data: paginatedData,
      pagination: {
        cursor: cursor,
        nextCursor: nextCursor,
        hasMore: hasMore,
        pageSize: pageSize,
        sortField: sortField,
        totalItems,
        itemsSentSoFar,
        itemsLeft,
        type: 'cursor'
      },
      metadata: {
        timestamp: new Date().toISOString(),
        paginationType: 'cursor'
      }
    };
  }

  static paginateOffset(data, offset = 0, limit = 10) {
    const parsedOffset = parseInt(offset);
    const parsedLimit = parseInt(limit);
    
    const validOffset = parsedOffset >= 0 ? parsedOffset : 0;
    const pageSize = parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;
    
    const totalItems = data.length;
    const paginatedData = data.slice(validOffset, validOffset + pageSize);
    
    // Calculate number of items sent so far (offset + current page items)
    const itemsSentSoFar = Math.min(validOffset + paginatedData.length, totalItems);
    // Calculate number of items left
    const itemsLeft = totalItems - itemsSentSoFar;
    
    return {
      data: paginatedData,
      pagination: {
        offset: validOffset,
        limit: pageSize,
        totalItems: totalItems,
        itemsSentSoFar,
        itemsLeft,
        hasMore: validOffset + pageSize < totalItems,
        nextOffset: validOffset + pageSize < totalItems ? validOffset + pageSize : null,
        type: 'offset'
      },
      metadata: {
        timestamp: new Date().toISOString(),
        paginationType: 'offset'
      }
    };
  }

  static paginateWithSort(data, page = 1, limit = 10, sortBy = 'id', sortOrder = 'asc') {
    // Sort data first
    const sortedData = [...data].sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : bValue < aValue ? -1 : 0;
      }
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    });
    
    // Then paginate
    const result = this.paginate(sortedData, page, limit);
    result.pagination.sortBy = sortBy;
    result.pagination.sortOrder = sortOrder;
    return result;
  }

  static paginateWithMultiSort(data, page = 1, limit = 10, sortFields = []) {
    if (sortFields.length === 0) {
      return this.paginate(data, page, limit);
    }
    
    const sortedData = [...data].sort((a, b) => {
      for (const field of sortFields) {
        const { field: fieldName, order = 'asc' } = field;
        const aValue = a[fieldName];
        const bValue = b[fieldName];
        
        let comparison = 0;
        if (aValue > bValue) comparison = 1;
        if (aValue < bValue) comparison = -1;
        
        if (comparison !== 0) {
          return order === 'desc' ? -comparison : comparison;
        }
      }
      return 0;
    });
    
    const result = this.paginate(sortedData, page, limit);
    result.pagination.sortFields = sortFields;
    return result;
  }

  static generatePaginationLinks(req, currentPage, totalPages, pageSize) {
    // Use originalUrl to get the full path including /api/v1 prefix
    const urlParts = req.originalUrl.split('?');
    const basePath = urlParts[0];
    const baseUrl = `${req.protocol}://${req.get('Host')}${basePath}`;
    const queryParams = { ...req.query };
    
    const links = {};
    
    // First page
    if (currentPage > 1) {
      queryParams.page = 1;
      links.first = `${baseUrl}?${new URLSearchParams(queryParams)}`;
    }
    
    // Previous page
    if (currentPage > 1) {
      queryParams.page = currentPage - 1;
      links.prev = `${baseUrl}?${new URLSearchParams(queryParams)}`;
    }
    
    // Next page
    if (currentPage < totalPages) {
      queryParams.page = currentPage + 1;
      links.next = `${baseUrl}?${new URLSearchParams(queryParams)}`;
    }
    
    // Last page
    if (currentPage < totalPages) {
      queryParams.page = totalPages;
      links.last = `${baseUrl}?${new URLSearchParams(queryParams)}`;
    }
    
    return links;
  }

  static paginateWithCache(data, cacheKey, page, limit, ttl = 300000) {
    // Simple in-memory cache for demo
    const cache = global.paginationCache || (global.paginationCache = new Map());
    
    const key = `${cacheKey}-${page}-${limit}`;
    
    if (cache.has(key)) {
      const cached = cache.get(key);
      if (Date.now() - cached.timestamp < ttl) {
        return { ...cached.data, fromCache: true };
      }
    }
    
    const result = this.paginate(data, page, limit);
    cache.set(key, { data: result, timestamp: Date.now() });
    
    return result;
  }
}

export default ResponseHelper; 