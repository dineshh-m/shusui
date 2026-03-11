declare global {
  namespace Express {
    interface Request {
      user?: any;
      customProperty?: string;
      // Add whatever properties you need
    }
  }
}

export {}; // Makes this a module (required!)
