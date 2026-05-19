const delayMiddleware = (req, res, next) => {
  const delayParam = req.query.delay || req.headers['x-mock-delay'];
  
  if (delayParam) {
    const delay = parseInt(delayParam);
    if (delay > 0 && delay <= 30000) { // Max 30 seconds
      console.log(`Simulating ${delay}ms delay for ${req.method} ${req.originalUrl}`);
      setTimeout(next, delay);
      return;
    }
  }
  
  next();
};

export default delayMiddleware; 